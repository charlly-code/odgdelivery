import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { getPool } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post(
  '/',
  requireAuth,
  body('vendorId').isInt({ min: 1 }),
  body('items').isArray({ min: 1 }),
  body('couponCode').optional().isString(),
  body('scheduledDate').optional().isString(),
  body('scheduledTime').optional().isString(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const userId = (req as any).user.userId as number;
    const { vendorId, items, couponCode, scheduledDate, scheduledTime } = req.body as { vendorId: number; items: Array<{ menuItemId: number; quantity: number; unitPriceCents: number }>; couponCode?: string; scheduledDate?: string; scheduledTime?: string };
    const subtotal = items.reduce((sum, it) => sum + it.quantity * it.unitPriceCents, 0);
    const pool = getPool();
    let discountBps = 0;
    if (couponCode) {
      const [c] = await pool.query('SELECT discount_bps, active FROM coupons WHERE code = :code', { code: couponCode });
      const row = (c as any[])[0];
      if (row && row.active) discountBps = Number(row.discount_bps || 0);
    }
    const discount = Math.round((subtotal * discountBps) / 10000);
    const total = subtotal - discount;
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      const [o] = await conn.query(
        'INSERT INTO orders (user_id, vendor_id, total_cents, scheduled_date, scheduled_time, coupon_code) VALUES (:userId, :vendorId, :total, :scheduledDate, :scheduledTime, :coupon)',
        { userId, vendorId, total, scheduledDate: scheduledDate ?? null, scheduledTime: scheduledTime ?? null, coupon: couponCode ?? null }
      );
      const orderId = (o as any).insertId as number;
      for (const it of items) {
        await conn.query(
          'INSERT INTO order_items (order_id, menu_item_id, quantity, unit_price_cents) VALUES (:orderId, :menuItemId, :quantity, :price)',
          { orderId, menuItemId: it.menuItemId, quantity: it.quantity, price: it.unitPriceCents }
        );
      }
      await conn.commit();
      res.status(201).json({ orderId, totalCents: total });
    } catch (e) {
      await conn.rollback();
      res.status(500).json({ message: 'Failed to create order' });
    } finally {
      conn.release();
    }
  }
);

router.get('/', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT o.id, o.vendor_id, o.status, o.total_cents, o.created_at, v.name as vendor_name
     FROM orders o
     JOIN vendors v ON o.vendor_id = v.id
     WHERE o.user_id = :userId
     ORDER BY o.id DESC`,
    { userId }
  );
  res.json(rows);
});

router.get('/:id', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const id = Number(req.params.id);
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT id, vendor_id, status, total_cents, created_at FROM orders WHERE id = :id AND user_id = :userId',
    { id, userId }
  );
  const result = rows as any[];
  if (!result.length) return res.status(404).json({ message: 'Order not found' });
  const [items] = await pool.query(
    'SELECT oi.id, oi.menu_item_id, oi.quantity, oi.unit_price_cents, mi.name FROM order_items oi JOIN menu_items mi ON oi.menu_item_id = mi.id WHERE oi.order_id = :id',
    { id }
  );
  res.json({ ...result[0], items });
});

router.post('/:id/rate', requireAuth, body('rating').isInt({ min: 1, max: 5 }), async (req, res) => {
  const userId = (req as any).user.userId as number;
  const id = Number(req.params.id);
  const { rating, comment } = req.body as { rating: number; comment?: string };
  const pool = getPool();
  await pool.query(
    'INSERT INTO order_ratings (order_id, user_id, rating, comment) VALUES (:id, :userId, :rating, :comment) ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment)',
    { id, userId, rating, comment: comment ?? null }
  );
  res.json({ ok: true });
});

// Rate driver
router.post('/:id/rate-driver', requireAuth, body('rating').isInt({ min: 1, max: 5 }), async (req, res) => {
  const userId = (req as any).user.userId as number;
  const id = Number(req.params.id);
  const { rating, comment } = req.body as { rating: number; comment?: string };
  const pool = getPool();
  // Find assigned driver if present
  let driverId: number | null = null;
  try {
    const [[row]]: any = await pool.query('SELECT rider_id FROM orders WHERE id = :id', { id });
    driverId = row?.rider_id ?? null;
  } catch {}
  await pool.query(
    'INSERT INTO driver_ratings (order_id, user_id, driver_id, rating, comment) VALUES (:id, :userId, :driverId, :rating, :comment) ON DUPLICATE KEY UPDATE rating = VALUES(rating), comment = VALUES(comment)',
    { id, userId, driverId, rating, comment: comment ?? null }
  );
  res.json({ ok: true });
});

// Update order status with history tracking
router.post('/:id/status', requireAuth, body('status').isString(), async (req, res) => {
  const userId = (req as any).user.userId as number;
  const id = Number(req.params.id);
  const { status } = req.body as { status: string };
  const pool = getPool();
  
  // Update order status
  await pool.query('UPDATE orders SET status = :status WHERE id = :id AND user_id = :userId', { status, id, userId });
  
  // Record status history
  await pool.query('INSERT INTO order_status_history (order_id, status) VALUES (:id, :status)', { id, status });
  
  res.json({ ok: true });
});

// Get order tracking info with driver location
router.get('/:id/tracking', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const id = Number(req.params.id);
  const pool = getPool();
  
  // Get order details
  const [[order]]: any = await pool.query(
    'SELECT id, status, total_cents, created_at, rider_id FROM orders WHERE id = :id AND user_id = :userId',
    { id, userId }
  );
  
  if (!order) return res.status(404).json({ message: 'Order not found' });
  
  // Get status history
  const [history] = await pool.query(
    'SELECT status, created_at FROM order_status_history WHERE order_id = :id ORDER BY created_at ASC',
    { id }
  );
  
  // Get latest driver location if rider assigned
  let driverLocation = null;
  if (order.rider_id) {
    const [[location]]: any = await pool.query(
      'SELECT latitude, longitude, created_at FROM rider_locations WHERE rider_id = :riderId AND order_id = :id ORDER BY created_at DESC LIMIT 1',
      { riderId: order.rider_id, id }
    );
    driverLocation = location;
  }
  
  res.json({
    order: { ...order, rider_id: order.rider_id },
    statusHistory: history,
    driverLocation
  });
});

export default router;



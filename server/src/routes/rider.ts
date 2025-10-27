import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { requireAuth } from '../middleware/auth';
import { getPool } from '../lib/db';

const router = Router();

router.post(
  '/online',
  requireAuth,
  body('online').isBoolean(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const userId = (req as any).user.userId as number;
    const { online } = req.body as { online: boolean };
    const pool = getPool();
    await pool.query('UPDATE users SET is_online = :online WHERE id = :userId AND role = "rider"', { online: online ? 1 : 0, userId });
    res.json({ online });
  }
);

// Update rider location
router.post(
  '/location',
  requireAuth,
  body('latitude').isFloat({ min: -90, max: 90 }),
  body('longitude').isFloat({ min: -180, max: 180 }),
  body('orderId').optional().isInt({ min: 1 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const userId = (req as any).user.userId as number;
    const { latitude, longitude, orderId } = req.body as { latitude: number; longitude: number; orderId?: number };
    const pool = getPool();
    
    await pool.query(
      'INSERT INTO rider_locations (rider_id, order_id, latitude, longitude) VALUES (:userId, :orderId, :latitude, :longitude)',
      { userId, orderId: orderId ?? null, latitude, longitude }
    );
    
    res.json({ ok: true });
  }
);

// Get rider earnings
router.get('/earnings', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const { period = 'today' } = req.query;
  const pool = getPool();
  
  try {
    let dateFilter = '';
    switch (period) {
      case 'today':
        dateFilter = 'DATE(created_at) = CURDATE()';
        break;
      case 'week':
        dateFilter = 'created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)';
        break;
      case 'month':
        dateFilter = 'created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)';
        break;
      default:
        dateFilter = '1=1';
    }
    
    // Get earnings data
    const [earningsResult] = await pool.query(`
      SELECT 
        COALESCE(SUM(amount_cents), 0) as totalEarnings,
        COUNT(*) as totalDeliveries,
        COALESCE(AVG(amount_cents), 0) as averageEarningsPerDelivery
      FROM rider_earnings 
      WHERE rider_id = :userId AND ${dateFilter}
    `, { userId });
    
    // Get recent transactions
    const [transactionsResult] = await pool.query(`
      SELECT 
        id,
        amount_cents as amount,
        type,
        description,
        status,
        created_at as date
      FROM rider_earnings 
      WHERE rider_id = :userId 
      ORDER BY created_at DESC 
      LIMIT 10
    `, { userId });
    
    const earnings = earningsResult[0] || { totalEarnings: 0, totalDeliveries: 0, averageEarningsPerDelivery: 0 };
    
    res.json({
      totalEarnings: earnings.totalEarnings,
      todayEarnings: period === 'today' ? earnings.totalEarnings : 0,
      weekEarnings: period === 'week' ? earnings.totalEarnings : 0,
      monthEarnings: period === 'month' ? earnings.totalEarnings : 0,
      totalDeliveries: earnings.totalDeliveries,
      averageEarningsPerDelivery: earnings.averageEarningsPerDelivery,
      recentTransactions: transactionsResult
    });
  } catch (error) {
    console.error('Error fetching rider earnings:', error);
    res.status(500).json({ error: 'Failed to fetch earnings' });
  }
});

// Get rider orders
router.get('/orders', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const pool = getPool();
  
  try {
    const [ordersResult] = await pool.query(`
      SELECT 
        o.id,
        CONCAT('ORD-', o.id) as orderNumber,
        u.name as customerName,
        u.phone as customerPhone,
        v.name as restaurantName,
        o.total_cents as totalAmount,
        o.status,
        '' as pickupAddress,
        '' as deliveryAddress,
        NULL as estimatedDelivery,
        o.created_at as createdAt
      FROM orders o
      JOIN users u ON o.user_id = u.id
      JOIN vendors v ON o.vendor_id = v.id
      WHERE (o.rider_id = :userId OR (o.rider_id IS NULL AND o.status = 'confirmed'))
      ORDER BY o.created_at DESC
    `, { userId });
    
    res.json(ordersResult);
  } catch (error) {
    console.error('Error fetching rider orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});

// Update order status
router.post('/orders/:orderId/:action', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const { orderId, action } = req.params;
  const pool = getPool();
  
  try {
    let newStatus = '';
    switch (action) {
      case 'accept':
        newStatus = 'accepted';
        break;
      case 'pickup':
        newStatus = 'picked_up';
        break;
      case 'deliver':
        newStatus = 'delivered';
        break;
      default:
        return res.status(400).json({ error: 'Invalid action' });
    }
    
    await pool.query(`
      UPDATE orders 
      SET status = :status, rider_id = :userId 
      WHERE id = :orderId
    `, { status: newStatus, userId, orderId: parseInt(orderId) });
    
    res.json({ success: true });
  } catch (error) {
    console.error('Error updating order:', error);
    res.status(500).json({ error: 'Failed to update order' });
  }
});

// Get rider stats
router.get('/stats', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const pool = getPool();
  
  try {
    const [statsResult] = await pool.query(`
      SELECT 
        COUNT(*) as totalDeliveries,
        COUNT(CASE WHEN DATE(created_at) = CURDATE() THEN 1 END) as todayDeliveries,
        COALESCE(SUM(amount_cents), 0) as totalEarnings
      FROM rider_earnings 
      WHERE rider_id = :userId
    `, { userId });
    
    const stats = statsResult[0] || { totalDeliveries: 0, todayDeliveries: 0, totalEarnings: 0 };
    
    res.json({
      totalDeliveries: stats.totalDeliveries,
      todayDeliveries: stats.todayDeliveries,
      totalEarnings: stats.totalEarnings
    });
  } catch (error) {
    console.error('Error fetching rider stats:', error);
    res.status(500).json({ error: 'Failed to fetch stats' });
  }
});

export default router;



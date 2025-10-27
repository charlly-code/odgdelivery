import { Router } from 'express';
import { getPool } from '../lib/db';
import { body, validationResult } from 'express-validator';

const router = Router();

router.get('/', async (_req, res) => {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT v.id, v.name, v.description, v.image_url, v.is_open, v.category,
            ROUND(AVG(r.rating),1) AS avg_rating,
            COUNT(r.rating) AS ratings_count
     FROM vendors v
     LEFT JOIN orders o ON o.vendor_id = v.id
     LEFT JOIN order_ratings r ON r.order_id = o.id
     GROUP BY v.id`);
  res.json(rows);
});

router.get('/:id/menu', async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT id, name, description, price_cents, image_url, is_available, category_id, sort_index FROM menu_items WHERE vendor_id = :id ORDER BY category_id IS NULL, category_id, sort_index, id',
    { id }
  );
  res.json(rows);
});

// Vendor profile (read)
router.get('/:id/profile', async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT v.id, v.name, v.description, v.image_url, v.is_open,
            ROUND(AVG(r.rating),1) AS avg_rating,
            COUNT(r.rating) AS ratings_count
     FROM vendors v
     LEFT JOIN orders o ON o.vendor_id = v.id
     LEFT JOIN order_ratings r ON r.order_id = o.id
     WHERE v.id = :id
     GROUP BY v.id`,
    { id }
  );
  const result = rows as any[];
  res.json(result[0] ?? null);
});

// Create a new menu item for a vendor
router.post(
  '/:id/menu',
  body('name').isString().isLength({ min: 1 }),
  body('description').optional({ nullable: true }).isString(),
  body('price_cents').isInt({ min: 0 }),
  body('image_url').optional({ nullable: true }).isString(),
  body('is_available').optional().isBoolean(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const vendorId = Number(req.params.id);
    const { name, description, price_cents, image_url, is_available } = req.body as {
      name: string; description?: string | null; price_cents: number; image_url?: string | null; is_available?: boolean;
    };
    try {
      const pool = getPool();
      const [[row]]: any = await pool.query('SELECT COALESCE(MAX(sort_index), 0) + 1 AS nextIndex FROM menu_items WHERE vendor_id = :vendorId', { vendorId });
      const sort_index = Number(row?.nextIndex ?? 1);
      const [result] = await pool.query(
        'INSERT INTO menu_items (vendor_id, name, description, price_cents, image_url, is_available, sort_index) VALUES (:vendorId, :name, :description, :price_cents, :image_url, :is_available, :sort_index)',
        { vendorId, name, description: description ?? null, price_cents, image_url: image_url ?? null, is_available: is_available ? 1 : 0, sort_index }
      );
      res.status(201).json({ id: (result as any).insertId });
    } catch (e: any) {
      // eslint-disable-next-line no-console
      console.error('Failed to create menu item', { vendorId, body: req.body, error: e?.message });
      res.status(500).json({ message: 'Failed to create menu item' });
    }
  }
);

// Update an existing menu item
router.put(
  '/:id/menu/:menuItemId',
  body('name').optional().isString(),
  body('description').optional({ nullable: true }).isString(),
  body('price_cents').optional().isInt({ min: 0 }),
  body('image_url').optional({ nullable: true }).isString(),
  body('is_available').optional().isBoolean(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const vendorId = Number(req.params.id);
    const menuItemId = Number(req.params.menuItemId);
    const { name, description, price_cents, image_url, is_available } = req.body as any;
    const pool = getPool();
    const [result] = await pool.query(
      'UPDATE menu_items SET name = COALESCE(:name, name), description = COALESCE(:description, description), price_cents = COALESCE(:price_cents, price_cents), image_url = COALESCE(:image_url, image_url), is_available = COALESCE(:is_available, is_available) WHERE id = :menuItemId AND vendor_id = :vendorId',
      {
        vendorId,
        menuItemId,
        name: name ?? null,
        description: description ?? null,
        price_cents: typeof price_cents === 'number' ? price_cents : null,
        image_url: image_url ?? null,
        is_available: typeof is_available === 'boolean' ? (is_available ? 1 : 0) : null
      }
    );
    if ((result as any).affectedRows === 0) return res.status(404).json({ message: 'Menu item not found' });
    res.json({ ok: true });
  }
);

// Delete a menu item
router.delete('/:id/menu/:menuItemId', async (req, res) => {
  const vendorId = Number(req.params.id);
  const menuItemId = Number(req.params.menuItemId);
  const pool = getPool();
  const [result] = await pool.query('DELETE FROM menu_items WHERE id = :menuItemId AND vendor_id = :vendorId', { vendorId, menuItemId });
  if ((result as any).affectedRows === 0) return res.status(404).json({ message: 'Menu item not found' });
  res.json({ ok: true });
});

// Bulk import menu items
router.post(
  '/:id/menu/bulk',
  body('items').isArray({ min: 1 }),
  body('items.*.name').isString().isLength({ min: 1 }),
  body('items.*.price_cents').isInt({ min: 0 }),
  body('items.*.description').optional({ nullable: true }).isString(),
  body('items.*.image_url').optional({ nullable: true }).isString(),
  body('items.*.is_available').optional().isBoolean(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const vendorId = Number(req.params.id);
    const items = (req.body.items as Array<{ name: string; price_cents: number; description?: string | null; image_url?: string | null; is_available?: boolean }>)
      .map(it => ({
        ...it,
        description: it.description ?? null,
        image_url: it.image_url ?? null,
        is_available: it.is_available ? 1 : 0
      }));
    const pool = getPool();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      for (const it of items) {
        await conn.query(
          'INSERT INTO menu_items (vendor_id, name, description, price_cents, image_url, is_available) VALUES (:vendorId, :name, :description, :price_cents, :image_url, :is_available)',
          { vendorId, name: it.name, description: it.description, price_cents: it.price_cents, image_url: it.image_url, is_available: it.is_available }
        );
      }
      await conn.commit();
      res.status(201).json({ ok: true, count: items.length });
    } catch (e) {
      await conn.rollback();
      res.status(500).json({ message: 'Bulk import failed' });
    } finally {
      conn.release();
    }
  }
);

// Categories
router.get('/:id/categories', async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, name, sort_index FROM categories WHERE vendor_id = :id ORDER BY sort_index, id', { id });
  res.json(rows);
});

router.post('/categories', body('vendorId').isInt({ min: 1 }), body('name').isString(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { vendorId, name } = req.body as any;
  const pool = getPool();
  const [result] = await pool.query('INSERT INTO categories (vendor_id, name, sort_index) VALUES (:vendorId, :name, (SELECT COALESCE(MAX(sort_index),0)+1 FROM categories c WHERE c.vendor_id=:vendorId))', { vendorId, name });
  res.json({ id: (result as any).insertId });
});

router.delete('/:id/categories/:categoryId', async (req, res) => {
  const vendorId = Number(req.params.id);
  const categoryId = Number(req.params.categoryId);
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [[exists]]: any = await conn.query('SELECT id FROM categories WHERE id = :categoryId AND vendor_id = :vendorId', { vendorId, categoryId });
    if (!exists) {
      await conn.rollback();
      return res.status(404).json({ message: 'Category not found' });
    }
    await conn.query('UPDATE menu_items SET category_id = NULL WHERE vendor_id = :vendorId AND category_id = :categoryId', { vendorId, categoryId });
    const [result] = await conn.query('DELETE FROM categories WHERE id = :categoryId AND vendor_id = :vendorId', { vendorId, categoryId });
    await conn.commit();
    if ((result as any).affectedRows === 0) return res.status(404).json({ message: 'Category not found' });
    res.json({ ok: true });
  } catch (e: any) {
    try { await conn.rollback(); } catch {}
    // eslint-disable-next-line no-console
    console.error('Failed to delete category', { vendorId, categoryId, code: e?.code, sqlMessage: e?.sqlMessage, message: e?.message });
    if (e?.code === 'ER_ROW_IS_REFERENCED_2' || String(e?.message ?? '').includes('foreign key')) {
      return res.status(409).json({ message: 'Cannot delete category because it is still referenced.' });
    }
    res.status(500).json({ message: 'Failed to delete category' });
  } finally {
    conn.release();
  }
});

router.post('/:id/categories/reorder', body('order').isArray(), async (req, res) => {
  const id = Number(req.params.id);
  const order = req.body.order as Array<{ id: number; sort_index: number }>;
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    for (const c of order) {
      await conn.query('UPDATE categories SET sort_index = :i WHERE id = :id AND vendor_id = :vendorId', { i: c.sort_index, id: c.id, vendorId: id });
    }
    await conn.commit();
    res.json({ ok: true });
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ message: 'Failed to reorder categories' });
  } finally {
    conn.release();
  }
});

router.post('/:id/menu/:menuItemId/category', body('category_id').optional({ nullable: true }).isInt({ min: 1 }), body('sort_index').optional().isInt({ min: 0 }), async (req, res) => {
  const vendorId = Number(req.params.id);
  const menuItemId = Number(req.params.menuItemId);
  const { category_id, sort_index } = req.body as { category_id?: number | null; sort_index?: number };
  const pool = getPool();
  const [result] = await pool.query('UPDATE menu_items SET category_id = :category_id, sort_index = COALESCE(:sort_index, sort_index) WHERE id = :menuItemId AND vendor_id = :vendorId', { category_id: category_id ?? null, sort_index: typeof sort_index === 'number' ? sort_index : null, menuItemId, vendorId });
  if ((result as any).affectedRows === 0) return res.status(404).json({ message: 'Menu item not found' });
  res.json({ ok: true });
});

// List modifier groups assigned to a menu item
router.get('/:id/menu/:menuItemId/modifier-groups', async (req, res) => {
  const vendorId = Number(req.params.id);
  const menuItemId = Number(req.params.menuItemId);
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT mg.id, mg.name FROM menu_item_modifier_groups mig
     JOIN modifier_groups mg ON mg.id = mig.group_id
     JOIN menu_items mi ON mi.id = mig.menu_item_id
     WHERE mig.menu_item_id = :menuItemId AND mi.vendor_id = :vendorId`,
    { menuItemId, vendorId }
  );
  res.json(rows);
});

// Assign a modifier group to a menu item
router.post('/:id/menu/:menuItemId/modifier-groups', body('groupId').isInt({ min: 1 }), async (req, res) => {
  const vendorId = Number(req.params.id);
  const menuItemId = Number(req.params.menuItemId);
  const { groupId } = req.body as { groupId: number };
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const pool = getPool();
  // Ensure menu item belongs to vendor
  const [[mi]]: any = await pool.query('SELECT id FROM menu_items WHERE id = :menuItemId AND vendor_id = :vendorId', { menuItemId, vendorId });
  if (!mi) return res.status(404).json({ message: 'Menu item not found' });
  await pool.query('INSERT IGNORE INTO menu_item_modifier_groups (menu_item_id, group_id) VALUES (:menuItemId, :groupId)', { menuItemId, groupId });
  res.json({ ok: true });
});

// Remove a modifier group from a menu item
router.delete('/:id/menu/:menuItemId/modifier-groups/:groupId', async (req, res) => {
  const vendorId = Number(req.params.id);
  const menuItemId = Number(req.params.menuItemId);
  const groupId = Number(req.params.groupId);
  const pool = getPool();
  // Ensure menu item belongs to vendor
  const [[mi]]: any = await pool.query('SELECT id FROM menu_items WHERE id = :menuItemId AND vendor_id = :vendorId', { menuItemId, vendorId });
  if (!mi) return res.status(404).json({ message: 'Menu item not found' });
  const [result] = await pool.query('DELETE FROM menu_item_modifier_groups WHERE menu_item_id = :menuItemId AND group_id = :groupId', { menuItemId, groupId });
  if ((result as any).affectedRows === 0) return res.status(404).json({ message: 'Not linked' });
  res.json({ ok: true });
});

// Vendor profile update (simplified; vendorId provided explicitly for demo)
router.post('/profile', body('vendorId').isInt({ min: 1 }), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { vendorId, name, description, image_url } = req.body as any;
  const pool = getPool();
  await pool.query(
    'UPDATE vendors SET name = COALESCE(:name, name), description = COALESCE(:description, description), image_url = COALESCE(:image_url, image_url) WHERE id = :vendorId',
    { vendorId, name, description, image_url }
  );
  res.json({ ok: true });
});

// Bank details
router.get('/:id/bank', async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [rows] = await pool.query('SELECT vendor_id, bank_name, account_number FROM vendor_bank_accounts WHERE vendor_id = :id', { id });
  res.json((rows as any[])[0] ?? null);
});

router.post('/bank', body('vendorId').isInt({ min: 1 }), body('bank_name').isString(), body('account_number').isString(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { vendorId, bank_name, account_number } = req.body as any;
  const pool = getPool();
  await pool.query('INSERT INTO vendor_bank_accounts (vendor_id, bank_name, account_number) VALUES (:vendorId, :bank_name, :account_number) ON DUPLICATE KEY UPDATE bank_name = :bank_name, account_number = :account_number', { vendorId, bank_name, account_number });
  res.json({ ok: true });
});

// Operating hours
router.get('/:id/hours', async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [rows] = await pool.query('SELECT day_of_week, open_time, close_time FROM vendor_hours WHERE vendor_id = :id ORDER BY day_of_week', { id });
  res.json(rows);
});

router.post('/hours', body('vendorId').isInt({ min: 1 }), body('hours').isArray({ min: 1 }), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { vendorId, hours } = req.body as { vendorId: number; hours: Array<{ day_of_week: number; open_time: string; close_time: string }> };
  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query('DELETE FROM vendor_hours WHERE vendor_id = :vendorId', { vendorId });
    for (const h of hours) {
      await conn.query('INSERT INTO vendor_hours (vendor_id, day_of_week, open_time, close_time) VALUES (:vendorId, :day_of_week, :open_time, :close_time)', { vendorId, day_of_week: h.day_of_week, open_time: h.open_time, close_time: h.close_time });
    }
    await conn.commit();
    res.json({ ok: true });
  } catch (e) {
    await conn.rollback();
    res.status(500).json({ message: 'Failed to save hours' });
  } finally {
    conn.release();
  }
});

// Branding
router.get('/:id/branding', async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [rows] = await pool.query('SELECT vendor_id, logo_url, banner_url FROM vendor_branding WHERE vendor_id = :id', { id });
  res.json((rows as any[])[0] ?? null);
});

router.post('/branding', body('vendorId').isInt({ min: 1 }), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { vendorId, logo_url, banner_url } = req.body as any;
  const pool = getPool();
  await pool.query(
    'INSERT INTO vendor_branding (vendor_id, logo_url, banner_url) VALUES (:vendorId, :logo_url, :banner_url) ON DUPLICATE KEY UPDATE logo_url = :logo_url, banner_url = :banner_url',
    { vendorId, logo_url, banner_url }
  );
  res.json({ ok: true });
});

// Modifiers
router.get('/:id/modifier-groups', async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, name FROM modifier_groups WHERE vendor_id = :id', { id });
  res.json(rows);
});

router.post('/modifier-groups', body('vendorId').isInt({ min: 1 }), body('name').isString(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { vendorId, name } = req.body as any;
  const pool = getPool();
  const [result] = await pool.query('INSERT INTO modifier_groups (vendor_id, name) VALUES (:vendorId, :name)', { vendorId, name });
  res.json({ id: (result as any).insertId });
});

router.get('/modifier-options/:groupId', async (req, res) => {
  const groupId = Number(req.params.groupId);
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, name, price_cents FROM modifier_options WHERE group_id = :groupId', { groupId });
  res.json(rows);
});

router.post('/modifier-options', body('groupId').isInt({ min: 1 }), body('name').isString(), body('price_cents').isInt({ min: 0 }), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { groupId, name, price_cents } = req.body as any;
  const pool = getPool();
  const [result] = await pool.query('INSERT INTO modifier_options (group_id, name, price_cents) VALUES (:groupId, :name, :price_cents)', { groupId, name, price_cents });
  res.json({ id: (result as any).insertId });
});

// Feedback (ratings)
router.get('/:id/ratings', async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT r.rating, r.comment, u.name FROM order_ratings r JOIN orders o ON o.id = r.order_id JOIN users u ON u.id = r.user_id WHERE o.vendor_id = :id ORDER BY r.id DESC',
    { id }
  );
  res.json(rows);
});

// Vendor orders: list
router.get('/:id/orders', async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT o.id, o.user_id, o.status, o.total_cents, o.created_at,
            u.name AS student_name, u.phone AS student_phone
     FROM orders o
     JOIN users u ON u.id = o.user_id
     WHERE o.vendor_id = :id
     ORDER BY o.id DESC`,
    { id }
  );
  res.json(rows);
});

// Vendor order details (includes items and instructions)
router.get('/:id/orders/:orderId', async (req, res) => {
  const vendorId = Number(req.params.id);
  const orderId = Number(req.params.orderId);
  const pool = getPool();
  const [[order]]: any = await pool.query(
    `SELECT o.id, o.user_id, o.status, o.total_cents, o.instructions, o.created_at,
            u.name AS student_name, u.phone AS student_phone
     FROM orders o JOIN users u ON u.id = o.user_id
     WHERE o.id = :orderId AND o.vendor_id = :vendorId`,
    { orderId, vendorId }
  );
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const [items] = await pool.query(
    `SELECT oi.id, oi.quantity, oi.unit_price_cents, mi.name
     FROM order_items oi JOIN menu_items mi ON mi.id = oi.menu_item_id
     WHERE oi.order_id = :orderId`,
    { orderId }
  );
  res.json({ ...order, items });
});

// Vendor orders: update status
router.post('/:id/orders/:orderId/status', body('status').isString(), async (req, res) => {
  const vendorId = Number(req.params.id);
  const orderId = Number(req.params.orderId);
  const { status, reason } = req.body as { status: string; reason?: string };
  const allowed = new Set(['pending', 'preparing', 'ready', 'completed', 'cancelled']);
  if (!allowed.has(status)) return res.status(400).json({ message: 'Invalid status' });
  const pool = getPool();
  const [result] = await pool.query(
    'UPDATE orders SET status = :status WHERE id = :orderId AND vendor_id = :vendorId',
    { status, orderId, vendorId }
  );
  if ((result as any).affectedRows === 0) return res.status(404).json({ message: 'Order not found' });
  // Record vendor action with optional reason when declining or accepting
  try {
    if (status === 'cancelled' || status === 'preparing') {
      const action = status === 'cancelled' ? 'declined' : 'accepted';
      await pool.query(
        'INSERT INTO order_vendor_actions (order_id, vendor_id, action, reason) VALUES (:orderId, :vendorId, :action, :reason)',
        { orderId, vendorId, action, reason: reason ?? null }
      );
    }
  } catch {}
  res.json({ ok: true });
  try { broadcastToVendor(vendorId, { type: 'order_status', orderId, status }); } catch {}
});

// Vendor stats (basic totals)
router.get('/:id/stats', async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [[totals]]: any = await pool.query(
    `SELECT 
      COUNT(*) AS orders_count,
      SUM(total_cents) AS gross_cents,
      SUM(CASE WHEN status = 'completed' THEN total_cents ELSE 0 END) AS completed_cents
    FROM orders WHERE vendor_id = :id`,
    { id }
  );
  const [[today]]: any = await pool.query(
    `SELECT COUNT(*) AS today_orders, SUM(total_cents) AS today_cents
     FROM orders WHERE vendor_id = :id AND DATE(created_at) = CURDATE()`,
    { id }
  );
  res.json({
    orders_count: Number(totals?.orders_count ?? 0),
    gross_cents: Number(totals?.gross_cents ?? 0),
    completed_cents: Number(totals?.completed_cents ?? 0),
    today_orders: Number(today?.today_orders ?? 0),
    today_cents: Number(today?.today_cents ?? 0)
  });
});

// Earnings aggregated by range and transactions list
router.get('/:id/earnings', async (req, res) => {
  const id = Number(req.params.id);
  const range = (req.query.range as string) || 'daily';
  const pool = getPool();
  let query = '';
  if (range === 'weekly') {
    query = `SELECT YEARWEEK(created_at, 1) as label,
                    COUNT(*) as orders_count,
                    SUM(total_cents) as gross_cents,
                    SUM(CASE WHEN status = 'completed' THEN total_cents ELSE 0 END) as completed_cents
             FROM orders WHERE vendor_id = :id
             GROUP BY YEARWEEK(created_at, 1)
             ORDER BY YEARWEEK(created_at, 1) DESC
             LIMIT 26`;
  } else if (range === 'monthly') {
    query = `SELECT DATE_FORMAT(created_at, '%Y-%m') as label,
                    COUNT(*) as orders_count,
                    SUM(total_cents) as gross_cents,
                    SUM(CASE WHEN status = 'completed' THEN total_cents ELSE 0 END) as completed_cents
             FROM orders WHERE vendor_id = :id
             GROUP BY DATE_FORMAT(created_at, '%Y-%m')
             ORDER BY DATE_FORMAT(created_at, '%Y-%m') DESC
             LIMIT 24`;
  } else {
    query = `SELECT DATE(created_at) as label,
                    COUNT(*) as orders_count,
                    SUM(total_cents) as gross_cents,
                    SUM(CASE WHEN status = 'completed' THEN total_cents ELSE 0 END) as completed_cents
             FROM orders WHERE vendor_id = :id
             GROUP BY DATE(created_at)
             ORDER BY DATE(created_at) DESC
             LIMIT 30`;
  }
  const [rows] = await pool.query(query, { id });
  res.json(rows);
});

router.get('/:id/transactions', async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT id, status, total_cents, payment_status, created_at
     FROM orders WHERE vendor_id = :id
     ORDER BY id DESC LIMIT 200`,
    { id }
  );
  res.json(rows);
});


// Simple Server-Sent Events (SSE) for vendor updates
type VendorClient = { res: any };
const vendorClients = new Map<number, Set<VendorClient>>();

function broadcastToVendor(vendorId: number, event: unknown) {
  const set = vendorClients.get(vendorId);
  if (!set) return;
  const data = `data: ${JSON.stringify(event)}\n\n`;
  for (const client of set) {
    try { client.res.write(data); } catch {}
  }
}

router.get('/:id/events', (req, res) => {
  const vendorId = Number(req.params.id);
  res.writeHead(200, {
    'Content-Type': 'text/event-stream',
    'Cache-Control': 'no-cache',
    Connection: 'keep-alive',
  });
  res.write('\n');
  const client: VendorClient = { res };
  if (!vendorClients.has(vendorId)) vendorClients.set(vendorId, new Set());
  vendorClients.get(vendorId)!.add(client);
  req.on('close', () => {
    vendorClients.get(vendorId)?.delete(client);
  });
});


export default router;



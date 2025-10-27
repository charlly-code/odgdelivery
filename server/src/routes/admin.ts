import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { getPool } from '../lib/db';
import { sendMail } from '../lib/mailer';

const router = Router();

function requireApiKey(req: any, res: any, next: any) {
  const key = req.headers['x-api-key'];
  if (!key || key !== process.env.ADMIN_API_KEY) return res.status(401).json({ message: 'Unauthorized' });
  next();
}

router.post(
  '/verify-rider',
  requireApiKey,
  body('userId').isInt({ min: 1 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { userId } = req.body as { userId: number };
    const pool = getPool();
    await pool.query('UPDATE users SET is_verified = 1 WHERE id = :userId AND role = "rider"', { userId });
    res.json({ ok: true });
  }
);

// List users (students, riders, vendors)
router.get('/users', requireApiKey, async (_req, res) => {
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, name, email, phone, role, is_verified FROM users ORDER BY id DESC');
  res.json(rows);
});

// Pending rider documents
router.get('/riders/pending', requireApiKey, async (_req, res) => {
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT rd.id, rd.user_id, rd.document_type, rd.document_url, rd.status, u.name FROM rider_documents rd JOIN users u ON u.id = rd.user_id WHERE rd.status = "pending" ORDER BY rd.id DESC'
  );
  res.json(rows);
});

router.post('/riders/approve', requireApiKey, body('docId').isInt({ min: 1 }), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { docId } = req.body as { docId: number };
  const pool = getPool();
  await pool.query('UPDATE rider_documents SET status = "approved" WHERE id = :docId', { docId });
  res.json({ ok: true });
  try {
    const pool = getPool();
    const [[row]]: any = await pool.query('SELECT u.email FROM rider_documents rd JOIN users u ON u.id = rd.user_id WHERE rd.id = :docId', { docId });
    if (row?.email) await sendMail(row.email, 'Rider Verification Approved', '<p>Your rider verification was approved.</p>');
  } catch {}
});

router.post('/riders/reject', requireApiKey, body('docId').isInt({ min: 1 }), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { docId } = req.body as { docId: number };
  const pool = getPool();
  await pool.query('UPDATE rider_documents SET status = "rejected" WHERE id = :docId', { docId });
  res.json({ ok: true });
  try {
    const pool = getPool();
    const [[row]]: any = await pool.query('SELECT u.email FROM rider_documents rd JOIN users u ON u.id = rd.user_id WHERE rd.id = :docId', { docId });
    if (row?.email) await sendMail(row.email, 'Rider Verification Rejected', '<p>Your rider verification was rejected.</p>');
  } catch {}
});

// Active orders snapshot
router.get('/orders/active', requireApiKey, async (_req, res) => {
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT o.id, o.status, o.total_cents, o.rider_id, v.name as vendor_name, u.name as user_name, u.phone as user_phone FROM orders o JOIN vendors v ON v.id = o.vendor_id JOIN users u ON u.id = o.user_id WHERE o.status IN ("pending","confirmed","preparing","picked_up") ORDER BY o.id DESC'
  );
  res.json(rows);
});

// Support inbox (basic): latest vendor messages
router.get('/support/messages', requireApiKey, async (_req, res) => {
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT sm.id, sm.user_id, u.name, u.email, u.phone, sm.message, sm.created_at
     FROM support_messages sm JOIN users u ON u.id = sm.user_id
     ORDER BY sm.id DESC LIMIT 200`
  );
  res.json(rows);
});

// Campaigns
router.post('/campaigns', requireApiKey, body('audience').isString().isLength({ min: 1 }), body('message').isString().isLength({ min: 1 }), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { audience, message } = req.body as { audience: string; message: string };
  const pool = getPool();
  await pool.query('INSERT INTO campaigns (audience, message) VALUES (:audience, :message)', { audience, message });
  res.json({ ok: true });
});

// Settings get/set
router.get('/settings', requireApiKey, async (_req, res) => {
  const pool = getPool();
  const [rows] = await pool.query('SELECT `key`, `value` FROM system_settings');
  res.json(rows);
});

router.post('/settings', requireApiKey, body('key').isString().isLength({ min: 1 }), body('value').isString(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { key, value } = req.body as { key: string; value: string };
  const pool = getPool();
  await pool.query('INSERT INTO system_settings (`key`, `value`) VALUES (:key, :value) ON DUPLICATE KEY UPDATE `value` = :value', { key, value });
  res.json({ ok: true });
});

// Admin order actions
router.post('/orders/:id/reassign', requireApiKey, body('rider_id').isInt({ min: 1 }), async (req, res) => {
  const id = Number(req.params.id);
  const { rider_id } = req.body as { rider_id: number };
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const pool = getPool();
  const [result] = await pool.query('UPDATE orders SET rider_id = :rider_id WHERE id = :id', { id, rider_id });
  if ((result as any).affectedRows === 0) return res.status(404).json({ message: 'Order not found' });
  res.json({ ok: true });
});

router.post('/orders/:id/cancel', requireApiKey, body('reason').optional().isString(), async (req, res) => {
  const id = Number(req.params.id);
  const { reason } = req.body as { reason?: string };
  const pool = getPool();
  const [result] = await pool.query('UPDATE orders SET status = "cancelled", cancel_reason = :reason WHERE id = :id', { id, reason: reason ?? null });
  if ((result as any).affectedRows === 0) return res.status(404).json({ message: 'Order not found' });
  res.json({ ok: true });
});

router.post('/orders/:id/adjust', requireApiKey, body('adjust_amount_cents').isInt(), async (req, res) => {
  const id = Number(req.params.id);
  const { adjust_amount_cents } = req.body as { adjust_amount_cents: number };
  const pool = getPool();
  const [result] = await pool.query('UPDATE orders SET adjust_amount_cents = :adjust_amount_cents WHERE id = :id', { id, adjust_amount_cents });
  if ((result as any).affectedRows === 0) return res.status(404).json({ message: 'Order not found' });
  res.json({ ok: true });
});

export default router;


// Refunds
router.get('/refunds', requireApiKey, async (_req, res) => {
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT r.id, r.order_id, r.user_id, u.name as user_name, r.amount_cents, r.reason, r.status, r.created_at, r.processed_at FROM refunds r JOIN users u ON u.id = r.user_id ORDER BY r.id DESC'
  );
  res.json(rows);
});

router.post('/refunds', requireApiKey, body('order_id').isInt({ min: 1 }), body('user_id').isInt({ min: 1 }), body('amount_cents').isInt({ min: 1 }), body('reason').optional().isString(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { order_id, user_id, amount_cents, reason } = req.body as { order_id: number; user_id: number; amount_cents: number; reason?: string };
  const pool = getPool();
  const [result] = await pool.query('INSERT INTO refunds (order_id, user_id, amount_cents, reason, status) VALUES (:order_id, :user_id, :amount_cents, :reason, "approved")', { order_id, user_id, amount_cents, reason: reason ?? null });
  res.status(201).json({ id: (result as any).insertId });
});

router.post('/refunds/:id/mark-processed', requireApiKey, async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [result] = await pool.query('UPDATE refunds SET status = "processed", processed_at = NOW() WHERE id = :id', { id });
  if ((result as any).affectedRows === 0) return res.status(404).json({ message: 'Refund not found' });
  res.json({ ok: true });
});

// User management
router.post('/users/:id/update', requireApiKey,
  body('name').optional().isString(),
  body('email').optional().isEmail(),
  body('phone').optional().isString(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const id = Number(req.params.id);
    const { name, email, phone } = req.body as { name?: string; email?: string; phone?: string };
    const pool = getPool();
    await pool.query('UPDATE users SET name = COALESCE(:name, name), email = COALESCE(:email, email), phone = COALESCE(:phone, phone) WHERE id = :id', { id, name: name ?? null, email: email ?? null, phone: phone ?? null });
    res.json({ ok: true });
  }
);

router.post('/users/:id/activate', requireApiKey, async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  await pool.query('UPDATE users SET is_active = 1 WHERE id = :id', { id });
  res.json({ ok: true });
});

router.post('/users/:id/deactivate', requireApiKey, async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  await pool.query('UPDATE users SET is_active = 0 WHERE id = :id', { id });
  res.json({ ok: true });
});

router.delete('/users/:id', requireApiKey, async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  await pool.query('DELETE FROM users WHERE id = :id', { id });
  res.json({ ok: true });
});

router.post('/users/:id/reset-password', requireApiKey, async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const [[row]]: any = await pool.query('SELECT email FROM users WHERE id = :id', { id });
  if (!row?.email) return res.status(404).json({ message: 'Email not found' });
  await pool.query('INSERT INTO password_reset_codes (user_id, email, code) VALUES (:id, :email, :code)', { id, email: row.email, code });
  try { await sendMail(row.email, 'Password Reset', `<p>Reset code: <b>${code}</b></p>`); } catch {}
  res.json({ ok: true });
});

// Vendor order details (items)
router.get('/vendors/:vendorId/orders/:orderId', requireApiKey, async (req, res) => {
  const vendorId = Number(req.params.vendorId);
  const orderId = Number(req.params.orderId);
  const pool = getPool();
  const [[order]]: any = await pool.query('SELECT id, user_id, status, total_cents, created_at FROM orders WHERE id = :orderId AND vendor_id = :vendorId', { orderId, vendorId });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  const [items] = await pool.query('SELECT oi.id, oi.quantity, oi.unit_price_cents, mi.name FROM order_items oi JOIN menu_items mi ON mi.id = oi.menu_item_id WHERE oi.order_id = :orderId', { orderId });
  res.json({ ...order, items });
});

// Fees
router.get('/fees', requireApiKey, async (_req, res) => {
  const pool = getPool();
  const [versions] = await pool.query('SELECT id, version, platform_fee_bps, delivery_fee_cents, surge_multiplier, notes, created_at FROM fee_config_versions ORDER BY version DESC');
  res.json(versions);
});

router.get('/fees/current', requireApiKey, async (_req, res) => {
  const pool = getPool();
  const [[row]]: any = await pool.query('SELECT id, version, platform_fee_bps, delivery_fee_cents, surge_multiplier, notes, created_at FROM fee_config_versions ORDER BY version DESC LIMIT 1');
  res.json(row ?? null);
});

router.post('/fees', requireApiKey, body('platform_fee_bps').isInt({ min: 0 }), body('delivery_fee_cents').isInt({ min: 0 }), body('surge_multiplier').isFloat({ min: 0.5, max: 10 }), body('notes').optional().isString(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { platform_fee_bps, delivery_fee_cents, surge_multiplier, notes } = req.body as any;
  const pool = getPool();
  const [[latest]]: any = await pool.query('SELECT COALESCE(MAX(version), 0) as v FROM fee_config_versions');
  const nextVersion = Number(latest?.v ?? 0) + 1;
  const [result] = await pool.query('INSERT INTO fee_config_versions (version, platform_fee_bps, delivery_fee_cents, surge_multiplier, notes) VALUES (:version, :platform_fee_bps, :delivery_fee_cents, :surge_multiplier, :notes)', { version: nextVersion, platform_fee_bps, delivery_fee_cents, surge_multiplier, notes: notes ?? null });
  await pool.query('INSERT INTO fee_audit_logs (actor, action, details) VALUES ("admin", "create_fee_version", :details)', { details: JSON.stringify({ version: nextVersion, platform_fee_bps, delivery_fee_cents, surge_multiplier, notes }) });
  res.status(201).json({ id: (result as any).insertId, version: nextVersion });
});

router.post('/fees/rollback', requireApiKey, body('version').isInt({ min: 1 }), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { version } = req.body as { version: number };
  const pool = getPool();
  const [[existing]]: any = await pool.query('SELECT id FROM fee_config_versions WHERE version = :version', { version });
  if (!existing) return res.status(404).json({ message: 'Version not found' });
  const [[latest]]: any = await pool.query('SELECT COALESCE(MAX(version), 0) as v FROM fee_config_versions');
  const nextVersion = Number(latest?.v ?? 0) + 1;
  await pool.query('INSERT INTO fee_config_versions (version, platform_fee_bps, delivery_fee_cents, surge_multiplier, notes) SELECT :next, platform_fee_bps, delivery_fee_cents, surge_multiplier, CONCAT("Rollback to ", version) FROM fee_config_versions WHERE version = :version', { next: nextVersion, version });
  await pool.query('INSERT INTO fee_audit_logs (actor, action, details) VALUES ("admin", "rollback_fee_version", :details)', { details: JSON.stringify({ to: version, newVersion: nextVersion }) });
  res.json({ ok: true, version: nextVersion });
});

// Analytics: Overview and Orders by Day
router.get('/analytics/overview', requireApiKey, async (_req, res) => {
  const pool = getPool();
  const [[ordersTotal]]: any = await pool.query('SELECT COUNT(*) as c FROM orders');
  const [[vendorsTotal]]: any = await pool.query('SELECT COUNT(*) as c FROM vendors');
  const [[ridersTotal]]: any = await pool.query("SELECT COUNT(*) as c FROM users WHERE role = 'rider'");
  const [[studentsTotal]]: any = await pool.query("SELECT COUNT(*) as c FROM users WHERE role = 'student'");
  const [[avgDeliveryMins]]: any = await pool.query('SELECT AVG(TIMESTAMPDIFF(MINUTE, created_at, NOW())) as m FROM orders WHERE status IN ("picked_up","delivered","completed")');
  res.json({
    orders: Number(ordersTotal?.c ?? 0),
    vendors: Number(vendorsTotal?.c ?? 0),
    riders: Number(ridersTotal?.c ?? 0),
    students: Number(studentsTotal?.c ?? 0),
    avgDeliveryMins: Number(avgDeliveryMins?.m ?? 0)
  });
});

router.get('/analytics/orders-by-day', requireApiKey, async (req, res) => {
  const days = req.query.days ? Number(req.query.days as string) : 30;
  const pool = getPool();
  const [rows] = await pool.query(
    `SELECT DATE(created_at) as d, COUNT(*) as orders, SUM(total_cents) as gross_cents
     FROM orders
     WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL :days DAY)
     GROUP BY DATE(created_at)
     ORDER BY DATE(created_at)`,
    { days }
  );
  res.json(rows);
});

// Payouts
router.get('/payouts', requireApiKey, async (_req, res) => {
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT p.id, p.vendor_id, v.name as vendor_name, p.amount_cents, p.status, p.reference, p.created_at, p.paid_at FROM payouts p JOIN vendors v ON v.id = p.vendor_id ORDER BY p.id DESC'
  );
  res.json(rows);
});

// Universities / Campuses / Zones CRUD (basic)
router.get('/universities', requireApiKey, async (_req, res) => {
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, name FROM universities ORDER BY id DESC');
  res.json(rows);
});

router.post('/universities', requireApiKey, body('name').isString().isLength({ min: 1 }), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { name } = req.body as { name: string };
  const pool = getPool();
  const [r] = await pool.query('INSERT INTO universities (name) VALUES (:name)', { name });
  res.status(201).json({ id: (r as any).insertId });
});

router.get('/campuses', requireApiKey, async (req, res) => {
  const universityId = req.query.universityId ? Number(req.query.universityId as string) : undefined;
  const pool = getPool();
  const [rows] = universityId ? await pool.query('SELECT id, university_id, name, boundary_json FROM campuses WHERE university_id = :universityId ORDER BY id DESC', { universityId }) : await pool.query('SELECT id, university_id, name, boundary_json FROM campuses ORDER BY id DESC');
  res.json(rows);
});

router.post('/campuses', requireApiKey, body('university_id').isInt({ min: 1 }), body('name').isString().isLength({ min: 1 }), body('boundary_json').optional().isString(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { university_id, name, boundary_json } = req.body as { university_id: number; name: string; boundary_json?: string };
  const pool = getPool();
  const [r] = await pool.query('INSERT INTO campuses (university_id, name, boundary_json) VALUES (:university_id, :name, :boundary_json)', { university_id, name, boundary_json: boundary_json ?? null });
  res.status(201).json({ id: (r as any).insertId });
});

router.get('/zones', requireApiKey, async (req, res) => {
  const campusId = req.query.campusId ? Number(req.query.campusId as string) : undefined;
  const pool = getPool();
  const [rows] = campusId ? await pool.query('SELECT id, campus_id, name, boundary_json FROM delivery_zones WHERE campus_id = :campusId ORDER BY id DESC', { campusId }) : await pool.query('SELECT id, campus_id, name, boundary_json FROM delivery_zones ORDER BY id DESC');
  res.json(rows);
});

router.post('/zones', requireApiKey, body('campus_id').isInt({ min: 1 }), body('name').isString().isLength({ min: 1 }), body('boundary_json').optional().isString(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { campus_id, name, boundary_json } = req.body as { campus_id: number; name: string; boundary_json?: string };
  const pool = getPool();
  const [r] = await pool.query('INSERT INTO delivery_zones (campus_id, name, boundary_json) VALUES (:campus_id, :name, :boundary_json)', { campus_id, name, boundary_json: boundary_json ?? null });
  res.status(201).json({ id: (r as any).insertId });
});
router.post('/payouts', requireApiKey, body('vendorId').isInt({ min: 1 }), body('amount_cents').isInt({ min: 1 }), body('reference').optional().isString(), async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { vendorId, amount_cents, reference } = req.body as { vendorId: number; amount_cents: number; reference?: string };
  const pool = getPool();
  const [result] = await pool.query('INSERT INTO payouts (vendor_id, amount_cents, reference) VALUES (:vendorId, :amount_cents, :reference)', { vendorId, amount_cents, reference: reference ?? null });
  res.status(201).json({ id: (result as any).insertId });
});

router.post('/payouts/:id/mark-paid', requireApiKey, async (req, res) => {
  const id = Number(req.params.id);
  const pool = getPool();
  const [result] = await pool.query('UPDATE payouts SET status = "paid", paid_at = NOW() WHERE id = :id', { id });
  if ((result as any).affectedRows === 0) return res.status(404).json({ message: 'Payout not found' });
  res.json({ ok: true });
});


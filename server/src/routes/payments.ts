import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { getPool } from '../lib/db';
import { requireAuth } from '../middleware/auth';
import crypto from 'node:crypto';

const router = Router();

router.post(
  '/initiate',
  requireAuth,
  body('orderId').isInt({ min: 1 }),
  body('method').isIn(['card','ussd','bank_transfer']),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const userId = (req as any).user.userId as number;
    const { orderId, method } = req.body as { orderId: number; method: 'card' | 'ussd' | 'bank_transfer' };
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT o.id, o.user_id, o.total_cents, o.payment_status, u.email FROM orders o JOIN users u ON u.id = o.user_id WHERE o.id = :orderId',
      { orderId }
    );
    const result = rows as Array<{ id: number; user_id: number; total_cents: number; payment_status: string; email: string | null }>;
    if (!result.length || result[0].user_id !== userId) return res.status(404).json({ message: 'Order not found' });
    const reference = `PMT-${orderId}-${Date.now()}`;
    await pool.query(
      'UPDATE orders SET payment_method = :method, payment_status = "pending", payment_reference = :reference WHERE id = :orderId',
      { method, reference, orderId }
    );

    if (method === 'card') {
      const secret = process.env.PAYSTACK_SECRET_KEY;
      if (!secret) return res.status(500).json({ message: 'Paystack not configured' });
      const initRes = await fetch('https://api.paystack.co/transaction/initialize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${secret}` },
        body: JSON.stringify({
          email: result[0].email || 'noemail@example.com',
          amount: result[0].total_cents, // treat cents as kobo
          reference,
        }),
      });
      const initJson = await initRes.json();
      if (!initRes.ok || !initJson?.status) {
        return res.status(502).json({ message: 'Failed to initialize Paystack' });
      }
      return res.json({ reference, redirectUrl: initJson.data.authorization_url, method });
    }

    if (method === 'ussd' || method === 'bank_transfer') {
      // For USSD and Bank Transfer, we need to provide instructions
      // These will be handled differently in the mobile app
      const instructions = method === 'ussd' 
        ? `*737*${result[0].total_cents}*${reference}#`
        : `Transfer ${(result[0].total_cents / 100).toFixed(2)} to BANK: 0123456789, ACCOUNT: ${reference}`;
      
      await pool.query(
        'UPDATE orders SET payment_instructions = :instructions WHERE id = :orderId',
        { instructions, orderId }
      );
      
      return res.json({ 
        reference, 
        method, 
        instructions,
        amount: result[0].total_cents,
        // Provide a verification endpoint
        verifyUrl: `/payments/verify?reference=${reference}`
      });
    }

    res.json({ reference, redirectUrl: null, method });
  }
);

// Generic webhook (legacy/manual) - kept for tests
router.post('/webhook', body('reference').isString(), body('status').isIn(['paid','failed']), async (req, res) => {
  const { reference, status } = req.body as { reference: string; status: 'paid' | 'failed' };
  const pool = getPool();
  await pool.query('UPDATE orders SET payment_status = :status WHERE payment_reference = :reference', { status, reference });
  res.json({ ok: true });
});

// Paystack webhook with signature verification
router.post('/paystack/webhook', async (req, res) => {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return res.status(500).json({ message: 'Paystack not configured' });
  const signature = (req.headers['x-paystack-signature'] as string) || '';
  const rawBody = JSON.stringify(req.body || {});
  const hash = crypto.createHmac('sha512', secret).update(rawBody).digest('hex');
  if (hash !== signature) return res.status(401).json({ message: 'Invalid signature' });

  const event = req.body?.event;
  const data = req.body?.data || {};
  const reference: string | undefined = data.reference;
  if (!reference) return res.json({ ok: true });

  const pool = getPool();
  if (event === 'charge.success') {
    await pool.query('UPDATE orders SET payment_status = "paid" WHERE payment_reference = :reference', { reference });
  } else if (event === 'charge.failed') {
    await pool.query('UPDATE orders SET payment_status = "failed" WHERE payment_reference = :reference', { reference });
  }
  res.json({ ok: true });
});

// Verify by reference (used after redirect success)
router.get('/verify', async (req, res) => {
  const reference = (req.query.reference as string) || '';
  if (!reference) return res.status(400).json({ message: 'Missing reference' });
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return res.status(500).json({ message: 'Paystack not configured' });
  const resp = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` }
  });
  const json = await resp.json();
  const status = json?.data?.status === 'success' ? 'paid' : 'failed';
  const pool = getPool();
  await pool.query('UPDATE orders SET payment_status = :status WHERE payment_reference = :reference', { status, reference });
  res.json({ reference, status });
});

// Simple status by reference or orderId
router.get('/status', async (req, res) => {
  const reference = (req.query.reference as string) || '';
  const orderId = req.query.orderId ? Number(req.query.orderId as string) : undefined;
  const pool = getPool();
  let rows: any[] = [];
  if (reference) {
    const [r] = await pool.query('SELECT payment_status FROM orders WHERE payment_reference = :reference', { reference });
    rows = r as any[];
  } else if (orderId) {
    const [r] = await pool.query('SELECT payment_status FROM orders WHERE id = :orderId', { orderId });
    rows = r as any[];
  } else {
    return res.status(400).json({ message: 'reference or orderId required' });
  }
  if (!rows.length) return res.status(404).json({ message: 'Not found' });
  res.json({ status: rows[0].payment_status });
});

export default router;



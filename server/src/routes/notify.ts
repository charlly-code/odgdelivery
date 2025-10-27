import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { getPool } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// List notifications for current user
router.get('/mine', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, title, body, read_at, created_at FROM notifications WHERE user_id = :userId ORDER BY id DESC LIMIT 200', { userId });
  res.json(rows);
});

router.post(
  '/',
  body('userId').isInt({ min: 1 }),
  body('title').isString().isLength({ min: 1 }),
  body('body').isString().isLength({ min: 1 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { userId, title, body: messageBody } = req.body as { userId: number; title: string; body: string };
    const serverKey = process.env.FCM_SERVER_KEY;
    if (!serverKey) return res.status(500).json({ message: 'FCM not configured' });
    const pool = getPool();
    const [rows] = await pool.query('SELECT token FROM device_tokens WHERE user_id = :userId', { userId });
    const tokens = (rows as Array<{ token: string }>).map(r => r.token);
    if (!tokens.length) return res.json({ sent: 0 });

    // persist to notifications table
    await pool.query('INSERT INTO notifications (user_id, title, body) VALUES (:userId, :title, :body)', { userId, title, body: messageBody });

    const resp = await fetch('https://fcm.googleapis.com/fcm/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `key=${serverKey}`,
      },
      body: JSON.stringify({
        registration_ids: tokens,
        notification: { title, body: messageBody },
        data: { title, body: messageBody },
      }),
    });
    const json = await resp.json().catch(() => ({}));
    res.json({ sent: tokens.length, response: json });
  }
);

export default router;



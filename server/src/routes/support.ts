import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { getPool } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const router = Router();

// Vendor/students/riders can send messages to admins
router.post(
  '/',
  requireAuth,
  body('message').isString().isLength({ min: 1 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const userId = (req as any).user.userId as number;
    const { message } = req.body as { message: string };
    const pool = getPool();
    const [result] = await pool.query('INSERT INTO support_messages (user_id, message) VALUES (:userId, :message)', { userId, message });
    // mirror to messages table for unified chat history
    await pool.query('INSERT INTO messages (sender_id, receiver_id, room, body) VALUES (:senderId, NULL, :room, :body)', { senderId: userId, room: `support:${userId}`, body: message });
    res.status(201).json({ id: (result as any).insertId });
  }
);

// Authenticated user can fetch their own messages
router.get('/mine', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, message, created_at FROM support_messages WHERE user_id = :userId ORDER BY id DESC', { userId });
  res.json(rows);
});

export default router;



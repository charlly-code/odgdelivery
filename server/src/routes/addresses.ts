import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { getPool } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const pool = getPool();
  const [rows] = await pool.query('SELECT id, label, address_text, is_default FROM addresses WHERE user_id = :userId', { userId });
  res.json(rows);
});

router.post(
  '/',
  requireAuth,
  body('label').isString().isLength({ min: 1 }),
  body('address').isString().isLength({ min: 3 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const userId = (req as any).user.userId as number;
    const { label, address } = req.body as { label: string; address: string };
    const pool = getPool();
    const [result] = await pool.query(
      'INSERT INTO addresses (user_id, label, address_text) VALUES (:userId, :label, :address)',
      { userId, label, address }
    );
    const r = result as { insertId: number };
    res.status(201).json({ id: r.insertId });
  }
);

router.patch(
  '/:id/default',
  requireAuth,
  async (req, res) => {
    const userId = (req as any).user.userId as number;
    const id = Number(req.params.id);
    const pool = getPool();
    await pool.query('UPDATE addresses SET is_default = 0 WHERE user_id = :userId', { userId });
    await pool.query('UPDATE addresses SET is_default = 1 WHERE id = :id AND user_id = :userId', { id, userId });
    res.json({ ok: true });
  }
);

router.delete('/:id', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const id = Number(req.params.id);
  const pool = getPool();
  await pool.query('DELETE FROM addresses WHERE id = :id AND user_id = :userId', { id, userId });
  res.json({ ok: true });
});

export default router;



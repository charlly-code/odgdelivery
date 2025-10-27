import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { getPool } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  const userId = (req as any).user.userId as number;
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT id, document_type, document_url, status FROM rider_documents WHERE user_id = :userId',
    { userId }
  );
  res.json(rows);
});

router.post(
  '/',
  requireAuth,
  body('documentType').isString().isLength({ min: 2 }),
  body('documentUrl').isString().isLength({ min: 5 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const userId = (req as any).user.userId as number;
    const { documentType, documentUrl } = req.body as { documentType: string; documentUrl: string };
    const pool = getPool();
    const [result] = await pool.query(
      'INSERT INTO rider_documents (user_id, document_type, document_url) VALUES (:userId, :documentType, :documentUrl)',
      { userId, documentType, documentUrl }
    );
    const r = result as { insertId: number };
    res.status(201).json({ id: r.insertId });
  }
);

export default router;



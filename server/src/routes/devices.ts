import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { getPool } from '../lib/db';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post(
  '/register',
  requireAuth,
  body('platform').isIn(['ios','android']),
  body('token').isString().isLength({ min: 10 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const userId = (req as any).user.userId as number;
    const { platform, token } = req.body as { platform: 'ios' | 'android'; token: string };
    const pool = getPool();
    await pool.query(
      'INSERT INTO device_tokens (user_id, platform, token) VALUES (:userId, :platform, :token) ON DUPLICATE KEY UPDATE platform = VALUES(platform)',
      { userId, platform, token }
    );
    res.json({ ok: true });
  }
);

export default router;



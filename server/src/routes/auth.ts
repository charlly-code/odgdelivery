import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import bcrypt from 'bcryptjs';
import validator from 'validator';
import { getPool } from '../lib/db';
import { sendMail } from '../lib/mailer';
import { signToken } from '../lib/jwt';
import { requireAuth } from '../middleware/auth';

const router = Router();

router.post(
  '/signup',
  body('name').isString().isLength({ min: 2 }),
  body('email').isEmail().normalizeEmail(),
  body('phone').isString().isLength({ min: 6 }),
  body('password').isString().isLength({ min: 6 }),
  body('agreedToTerms').isBoolean().custom((value) => {
    if (value !== true) {
      throw new Error('Must agree to terms');
    }
    return true;
  }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { name, email, phone, password } = req.body as {
      name: string; email: string; phone: string; password: string;
    };
    const pool = getPool();
    const [existing] = await pool.query(
      'SELECT id FROM users WHERE email = :email OR phone = :phone LIMIT 1',
      { email, phone }
    );
    const rows = existing as Array<{ id: number }>;
    if (rows.length) return res.status(409).json({ message: 'Account already exists' });
    const passwordHash = await bcrypt.hash(password, 10);
    const [result] = await pool.query(
      `INSERT INTO users (name, email, phone, password_hash, role, is_verified) 
       VALUES (:name, :email, :phone, :passwordHash, NULL, 0)`,
      { name, email, phone, passwordHash }
    );
    const insert = result as { insertId: number };
    // generate code and send verification email
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    await pool.query('INSERT INTO email_verification_codes (user_id, email, code) VALUES (:userId, :email, :code)', { userId: insert.insertId, email, code });
    try {
      await sendMail(email, 'Verify your ODG Delivery account', `<p>Your verification code is <b>${code}</b></p>`);
    } catch {}
    return res.status(201).json({ userId: insert.insertId });
  }
);

router.get('/me', requireAuth, async (req, res) => {
  const userId = (req as any).user?.userId as number;
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT id, role, is_verified FROM users WHERE id = :userId LIMIT 1',
    { userId }
  );
  const result = rows as Array<{ id: number; role: string | null; is_verified: number }>;
  if (!result.length) return res.status(404).json({ message: 'User not found' });
  const u = result[0];
  res.json({ id: u.id, role: u.role, isVerified: Boolean(u.is_verified) });
});

router.post(
  '/login',
  body('emailOrPhone').isString().trim(),
  body('password').isString(),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { emailOrPhone: raw, password } = req.body as { emailOrPhone: string; password: string };
    const emailOrPhone = raw.includes('@') ? (validator.normalizeEmail(raw) ?? raw.toLowerCase()) : raw.replace(/\s+/g, '');
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT id, password_hash, role, is_verified FROM users 
       WHERE email = :v OR phone = :v LIMIT 1`,
      { v: emailOrPhone }
    );
    const result = rows as Array<{ id: number; password_hash: string; role: string | null; is_verified: number }>;
    if (!result.length) return res.status(401).json({ message: 'Invalid credentials' });
    const user = result[0];
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = signToken({ userId: user.id, role: (user.role as any) ?? null });
    return res.json({ token, role: user.role, isVerified: Boolean(user.is_verified) });
  }
);

router.post(
  '/select-role',
  body('role').isIn(['student', 'rider']),
  requireAuth,
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { role } = req.body as { role: 'student' | 'rider' };
    const userId = (req as any).user?.userId as number;
    const pool = getPool();
    await pool.query('UPDATE users SET role = :role WHERE id = :userId', { role, userId });
    const token = signToken({ userId, role });
    res.json({ token, role });
  }
);

// Request verification (resend)
router.post('/request-verification', body('email').isEmail().normalizeEmail(), async (req, res) => {
  const { email } = req.body as { email: string };
  const pool = getPool();
  const [rows] = await pool.query('SELECT id FROM users WHERE email = :email LIMIT 1', { email });
  const users = rows as Array<{ id: number }>;
  if (!users.length) return res.status(404).json({ message: 'User not found' });
  const userId = users[0].id;
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  await pool.query('INSERT INTO email_verification_codes (user_id, email, code) VALUES (:userId, :email, :code)', { userId, email, code });
  try { await sendMail(email, 'Your verification code', `<p>Code: <b>${code}</b></p>`); } catch {}
  res.json({ ok: true });
});

// Verify email
router.post('/verify', body('email').isEmail().normalizeEmail(), body('code').isString(), async (req, res) => {
  const { email, code } = req.body as { email: string; code: string };
  const pool = getPool();
  const [rows] = await pool.query(
    'SELECT evc.id, u.id as user_id FROM email_verification_codes evc JOIN users u ON u.id = evc.user_id WHERE evc.email = :email AND evc.code = :code AND evc.used = 0 ORDER BY evc.id DESC LIMIT 1',
    { email, code }
  );
  const matches = rows as Array<{ id: number; user_id: number }>;
  if (!matches.length) return res.status(400).json({ message: 'Invalid code' });
  const rec = matches[0];
  await pool.query('UPDATE users SET is_verified = 1 WHERE id = :userId', { userId: rec.user_id });
  await pool.query('UPDATE email_verification_codes SET used = 1 WHERE id = :id', { id: rec.id });
  res.json({ verified: true });
});

// Forgot password
router.post('/forgot-password', body('email').isEmail().normalizeEmail(), async (req, res) => {
  const { email } = req.body as { email: string };
  const pool = getPool();
  const [rows] = await pool.query('SELECT id FROM users WHERE email = :email LIMIT 1', { email });
  const users = rows as Array<{ id: number }>;
  if (!users.length) return res.json({ ok: true });
  const userId = users[0].id;
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  await pool.query('INSERT INTO password_reset_codes (user_id, email, code) VALUES (:userId, :email, :code)', { userId, email, code });
  try { await sendMail(email, 'Reset your password', `<p>Reset code: <b>${code}</b></p>`); } catch {}
  res.json({ ok: true });
});

// Reset password
router.post(
  '/reset-password',
  body('email').isEmail().normalizeEmail(),
  body('code').isString(),
  body('newPassword').isString().isLength({ min: 6 }),
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
    const { email, code, newPassword } = req.body as { email: string; code: string; newPassword: string };
    const pool = getPool();
    const [rows] = await pool.query(
      'SELECT prc.id, u.id as user_id FROM password_reset_codes prc JOIN users u ON u.id = prc.user_id WHERE prc.email = :email AND prc.code = :code AND prc.used = 0 ORDER BY prc.id DESC LIMIT 1',
      { email, code }
    );
    const matches = rows as Array<{ id: number; user_id: number }>;
    if (!matches.length) return res.status(400).json({ message: 'Invalid code' });
    const passwordHash = await bcrypt.hash(newPassword, 10);
    await pool.query('UPDATE users SET password_hash = :passwordHash WHERE id = :userId', { passwordHash, userId: matches[0].user_id });
    await pool.query('UPDATE password_reset_codes SET used = 1 WHERE id = :id', { id: matches[0].id });
    res.json({ ok: true });
  }
);

export default router;



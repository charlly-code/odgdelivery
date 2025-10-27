import 'dotenv/config';
import express from 'express';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import cors from 'cors';
import { json, urlencoded } from 'express';
import { createPoolConnection } from './lib/db';
import authRouter from './routes/auth';
import addressesRouter from './routes/addresses';
import riderDocsRouter from './routes/riderDocs';
import vendorsRouter from './routes/vendors';
import ordersRouter from './routes/orders';
import paymentsRouter from './routes/payments';
import devicesRouter from './routes/devices';
import notifyRouter from './routes/notify';
import adminRouter from './routes/admin';
import riderRouter from './routes/rider';
import supportRouter from './routes/support';
import filesRouter from './routes/files';
import favoritesRouter from './routes/favorites';
import searchRouter from './routes/search';
import { ensureSchemaUpgrades } from './lib/migrations';

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: {
    origin: ['http://localhost:3000', 'http://10.0.2.2:4000', 'http://localhost:4000', 'http://192.168.249.205:4000'],
    credentials: true
  }
});
const PORT = process.env.PORT ? Number(process.env.PORT) : 4000;
let dbReady = false;

app.use(cors({
  origin: ['http://localhost:3000', 'http://10.0.2.2:4000', 'http://localhost:4000', 'http://192.168.249.205:4000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Capture raw body for Paystack webhook signature verification
app.use((req, _res, next) => {
  if (req.path === '/payments/paystack/webhook') {
    let data = '';
    req.setEncoding('utf8');
    req.on('data', (chunk) => { data += chunk; });
    req.on('end', () => {
      try { (req as any).rawBody = data; req.body = data ? JSON.parse(data) : {}; } catch { req.body = {}; }
      next();
    });
  } else {
    next();
  }
});
app.use(json({ limit: '15mb' }));
app.use(urlencoded({ extended: true, limit: '15mb' }));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', dbReady });
});

// Serve uploads in all environments
// eslint-disable-next-line @typescript-eslint/no-var-requires
const path = require('path') as typeof import('path');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const expressStatic = require('express') as typeof import('express');
const uploadsDir = path.resolve(__dirname, '../uploads');
app.use('/uploads', expressStatic.static(uploadsDir));

app.use('/auth', authRouter);
app.use('/addresses', addressesRouter);
app.use('/rider-docs', riderDocsRouter);
app.use('/vendors', vendorsRouter);
app.use('/orders', ordersRouter);
app.use('/payments', paymentsRouter);
app.use('/devices', devicesRouter);
app.use('/notify', notifyRouter);
app.use('/admin', adminRouter);
app.use('/rider', riderRouter);
app.use('/support', supportRouter);
app.use('/files', filesRouter);
app.use('/favorites', favoritesRouter);
app.use('/search', searchRouter);

// In production, serve web build from ../web/dist
if (process.env.NODE_ENV === 'production') {
  const webDist = path.resolve(__dirname, '../../web/dist');
  app.use(expressStatic.static(webDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(webDist, 'index.html'));
  });
}

// Start HTTP listener immediately so /health is reachable even if DB is slow
server.listen(PORT, '0.0.0.0', () => {
  // eslint-disable-next-line no-console
  console.log(`API listening on http://0.0.0.0:${PORT} (LAN accessible)`);
});

// Initialize database and run schema/migrations in the background
(async function initDb() {
  try {
    const pool = await createPoolConnection();
    if (process.env.APPLY_SCHEMA_ON_START === 'true' || process.env.NODE_ENV !== 'production') {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const fs = require('fs') as typeof import('fs');
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const path = require('path') as typeof import('path');
      const schemaPath = path.resolve(__dirname, '../..', 'schema.sql');
      if (fs.existsSync(schemaPath)) {
        const sql = fs.readFileSync(schemaPath, 'utf8');
        const statements = sql
          .split(/;\s*\n/)
          .map((s: string) => s.trim())
          .filter((s: string) => s.length > 0 && !s.startsWith('--'));
        for (const stmt of statements) {
          // eslint-disable-next-line no-await-in-loop
          await pool.query(stmt);
        }
      }
    }
    await ensureSchemaUpgrades(pool);
    dbReady = true;
    // eslint-disable-next-line no-console
    console.log('[db] initialized and schema ensured');
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('[db] initialization failed', error);
  }
})();

// Socket.io events
io.on('connection', (socket) => {
  // eslint-disable-next-line no-console
  console.log('socket connected', socket.id);
  
  socket.on('join', (room: string) => socket.join(room));
  
  socket.on('message', async (payload: { room?: string; senderId: number; receiverId?: number; body: string }) => {
    try {
      const { getPool } = await import('./lib/db');
      const pool = getPool();
      await pool.query(
        'INSERT INTO messages (sender_id, receiver_id, room, body) VALUES (:senderId, :receiverId, :room, :body)',
        { senderId: payload.senderId, receiverId: payload.receiverId ?? null, room: payload.room ?? null, body: payload.body }
      );
    } catch {}
    if (payload.room) io.to(payload.room).emit('message', payload);
  });
  
  // Order tracking updates
  socket.on('join-order', (orderId: number) => {
    socket.join(`order:${orderId}`);
  });

  socket.on('join-user-room', (userId: number) => {
    socket.join(`user:${userId}`);
  });

  // Send order updates to users
  socket.on('order-status-update', async (payload: { orderId: number; status: string; userId?: number; riderId?: number }) => {
    try {
      const { getPool } = await import('./lib/db');
      const pool = getPool();
      
      // Update order status
      await pool.query('UPDATE orders SET status = :status WHERE id = :orderId', { 
        status: payload.status, 
        orderId: payload.orderId 
      });
      
      // Track status history
      await pool.query('INSERT INTO order_status_history (order_id, status) VALUES (:orderId, :status)', { 
        orderId: payload.orderId, 
        status: payload.status 
      });
      
      // Notify order tracking room
      io.to(`order:${payload.orderId}`).emit('order-status-changed', { 
        orderId: payload.orderId, 
        status: payload.status 
      });
      
      // Notify user if userId provided
      if (payload.userId) {
        io.to(`user:${payload.userId}`).emit('order-updated', {
          orderId: payload.orderId,
          status: payload.status
        });
      }
      
      // Notify rider if riderId provided
      if (payload.riderId) {
        io.to(`user:${payload.riderId}`).emit('order-updated', {
          orderId: payload.orderId,
          status: payload.status
        });
      }
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  });

  // Broadcast new orders to available riders
  socket.on('new-order-created', (order: any) => {
    io.emit('new-order', order);
  });
  
  socket.on('order-status-update', async (payload: { orderId: number; status: string; userId: number }) => {
    try {
      const { getPool } = await import('./lib/db');
      const pool = getPool();
      await pool.query('UPDATE orders SET status = :status WHERE id = :orderId', { status: payload.status, orderId: payload.orderId });
      await pool.query('INSERT INTO order_status_history (order_id, status) VALUES (:orderId, :status)', { orderId: payload.orderId, status: payload.status });
      
      // Notify all clients tracking this order
      io.to(`order:${payload.orderId}`).emit('order-status-changed', { orderId: payload.orderId, status: payload.status });
    } catch {}
  });
  
  socket.on('driver-location-update', async (payload: { orderId: number; riderId: number; latitude: number; longitude: number }) => {
    try {
      const { getPool } = await import('./lib/db');
      const pool = getPool();
      await pool.query(
        'INSERT INTO rider_locations (rider_id, order_id, latitude, longitude) VALUES (:riderId, :orderId, :latitude, :longitude)',
        { riderId: payload.riderId, orderId: payload.orderId, latitude: payload.latitude, longitude: payload.longitude }
      );
      
      // Notify clients tracking this order
      io.to(`order:${payload.orderId}`).emit('driver-location-updated', {
        orderId: payload.orderId,
        latitude: payload.latitude,
        longitude: payload.longitude,
        timestamp: new Date().toISOString()
      });
    } catch {}
  });
  
  socket.on('disconnect', () => {});
});



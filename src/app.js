import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import helmet from 'helmet';
import cors from 'cors';

import { pool } from './lib/db.js';
import roomsRouter from './routes/rooms.js';
import bookingsRouter from './routes/bookings.js';
import reviewsRouter from './routes/reviews.js';
import eventsRouter from './routes/events.js';
import adminRouter from './routes/admin.js';
import paymentsRouter from './routes/payments.js';
import publicDataRouter from './routes/publicData.js';
import offersRouter from './routes/offers.js';
import contactsRouter from './routes/contacts.js';

dotenv.config();

const app = express();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static frontend
app.use(express.static(path.join(__dirname, '..', 'public')));
// Serve images from the images directory
app.use('/images', express.static(path.join(__dirname, '..', 'images')));

// Health check
app.get('/health', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT 1 AS ok');
    res.json({ ok: rows[0].ok === 1 });
  } catch (err) {
    res.status(500).json({ ok: false, error: 'DB connection failed' });
  }
});

// API routes
app.use('/api/rooms', roomsRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/events', eventsRouter);
app.use('/api/offers', offersRouter);
app.use('/api/admin', adminRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/contacts', contactsRouter);
app.use('/api', publicDataRouter);

export default app;



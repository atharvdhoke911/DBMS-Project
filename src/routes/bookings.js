import express from 'express';
import { pool } from '../lib/db.js';

const router = express.Router();

function nightsBetween(checkIn, checkOut) {
  const ms = new Date(checkOut) - new Date(checkIn);
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

async function isRoomAvailable(roomId, checkIn, checkOut) {
  const [rows] = await pool.query(
    `SELECT COUNT(*) AS overlap
     FROM bookings
     WHERE room_id = ?
       AND status <> 'cancelled'
       AND NOT (check_out <= ? OR check_in >= ?)`,
    [roomId, checkIn, checkOut]
  );
  return rows[0].overlap === 0;
}

router.post('/', async (req, res) => {
  try {
    const { roomId, checkIn, checkOut, guests, customerName, customerEmail, paymentMethod } = req.body;
    if (!roomId || !checkIn || !checkOut || !guests || !customerName || !customerEmail) {
      return res.status(400).json({ error: 'Missing required fields' });
    }
    const [[room]] = await pool.query('SELECT * FROM rooms WHERE id = ?', [roomId]);
    if (!room) return res.status(404).json({ error: 'Room not found' });

    const available = await isRoomAvailable(roomId, checkIn, checkOut);
    if (!available) return res.status(409).json({ error: 'Room not available for selected dates' });

    const nights = nightsBetween(checkIn, checkOut);
    if (nights <= 0) return res.status(400).json({ error: 'Invalid dates' });
    const total = Number(room.price_per_night) * nights;

    const [result] = await pool.query(
      `INSERT INTO bookings (room_id, customer_name, customer_email, guests, check_in, check_out, total_price, status, payment_method)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'pending', ?)`,
      [roomId, customerName, customerEmail, guests, checkIn, checkOut, total, paymentMethod === 'stripe' ? 'stripe' : 'none']
    );

    res.status(201).json({
      id: result.insertId,
      totalPrice: total,
      currency: 'usd',
      status: 'pending',
      paymentMethod: paymentMethod || 'none'
    });
  } catch (e) {
    res.status(500).json({ error: 'Failed to create booking' });
  }
});

export default router;



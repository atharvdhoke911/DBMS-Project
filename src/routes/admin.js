import express from 'express';
import { pool } from '../lib/db.js';

const router = express.Router();

function requireAdmin(req, res, next) {
  const provided = req.headers['x-admin-password'];
  if (!provided || provided !== process.env.ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
}

router.post('/rooms', requireAdmin, async (req, res) => {
  try {
    const { name, description, capacity, pricePerNight, images, amenities } = req.body;
    if (!name || !pricePerNight) return res.status(400).json({ error: 'Missing fields' });
    const [result] = await pool.query(
      'INSERT INTO rooms (name, description, capacity, price_per_night) VALUES (?, ?, ?, ?)',
      [name, description || null, capacity || 2, pricePerNight]
    );
    const roomId = result.insertId;
    if (Array.isArray(images)) {
      for (const img of images) {
        await pool.query('INSERT INTO room_images (room_id, image_url, alt_text) VALUES (?, ?, ?)', [roomId, img.imageUrl, img.altText || null]);
      }
    }
    if (Array.isArray(amenities)) {
      for (const amenityName of amenities) {
        const [[amenity]] = await pool.query('SELECT id FROM amenities WHERE name = ?', [amenityName]);
        let amenityId = amenity?.id;
        if (!amenityId) {
          const [ar] = await pool.query('INSERT INTO amenities (name) VALUES (?)', [amenityName]);
          amenityId = ar.insertId;
        }
        await pool.query('INSERT IGNORE INTO room_amenities (room_id, amenity_id) VALUES (?, ?)', [roomId, amenityId]);
      }
    }
    res.status(201).json({ id: roomId });
  } catch (e) {
    res.status(500).json({ error: 'Failed to add room' });
  }
});

router.post('/offers', requireAdmin, async (req, res) => {
  try {
    const { title, description, discountPercent, validFrom, validTo, imageUrl } = req.body;
    if (!title || discountPercent == null || !validFrom || !validTo) return res.status(400).json({ error: 'Missing fields' });
    const [result] = await pool.query(
      'INSERT INTO offers (title, description, discount_percent, valid_from, valid_to, image_url) VALUES (?, ?, ?, ?, ?, ?)',
      [title, description || null, discountPercent, validFrom, validTo, imageUrl || null]
    );
    res.status(201).json({ id: result.insertId });
  } catch (e) {
    res.status(500).json({ error: 'Failed to add offer' });
  }
});

router.post('/events', requireAdmin, async (req, res) => {
  try {
    const { title, description, eventDate, imageUrl } = req.body;
    if (!title || !eventDate) return res.status(400).json({ error: 'Missing fields' });
    const [result] = await pool.query(
      'INSERT INTO events (title, description, event_date, image_url) VALUES (?, ?, ?, ?)',
      [title, description || null, eventDate, imageUrl || null]
    );
    res.status(201).json({ id: result.insertId });
  } catch (e) {
    res.status(500).json({ error: 'Failed to add event' });
  }
});

export default router;



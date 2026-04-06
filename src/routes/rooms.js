import express from 'express';
import { pool } from '../lib/db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rooms] = await pool.query('SELECT * FROM rooms');
    const roomIds = rooms.map(r => r.id);
    let imagesByRoom = {};
    let amenitiesByRoom = {};
    if (roomIds.length) {
      const [images] = await pool.query('SELECT * FROM room_images WHERE room_id IN (?)', [roomIds]);
      imagesByRoom = images.reduce((acc, img) => {
        (acc[img.room_id] = acc[img.room_id] || []).push(img);
        return acc;
      }, {});
      const [amenities] = await pool.query(`
        SELECT ra.room_id, a.name
        FROM room_amenities ra
        JOIN amenities a ON a.id = ra.amenity_id
        WHERE ra.room_id IN (?)
      `, [roomIds]);
      amenitiesByRoom = amenities.reduce((acc, row) => {
        (acc[row.room_id] = acc[row.room_id] || []).push(row.name);
        return acc;
      }, {});
    }
    const result = rooms.map(r => ({
      ...r,
      images: imagesByRoom[r.id] || [],
      amenities: amenitiesByRoom[r.id] || []
    }));
    res.json(result);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch rooms' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const roomId = Number(req.params.id);
    const [[room]] = await pool.query('SELECT * FROM rooms WHERE id = ?', [roomId]);
    if (!room) return res.status(404).json({ error: 'Room not found' });
    const [images] = await pool.query('SELECT * FROM room_images WHERE room_id = ?', [roomId]);
    const [amenities] = await pool.query(`
      SELECT a.name FROM room_amenities ra JOIN amenities a ON a.id = ra.amenity_id WHERE ra.room_id = ?
    `, [roomId]);
    res.json({ ...room, images, amenities: amenities.map(a => a.name) });
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch room' });
  }
});

export default router;



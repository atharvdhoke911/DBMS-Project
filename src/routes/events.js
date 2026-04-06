import express from 'express';
import { pool } from '../lib/db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM events ORDER BY event_date ASC');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

router.post('/', async (req, res) => {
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



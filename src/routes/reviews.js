import express from 'express';
import { pool } from '../lib/db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM reviews ORDER BY created_at DESC');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch reviews' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { customerName, rating, comment } = req.body;
    if (!customerName || !rating) return res.status(400).json({ error: 'Missing fields' });
    const [result] = await pool.query(
      'INSERT INTO reviews (customer_name, rating, comment) VALUES (?, ?, ?)',
      [customerName, rating, comment || null]
    );
    res.status(201).json({ id: result.insertId });
  } catch (e) {
    res.status(500).json({ error: 'Failed to add review' });
  }
});

export default router;



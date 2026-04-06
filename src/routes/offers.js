import express from 'express';
import { pool } from '../lib/db.js';

const router = express.Router();



router.post('/', async (req, res) => {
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

export default router;



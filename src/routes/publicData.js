import express from 'express';
import { pool } from '../lib/db.js';

const router = express.Router();

router.get('/offers', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM offers ORDER BY valid_from DESC');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch offers' });
  }
});

router.get('/restaurant-items', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM restaurant_items ORDER BY id DESC');
    res.json(rows);
  } catch (e) {
    res.status(500).json({ error: 'Failed to fetch restaurant items' });
  }
});

export default router;



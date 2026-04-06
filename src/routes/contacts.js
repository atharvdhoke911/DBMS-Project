import express from 'express';
import { pool } from '../lib/db.js';

const router = express.Router();

// Get all contacts
router.get('/', async (req, res) => {
  try {
    const [contacts] = await pool.query('SELECT * FROM contacts ORDER BY created_at DESC');
    res.json(contacts);
  } catch (e) {
    console.error('Error fetching contacts:', e);
    res.status(500).json({ error: 'Failed to fetch contacts' });
  }
});

// Add a new contact
router.post('/', async (req, res) => {
  try {
    const { name, email, message } = req.body;
    
    // Validate required fields
    if (!name || !email || !message) {
      return res.status(400).json({ error: 'Name, email and message are required' });
    }
    
    const [result] = await pool.query(
      'INSERT INTO contacts (name, email, message) VALUES (?, ?, ?)',
      [name, email, message]
    );
    
    res.status(201).json({ 
      id: result.insertId,
      name,
      email,
      message,
      created_at: new Date()
    });
  } catch (e) {
    console.error('Error creating contact:', e);
    res.status(500).json({ error: 'Failed to save contact information' });
  }
});

export default router;
import express from 'express';
import Stripe from 'stripe';
import { pool } from '../lib/db.js';

const router = express.Router();
const stripeSecret = process.env.STRIPE_SECRET_KEY || '';
const stripe = stripeSecret ? new Stripe(stripeSecret) : null;

router.post('/create-intent', async (req, res) => {
  try {
    if (!stripe) return res.status(400).json({ error: 'Stripe not configured' });
    const { bookingId } = req.body;
    if (!bookingId) return res.status(400).json({ error: 'Missing bookingId' });
    const [[booking]] = await pool.query('SELECT * FROM bookings WHERE id = ?', [bookingId]);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.status !== 'pending') return res.status(400).json({ error: 'Invalid booking status' });

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(Number(booking.total_price) * 100),
      currency: 'usd',
      automatic_payment_methods: { enabled: true },
      metadata: { bookingId: String(bookingId) }
    });
    await pool.query('UPDATE bookings SET stripe_payment_intent = ? WHERE id = ?', [paymentIntent.id, bookingId]);
    res.json({ clientSecret: paymentIntent.client_secret });
  } catch (e) {
    res.status(500).json({ error: 'Failed to create payment intent' });
  }
});

router.post('/confirm', async (req, res) => {
  try {
    const { bookingId } = req.body;
    if (!bookingId) return res.status(400).json({ error: 'Missing bookingId' });
    const [[booking]] = await pool.query('SELECT * FROM bookings WHERE id = ?', [bookingId]);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    if (booking.payment_method !== 'stripe') return res.status(400).json({ error: 'Not a Stripe booking' });

    // In real systems, use Stripe webhooks. Here we poll the intent.
    if (!stripe) return res.status(400).json({ error: 'Stripe not configured' });
    const intentId = booking.stripe_payment_intent;
    const intent = await stripe.paymentIntents.retrieve(intentId);
    if (intent.status === 'succeeded') {
      await pool.query('UPDATE bookings SET status = \"confirmed\" WHERE id = ?', [bookingId]);
      return res.json({ status: 'confirmed' });
    }
    res.json({ status: intent.status });
  } catch (e) {
    res.status(500).json({ error: 'Failed to confirm payment' });
  }
});

export default router;



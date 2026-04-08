const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const db = require('../database');
const jwt = require('jsonwebtoken');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:8080';

// Middleware to verify JWT token
const authenticate = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

    const token = authHeader.split(' ')[1];
    jwt.verify(token, JWT_SECRET, (err, decoded) => {
        if (err) return res.status(401).json({ error: 'Invalid token' });
        req.user = decoded;
        next();
    });
};

// Create regular body parser for checkout session
router.use('/create-checkout-session', express.json());

// Create Checkout Session
router.post('/create-checkout-session', authenticate, async (req, res) => {
    try {
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [
                {
                    price_data: {
                        currency: 'usd',
                        product_data: {
                            name: 'Executive Comeback OS',
                            description: 'Full access to the 11-module framework, interview prep, salary negotiation, CV, and LinkedIn optimization templates.',
                        },
                        unit_amount: 4900, // $49.00
                    },
                    quantity: 1,
                },
            ],
            mode: 'payment',
            success_url: `${FRONTEND_URL}/portal.html?session_id={CHECKOUT_SESSION_ID}&success=true`,
            cancel_url: `${FRONTEND_URL}/portal.html?canceled=true`,
            client_reference_id: req.user.id.toString(), // Connect payment to the user ID
            customer_email: req.user.email,
        });

        res.json({ id: session.id, url: session.url });
    } catch (error) {
        console.error('Stripe error:', error);
        res.status(500).json({ error: error.message });
    }
});

// The webhook needs the raw body, so we don't parse JSON here.
// express.raw() is configured in index.js for this specific route.
router.post('/webhook', async (req, res) => {
    const sig = req.headers['stripe-signature'];
    let event;

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET);
    } catch (err) {
        console.error('Webhook signature verification failed.', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the checkout.session.completed event
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        const userId = session.client_reference_id;

        if (userId) {
            // Fulfill the purchase by marking the user as paid
            db.run(`UPDATE users SET has_paid = 1 WHERE id = ?`, [userId], (err) => {
                if (err) console.error("Error updating user payment status", err);
                else console.log(`User ${userId} successfully accessed premium templates.`);
            });
        }
    }

    res.json({ received: true });
});

// API endpoint to simulate payment (for testing locally without setting up Stripe CLI)
router.post('/simulate-payment', authenticate, (req, res) => {
    db.run(`UPDATE users SET has_paid = 1 WHERE id = ?`, [req.user.id], (err) => {
        if (err) return res.status(500).json({ error: 'Database update failed' });
        res.json({ message: 'Simulated payment success. Access granted.' });
    });
});

module.exports = router;

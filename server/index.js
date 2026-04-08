require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();
const port = process.env.PORT || 3000;

// Webhook parsing needs raw body (done inside payments route)
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/templates', require('./routes/templates'));

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Waypoint Backend is running' });
});

app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});

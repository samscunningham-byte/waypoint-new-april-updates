const express = require('express');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const db = require('../database');
const router = express.Router();

const JWT_SECRET = process.env.JWT_SECRET || 'fallback_secret';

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

// Middleware to check if user has paid
const requirePayment = (req, res, next) => {
    // Check DB explicitly to ensure we have the latest payment status,
    // since the JWT might be stale if payment just occurred.
    db.get(`SELECT has_paid FROM users WHERE id = ?`, [req.user.id], (err, user) => {
        if (err || !user) return res.status(500).json({ error: 'Database error' });
        if (user.has_paid !== 1) {
            return res.status(403).json({ error: 'Template access requires a premium subscription.', requires_payment: true });
        }
        next();
    });
};

// Get list of available templates (metadata only, no content)
router.get('/', authenticate, (req, res) => {
    const templatesDir = path.join(__dirname, '..', 'data', 'templates');
    fs.readdir(templatesDir, (err, files) => {
        if (err) return res.status(500).json({ error: 'Could not list templates' });

        const templates = files
            .filter(f => f.endsWith('.md'))
            .map(f => ({
                id: f.replace('.md', ''),
                name: f.replace(/_/g, ' ').replace('.md', '').replace(/\b\w/g, c => c.toUpperCase())
            }));

        res.json({ templates });
    });
});

// Download/View specific template (Premium only)
router.get('/:id', authenticate, requirePayment, (req, res) => {
    const templateId = req.params.id;
    // Basic sanitization
    const cleanId = path.basename(templateId);

    const filePath = path.join(__dirname, '..', 'data', 'templates', `${cleanId}.md`);

    if (fs.existsSync(filePath)) {
        res.sendFile(filePath);
    } else {
        res.status(404).json({ error: 'Template not found' });
    }
});

module.exports = router;

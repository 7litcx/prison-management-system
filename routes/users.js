const express = require('express');
const bcrypt = require('bcryptjs');
const router = require('express').Router();
const { pool } = require('../config/db');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

router.post('/', authenticateToken, authorizeRole(['admin']), async (req, res) => {
    const { username, password, role } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    
    try {
        await pool.execute(
            'INSERT INTO Users (username, password_hash, role) VALUES (?, ?, ?)',
            [username, hashedPassword, role]
        );
        res.json({ message: 'User created successfully' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Username already exists' });
        }
        console.error('User creation error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

router.get('/', authenticateToken, authorizeRole(['admin']), async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT id, username, role FROM Users');
        res.json(rows);
    } catch (err) {
        console.error('Users fetch error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
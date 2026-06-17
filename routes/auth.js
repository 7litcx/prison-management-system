const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const router = express.Router();

router.post('/login', async (req, res) => {
    const { username, password } = req.body;
    
    console.log('🔍 Login attempt:', username); // Debug log
    
    try {
        if (!pool) {
            throw new Error('Database pool not initialized');
        }
        
        const [rows] = await pool.execute('SELECT * FROM Users WHERE username = ?', [username]);
        console.log(`📊 Found users: ${rows.length}`); // Debug log
        
        if (rows.length === 0) {
            return res.status(400).json({ message: 'User not found' });
        }

        const user = rows[0];
        const validPass = await bcrypt.compare(password, user.password_hash);
        
        if (!validPass) {
            return res.status(400).json({ message: 'Invalid password' });
        }

        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'your_super_secret_key_123');
        console.log('✅ Login successful:', user.username); // Debug log
        res.json({ token, role: user.role });
    } catch (err) {
        console.error('💥 LOGIN ERROR:', err); // Detailed error
        res.status(500).json({ 
            message: 'Server error', 
            error: process.env.NODE_ENV === 'development' ? err.message : 'Internal error' 
        });
    }
});

router.post('/google', async (req, res) => {
    const { credential } = req.body;
    try {
        if (!pool) throw new Error('Database pool not initialized');
        
        // In a real app we would verify the signature with google-auth-library
        const decoded = jwt.decode(credential);
        if (!decoded || !decoded.email) {
            return res.status(400).json({ message: 'Invalid Google token' });
        }
        
        const username = decoded.email;
        const [rows] = await pool.execute('SELECT * FROM Users WHERE username = ?', [username]);
        
        let user;
        if (rows.length === 0) {
            // Create the visitor user
            const randomPassword = Math.random().toString(36).slice(-10);
            const hashPass = await bcrypt.hash(randomPassword, 10);
            
            const [result] = await pool.execute(
                'INSERT INTO Users (username, password_hash, role) VALUES (?, ?, ?)',
                [username, hashPass, 'visitor']
            );
            user = { id: result.insertId, username, role: 'visitor' };
            console.log('✅ Google Visitor account created:', username);
        } else {
            user = rows[0];
            console.log('✅ Google Visitor logged in:', username);
        }
        
        const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET || 'your_super_secret_key_123');
        res.json({ token, role: user.role, username: user.username });
        
    } catch (err) {
        console.error('💥 GOOGLE AUTH ERROR:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

router.post('/signup', async (req, res) => {
    const { username, password } = req.body;
    try {
        if (!pool) {
            throw new Error('Database pool not initialized');
        }
        
        const [rows] = await pool.execute('SELECT * FROM Users WHERE username = ?', [username]);
        if (rows.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        const hashPass = await bcrypt.hash(password, 10);
        const [result] = await pool.execute(
            'INSERT INTO Users (username, password_hash, role) VALUES (?, ?, ?)',
            [username, hashPass, 'visitor']
        );
        
        const token = jwt.sign({ id: result.insertId, role: 'visitor' }, process.env.JWT_SECRET || 'your_super_secret_key_123');
        console.log('✅ Visitor signup successful:', username);
        res.json({ token, role: 'visitor', username });
    } catch (err) {
        console.error('💥 SIGNUP ERROR:', err);
        res.status(500).json({ message: 'Server error', error: err.message });
    }
});

module.exports = router;
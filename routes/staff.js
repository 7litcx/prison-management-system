const express = require('express');
const { pool } = require('../config/db');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const bcrypt = require('bcryptjs');
const router = express.Router();

// GET all staff members (Admin + Staff can view)
router.get('/', authenticateToken, authorizeRole(['admin', 'staff']), async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM Staff');
        res.json(rows);
    } catch (err) {
        console.error('Staff fetch error:', err);
        res.status(500).json({ message: 'Server error fetching staff' });
    }
});

// POST a new staff member (Admin only)
router.post('/', authenticateToken, authorizeRole(['admin']), async (req, res) => {
    const { id, name, position, department, email, hire_date } = req.body;
    const defaultPassword = `Staff@${id}`;

    try {
        const hashedPassword = await bcrypt.hash(defaultPassword, 10);
        
        // Insert into Staff
        await pool.execute(
            'INSERT INTO Staff (id, name, position, department, email, hire_date) VALUES (?, ?, ?, ?, ?, ?)',
            [id, name, position, department, email, hire_date]
        );

        // Insert into Users so they can log in
        try {
            await pool.execute(
                'INSERT INTO Users (username, password_hash, role) VALUES (?, ?, ?)',
                [email, hashedPassword, 'staff']
            );
        } catch (userErr) {
            // Rollback staff insertion if user creation fails
            await pool.execute('DELETE FROM Staff WHERE id = ?', [id]);
            throw userErr;
        }

        res.status(201).json({ message: `Staff created successfully. Default password is: ${defaultPassword}` });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Staff ID or Email already exists' });
        }
        res.status(500).json({ message: err.message });
    }
});

// PUT to edit an existing staff member (Admin only)
router.put('/:id', authenticateToken, authorizeRole(['admin']), async (req, res) => {
    const { name, position, department, email, hire_date } = req.body;
    try {
        // Get old email to update user account if changed
        const [oldStaff] = await pool.execute('SELECT email FROM Staff WHERE id = ?', [req.params.id]);
        
        await pool.execute(
            'UPDATE Staff SET name = ?, position = ?, department = ?, email = ?, hire_date = ? WHERE id = ?',
            [name, position, department, email, hire_date, req.params.id]
        );

        // Also update Users table if email changed
        if (oldStaff.length > 0 && oldStaff[0].email !== email) {
            await pool.execute(
                'UPDATE Users SET username = ? WHERE username = ?',
                [email, oldStaff[0].email]
            );
        }

        res.json({ message: 'Staff updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// DELETE a staff member (Admin only)
router.delete('/:id', authenticateToken, authorizeRole(['admin']), async (req, res) => {
    try {
        // Find staff email to delete associated User account
        const [staffRows] = await pool.execute('SELECT email FROM Staff WHERE id = ?', [req.params.id]);
        
        if (staffRows.length > 0) {
            const email = staffRows[0].email;
            await pool.execute('DELETE FROM Users WHERE username = ?', [email]);
        }
        
        // Delete staff record
        await pool.execute('DELETE FROM Staff WHERE id = ?', [req.params.id]);
        
        res.json({ message: 'Staff deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;

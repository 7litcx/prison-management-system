const express = require('express');
const { pool } = require('../config/db');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const router = express.Router();

// Get all cells (Staff, Admin, Visitor)
router.get('/', authenticateToken, async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM Cells');
        res.json(rows);
    } catch (err) {
        console.error('Cells fetch error:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Add a new cell (Admin or Staff)
router.post('/', authenticateToken, authorizeRole(['admin', 'staff']), async (req, res) => {
    const { id, block, capacity, occupied, status } = req.body;
    try {
        await pool.execute(
            'INSERT INTO Cells (id, block, capacity, occupied, status) VALUES (?, ?, ?, ?, ?)',
            [id, block, capacity, occupied || 0, status || 'available']
        );
        res.status(201).json({ message: 'Cell added successfully' });
    } catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(400).json({ message: 'Cell ID already exists' });
        }
        res.status(500).json({ message: err.message });
    }
});

// Update cell info (Admin or Staff)
router.put('/:id', authenticateToken, authorizeRole(['admin', 'staff']), async (req, res) => {
    const { block, capacity, occupied, status } = req.body;
    try {
        await pool.execute(
            'UPDATE Cells SET block = ?, capacity = ?, occupied = ?, status = ? WHERE id = ?',
            [block, capacity, occupied, status, req.params.id]
        );
        res.json({ message: 'Cell updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete a cell (Admin or Staff)
router.delete('/:id', authenticateToken, authorizeRole(['admin', 'staff']), async (req, res) => {
    try {
        await pool.execute('DELETE FROM Cells WHERE id = ?', [req.params.id]);
        res.json({ message: 'Cell deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;

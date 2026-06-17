const express = require('express');
const { pool } = require('../config/db');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const router = express.Router();

// Add inmate (Staff/Admin)
router.post('/', authenticateToken, authorizeRole(['staff', 'admin']), async (req, res) => {
    const { name, inmate_id, crime, sentence, cell_id, status } = req.body;
    try {
        const [check] = await pool.execute('SELECT * FROM Inmates WHERE inmate_id = ?', [inmate_id]);
        if (check.length > 0) return res.status(400).json({ message: 'Inmate already exists' });

        await pool.execute(
            'INSERT INTO Inmates (name, inmate_id, crime, sentence, cell_id, status) VALUES (?, ?, ?, ?, ?, ?)',
            [name, inmate_id, crime, sentence, cell_id, status || 'Active']
        );
        res.json({ message: 'Inmate registered successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Search/Get inmates (Staff/Visitor/Admin)
router.get('/search', authenticateToken, async (req, res) => {
    const { name, inmate_id, q } = req.query;
    try {
        let query = 'SELECT * FROM Inmates WHERE 1=1';
        const params = [];
        if (q) {
            query += ' AND name = ?';
            params.push(q);
        } else {
            if (name) { query += ' AND name = ?'; params.push(name); }
            if (inmate_id) { query += ' AND inmate_id = ?'; params.push(inmate_id); }
        }

        const [result] = await pool.execute(query, params);
        res.json(result);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update inmate fully (Staff/Admin)
router.put('/:id', authenticateToken, authorizeRole(['staff', 'admin']), async (req, res) => {
    const { name, inmate_id, crime, sentence, cell_id, status } = req.body;
    try {
        await pool.execute(
            'UPDATE Inmates SET name = ?, inmate_id = ?, crime = ?, sentence = ?, cell_id = ?, status = ? WHERE id = ?',
            [name, inmate_id, crime, sentence, cell_id, status || 'Active', req.params.id]
        );
        res.json({ message: 'Inmate updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Update inmate status only (Staff/Admin)
router.put('/:id/status', authenticateToken, authorizeRole(['staff', 'admin']), async (req, res) => {
    const { status } = req.body;
    try {
        await pool.execute('UPDATE Inmates SET status = ? WHERE id = ?', [status, req.params.id]);
        res.json({ message: 'Status updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Delete inmate (Staff/Admin)
router.delete('/:id', authenticateToken, authorizeRole(['staff', 'admin']), async (req, res) => {
    try {
        await pool.execute('DELETE FROM Inmates WHERE id = ?', [req.params.id]);
        res.json({ message: 'Inmate deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
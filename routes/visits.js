const express = require('express');
const { pool } = require('../config/db');
const { authenticateToken, authorizeRole } = require('../middleware/auth');
const router = express.Router();

// Request visit (Visitor)
router.post('/', authenticateToken, authorizeRole(['visitor']), async (req, res) => {
    const { 
        inmate_id, inmate_name, visitor_name, relation, 
        id_document, visit_date, time_slot 
    } = req.body;

    try {
        await pool.execute(
            'INSERT INTO Visits (inmate_id, inmate_name, visitor_id, visitor_name, relation, id_document, visit_date, time_slot) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [inmate_id, inmate_name, req.user.id, visitor_name, relation, id_document, visit_date, time_slot]
        );
        res.json({ message: 'Visit requested successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Get visits for visitor/staff/admin
router.get('/', authenticateToken, async (req, res) => {
    try {
        if (req.user.role === 'visitor') {
            const [visits] = await pool.execute('SELECT * FROM Visits WHERE visitor_id = ?', [req.user.id]);
            return res.json(visits);
        } else {
            const [visits] = await pool.execute('SELECT * FROM Visits');
            return res.json(visits);
        }
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

// Approve/Reject visit (Staff/Admin)
router.put('/:id', authenticateToken, authorizeRole(['staff', 'admin']), async (req, res) => {
    const { status } = req.body;
    try {
        await pool.execute(
            'UPDATE Visits SET status = ? WHERE id = ?',
            [status, req.params.id]
        );
        res.json({ message: 'Visit updated successfully' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
});

module.exports = router;
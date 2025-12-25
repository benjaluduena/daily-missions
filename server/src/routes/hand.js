const express = require('express');
const router = express.Router();
const dayService = require('../services/dayService');
const pool = require('../db/pool');

// POST /api/hand - Set hand status for today
router.post('/', async (req, res) => {
    try {
        const { status } = req.body;

        if (!status || !['open', 'closed'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status. Must be "open" or "closed"' });
        }

        const day = await dayService.updateHandStatus(status);
        res.json(day);
    } catch (error) {
        console.error('Error setting hand status:', error);
        res.status(500).json({ error: 'Failed to set hand status' });
    }
});

// POST /api/hand/:dayId - Set hand status for a specific day (for pending days)
router.post('/:dayId', async (req, res) => {
    try {
        const { dayId } = req.params;
        const { status } = req.body;

        if (!status || !['open', 'closed'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status. Must be "open" or "closed"' });
        }

        const result = await pool.query(
            'UPDATE day SET hand_status = $1 WHERE id = $2 RETURNING *',
            [status, dayId]
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error setting hand status for day:', error);
        res.status(500).json({ error: 'Failed to set hand status' });
    }
});

// GET /api/hand - Get hand status for today
router.get('/', async (req, res) => {
    try {
        const day = await dayService.getOrCreateToday();
        res.json({ status: day.hand_status });
    } catch (error) {
        console.error('Error getting hand status:', error);
        res.status(500).json({ error: 'Failed to get hand status' });
    }
});

// GET /api/hand/pending - Get pending days without hand_status
router.get('/pending', async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const result = await pool.query(
            `SELECT id, date, mood FROM day 
             WHERE hand_status IS NULL 
             AND date < $1 
             ORDER BY date DESC 
             LIMIT 5`,
            [today]
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error getting pending days:', error);
        res.status(500).json({ error: 'Failed to get pending days' });
    }
});

// GET /api/hand/history - Get all days with hand_status for heatmap
router.get('/history', async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT date, hand_status FROM day 
             WHERE hand_status IS NOT NULL 
             ORDER BY date DESC`
        );
        res.json(result.rows);
    } catch (error) {
        console.error('Error getting hand history:', error);
        res.status(500).json({ error: 'Failed to get hand history' });
    }
});

module.exports = router;

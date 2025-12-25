const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { v4: uuidv4 } = require('uuid');
const dayService = require('../services/dayService');

// GET /api/water/today - Get today's water logs
router.get('/today', async (req, res) => {
    try {
        const day = await dayService.getOrCreateToday();

        const result = await pool.query(
            `SELECT 
        COALESCE(SUM(amount_ml), 0) as total,
        json_agg(
          json_build_object(
            'id', id, 
            'amount_ml', amount_ml, 
            'created_at', created_at
          ) ORDER BY created_at DESC
        ) FILTER (WHERE id IS NOT NULL) as logs
       FROM water_log 
       WHERE day_id = $1`,
            [day.id]
        );

        res.json({
            total: parseInt(result.rows[0]?.total || 0),
            goal: 2000,
            logs: result.rows[0]?.logs || []
        });
    } catch (error) {
        console.error('Error getting water logs:', error);
        res.status(500).json({ error: 'Failed to get water logs' });
    }
});

// POST /api/water - Add water intake
router.post('/', async (req, res) => {
    try {
        const { amount_ml } = req.body;

        if (!amount_ml || amount_ml <= 0) {
            return res.status(400).json({ error: 'Invalid amount' });
        }

        const day = await dayService.getOrCreateToday();
        const id = uuidv4();

        const result = await pool.query(
            'INSERT INTO water_log (id, day_id, amount_ml) VALUES ($1, $2, $3) RETURNING *',
            [id, day.id, amount_ml]
        );

        // Get updated total
        const total = await pool.query(
            'SELECT COALESCE(SUM(amount_ml), 0) as total FROM water_log WHERE day_id = $1',
            [day.id]
        );

        res.json({
            log: result.rows[0],
            total: parseInt(total.rows[0].total)
        });
    } catch (error) {
        console.error('Error adding water:', error);
        res.status(500).json({ error: 'Failed to add water' });
    }
});

// DELETE /api/water/:id - Remove water log
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;

        await pool.query('DELETE FROM water_log WHERE id = $1', [id]);
        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting water log:', error);
        res.status(500).json({ error: 'Failed to delete water log' });
    }
});

module.exports = router;

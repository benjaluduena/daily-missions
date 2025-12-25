const express = require('express');
const router = express.Router();
const pool = require('../db/pool');

// GET /api/prayer/today - Get today's random prayer (deterministic by date)
router.get('/today', async (req, res) => {
    try {
        // Get total count of prayers
        const countResult = await pool.query('SELECT COUNT(*) as total FROM prayer');
        const totalPrayers = parseInt(countResult.rows[0].total);

        if (totalPrayers === 0) {
            return res.json({
                title: 'Oración del Día',
                content: 'Agrega oraciones en la base de datos para verlas aquí.',
                category: 'default'
            });
        }

        // Use today's date to generate a deterministic "random" index
        const today = new Date();
        const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / (1000 * 60 * 60 * 24));
        const prayerIndex = dayOfYear % totalPrayers;

        // Get the prayer at that offset
        const result = await pool.query(
            'SELECT * FROM prayer ORDER BY created_at LIMIT 1 OFFSET $1',
            [prayerIndex]
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error getting today prayer:', error);
        res.status(500).json({ error: 'Failed to get today prayer' });
    }
});

// GET /api/prayer - Get all prayers
router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM prayer ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (error) {
        console.error('Error getting prayers:', error);
        res.status(500).json({ error: 'Failed to get prayers' });
    }
});

// POST /api/prayer - Add a new prayer
router.post('/', async (req, res) => {
    try {
        const { title, content, category } = req.body;

        if (!title || !content) {
            return res.status(400).json({ error: 'Title and content are required' });
        }

        const result = await pool.query(
            'INSERT INTO prayer (title, content, category) VALUES ($1, $2, $3) RETURNING *',
            [title, content, category || 'general']
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error adding prayer:', error);
        res.status(500).json({ error: 'Failed to add prayer' });
    }
});

// DELETE /api/prayer/:id - Delete a prayer
router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        await pool.query('DELETE FROM prayer WHERE id = $1', [id]);
        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting prayer:', error);
        res.status(500).json({ error: 'Failed to delete prayer' });
    }
});

module.exports = router;

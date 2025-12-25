const express = require('express');
const router = express.Router();
const statsService = require('../services/statsService');

// GET /api/stats/gym-heatmap
router.get('/gym-heatmap', async (req, res) => {
    try {
        const data = await statsService.getGymHeatmap();
        res.json(data);
    } catch (error) {
        console.error('Error getting gym heatmap:', error);
        res.status(500).json({ error: 'Failed to get gym heatmap' });
    }
});

// GET /api/stats/sleep
router.get('/sleep', async (req, res) => {
    try {
        const data = await statsService.getSleepStats();
        res.json(data);
    } catch (error) {
        console.error('Error getting sleep stats:', error);
        res.status(500).json({ error: 'Failed to get sleep stats' });
    }
});

module.exports = router;

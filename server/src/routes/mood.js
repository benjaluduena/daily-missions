const express = require('express');
const router = express.Router();
const dayService = require('../services/dayService');

const VALID_MOODS = ['very_low', 'low', 'normal', 'high'];

// GET /api/mood - Get today's mood
router.get('/', async (req, res) => {
    try {
        const day = await dayService.getOrCreateToday();
        res.json({ mood: day.mood });
    } catch (error) {
        console.error('Error getting mood:', error);
        res.status(500).json({ error: 'Failed to get mood' });
    }
});

// POST /api/mood - Set today's mood
router.post('/', async (req, res) => {
    try {
        const { mood } = req.body;

        if (!VALID_MOODS.includes(mood)) {
            return res.status(400).json({
                error: 'Invalid mood. Must be one of: ' + VALID_MOODS.join(', ')
            });
        }

        const day = await dayService.updateMood(mood);
        res.json({ mood: day.mood });
    } catch (error) {
        console.error('Error setting mood:', error);
        res.status(500).json({ error: 'Failed to set mood' });
    }
});

module.exports = router;

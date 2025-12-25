const express = require('express');
const router = express.Router();
const dayService = require('../services/dayService');
const missionGenerator = require('../services/missionGenerator');

// GET /api/today - Get complete today state
router.get('/', async (req, res) => {
    try {
        // Get or create today's day record first
        const day = await dayService.getOrCreateToday();

        // Ensure missions exist for today (passing required params)
        await missionGenerator.ensureTodayMissions(day.id, day.mood);

        // Get full day state
        const state = await dayService.getTodayState();
        res.json(state);
    } catch (error) {
        console.error('Error getting today state:', error);
        res.status(500).json({ error: 'Failed to get today state' });
    }
});

// POST /api/today/gym - Update gym status
router.post('/gym', async (req, res) => {
    try {
        const { status } = req.body;
        const result = await dayService.updateGymStatus(status);
        res.json(result);
    } catch (error) {
        console.error('Error updating gym status:', error);
        res.status(500).json({ error: 'Failed to update gym status' });
    }
});

// POST /api/today/sleep - Update sleep times
router.post('/sleep', async (req, res) => {
    try {
        const { bedtime, waketime } = req.body;
        const result = await dayService.updateSleep(bedtime, waketime);
        res.json(result);
    } catch (error) {
        console.error('Error updating sleep times:', error);
        res.status(500).json({ error: 'Failed to update sleep times' });
    }
});

module.exports = router;

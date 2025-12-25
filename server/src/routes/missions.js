const express = require('express');
const router = express.Router();
const missionGenerator = require('../services/missionGenerator');

// GET /api/missions - Get today's missions
router.get('/', async (req, res) => {
    try {
        const missions = await missionGenerator.getTodayMissions();
        res.json(missions);
    } catch (error) {
        console.error('Error getting missions:', error);
        res.status(500).json({ error: 'Failed to get missions' });
    }
});

// POST /api/missions/:id/toggle - Toggle mission completed
router.post('/:id/toggle', async (req, res) => {
    try {
        const { id } = req.params;
        const mission = await missionGenerator.toggleMission(id);

        if (!mission) {
            return res.status(404).json({ error: 'Mission not found' });
        }

        res.json(mission);
    } catch (error) {
        console.error('Error toggling mission:', error);
        res.status(500).json({ error: 'Failed to toggle mission' });
    }
});

module.exports = router;

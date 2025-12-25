const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { v4: uuidv4 } = require('uuid');
const dayService = require('../services/dayService');
const missionConfig = require('../config/missions.json');

// GET /api/journal - Get today's journal entry
router.get('/', async (req, res) => {
    try {
        const day = await dayService.getOrCreateToday();

        const result = await pool.query(
            'SELECT * FROM journal WHERE day_id = $1',
            [day.id]
        );

        // If no journal entry, return a question for today
        if (result.rows.length === 0) {
            const questions = missionConfig.journalQuestions;
            const todayIndex = new Date().getDate() % questions.length;

            return res.json({
                question: questions[todayIndex],
                answer: null,
                id: null
            });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error getting journal:', error);
        res.status(500).json({ error: 'Failed to get journal' });
    }
});

// POST /api/journal - Save today's journal entry
router.post('/', async (req, res) => {
    try {
        const { answer } = req.body;

        if (!answer || answer.trim().length === 0) {
            return res.status(400).json({ error: 'Answer is required' });
        }

        const day = await dayService.getOrCreateToday();

        // Get today's question
        const questions = missionConfig.journalQuestions;
        const todayIndex = new Date().getDate() % questions.length;
        const question = questions[todayIndex];

        // Check if journal entry exists
        const existing = await pool.query(
            'SELECT id FROM journal WHERE day_id = $1',
            [day.id]
        );

        let result;
        if (existing.rows.length > 0) {
            // Update existing
            result = await pool.query(
                'UPDATE journal SET answer = $1 WHERE id = $2 RETURNING *',
                [answer.trim(), existing.rows[0].id]
            );
        } else {
            // Create new
            const id = uuidv4();
            result = await pool.query(
                'INSERT INTO journal (id, day_id, question, answer) VALUES ($1, $2, $3, $4) RETURNING *',
                [id, day.id, question, answer.trim()]
            );
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error saving journal:', error);
        res.status(500).json({ error: 'Failed to save journal' });
    }
});

module.exports = router;

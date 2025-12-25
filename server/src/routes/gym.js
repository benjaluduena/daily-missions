const express = require('express');
const router = express.Router();
const pool = require('../db/pool');
const { v4: uuidv4 } = require('uuid');
const dayService = require('../services/dayService');

// ============ ROUTINES ============

// GET /api/gym/routines - Get all routines
router.get('/routines', async (req, res) => {
    try {
        const routines = await pool.query(
            `SELECT r.*, 
        json_agg(
          json_build_object('id', e.id, 'name', e.name)
          ORDER BY e.id
        ) FILTER (WHERE e.id IS NOT NULL) as exercises
       FROM routine r
       LEFT JOIN exercise e ON e.routine_id = r.id
       WHERE r.active = true
       GROUP BY r.id
       ORDER BY r.created_at DESC`
        );

        res.json(routines.rows);
    } catch (error) {
        console.error('Error getting routines:', error);
        res.status(500).json({ error: 'Failed to get routines' });
    }
});

// POST /api/gym/routines - Create routine
router.post('/routines', async (req, res) => {
    try {
        const { name, exercises } = req.body;

        if (!name || !exercises || exercises.length === 0) {
            return res.status(400).json({ error: 'Name and exercises required' });
        }

        const routineId = uuidv4();

        // Create routine
        await pool.query(
            'INSERT INTO routine (id, name) VALUES ($1, $2)',
            [routineId, name]
        );

        // Create exercises
        for (const exercise of exercises) {
            const exerciseId = uuidv4();
            await pool.query(
                'INSERT INTO exercise (id, routine_id, name) VALUES ($1, $2, $3)',
                [exerciseId, routineId, exercise.name || exercise]
            );
        }

        // Return complete routine
        const result = await pool.query(
            `SELECT r.*, 
        json_agg(
          json_build_object('id', e.id, 'name', e.name)
        ) as exercises
       FROM routine r
       LEFT JOIN exercise e ON e.routine_id = r.id
       WHERE r.id = $1
       GROUP BY r.id`,
            [routineId]
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error creating routine:', error);
        res.status(500).json({ error: 'Failed to create routine' });
    }
});

// DELETE /api/gym/routines/:id - Soft delete routine
router.delete('/routines/:id', async (req, res) => {
    try {
        const { id } = req.params;

        await pool.query(
            'UPDATE routine SET active = false WHERE id = $1',
            [id]
        );

        res.json({ success: true });
    } catch (error) {
        console.error('Error deleting routine:', error);
        res.status(500).json({ error: 'Failed to delete routine' });
    }
});

// ============ WORKOUTS ============

// GET /api/gym/workouts/today - Get today's workout logs
router.get('/workouts/today', async (req, res) => {
    try {
        const day = await dayService.getOrCreateToday();

        const result = await pool.query(
            `SELECT wl.*, e.name as exercise_name, r.name as routine_name
       FROM workout_log wl
       JOIN exercise e ON wl.exercise_id = e.id
       JOIN routine r ON e.routine_id = r.id
       WHERE wl.day_id = $1
       ORDER BY wl.created_at DESC`,
            [day.id]
        );

        res.json(result.rows);
    } catch (error) {
        console.error('Error getting workouts:', error);
        res.status(500).json({ error: 'Failed to get workouts' });
    }
});

// POST /api/gym/workouts - Log workout
router.post('/workouts', async (req, res) => {
    try {
        const { exercise_id, sets, weight } = req.body;

        if (!exercise_id) {
            return res.status(400).json({ error: 'exercise_id required' });
        }

        const day = await dayService.getOrCreateToday();
        const id = uuidv4();

        const result = await pool.query(
            `INSERT INTO workout_log (id, day_id, exercise_id, sets, weight) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
            [id, day.id, exercise_id, sets || 0, weight || '']
        );

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error logging workout:', error);
        res.status(500).json({ error: 'Failed to log workout' });
    }
});

// PUT /api/gym/workouts/:id - Update workout log
router.put('/workouts/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { sets, weight, reps } = req.body;

        const result = await pool.query(
            `UPDATE workout_log 
       SET sets = COALESCE($1, sets), weight = COALESCE($2, weight), reps = COALESCE($3, reps)
       WHERE id = $4 RETURNING *`,
            [sets, weight, reps, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Workout log not found' });
        }

        res.json(result.rows[0]);
    } catch (error) {
        console.error('Error updating workout:', error);
        res.status(500).json({ error: 'Failed to update workout' });
    }
});

module.exports = router;

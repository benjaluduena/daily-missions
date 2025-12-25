const pool = require('../db/pool');
const { v4: uuidv4 } = require('uuid');
const { generateJournalQuestion } = require('./aiService');

const dayService = {
    /**
     * Get or create today's day record
     */
    async getOrCreateToday() {
        const today = new Date().toISOString().split('T')[0];

        // Check if day exists
        let res = await pool.query('SELECT * FROM day WHERE date = $1', [today]);

        if (res.rows.length === 0) {
            // Create new day
            const id = uuidv4();

            // Calculate streak
            const yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayStr = yesterday.toISOString().split('T')[0];

            const yesterdayRes = await pool.query('SELECT * FROM day WHERE date = $1', [yesterdayStr]);
            let streak = 0;

            if (yesterdayRes.rows.length > 0) {
                const yesterdayId = yesterdayRes.rows[0].id;
                const missionsRes = await pool.query('SELECT * FROM mission WHERE day_id = $1', [yesterdayId]);
                const allCompleted = missionsRes.rows.length > 0 && missionsRes.rows.every(m => m.completed);

                if (allCompleted) {
                    streak = yesterdayRes.rows[0].streak + 1;
                }
            }

            res = await pool.query(
                'INSERT INTO day (id, date, streak) VALUES ($1, $2, $3) RETURNING *',
                [id, today, streak]
            );

            // Generate Journal Question for today
            try {
                const question = await generateJournalQuestion();
                const journalId = uuidv4();
                await pool.query(
                    'INSERT INTO journal (id, day_id, question) VALUES ($1, $2, $3)',
                    [journalId, id, question]
                );
            } catch (err) {
                console.error("Error creating initial journal entry:", err);
            }
        }

        return res.rows[0];
    },

    /**
     * Get today's complete state including missions, water, journal
     */
    async getTodayState() {
        const day = await this.getOrCreateToday();

        // Get missions
        const missions = await pool.query(
            'SELECT * FROM mission WHERE day_id = $1 ORDER BY type',
            [day.id]
        );

        // Get water logs and total
        const water = await pool.query(
            `SELECT COALESCE(SUM(amount_ml), 0) as total,
              json_agg(json_build_object('id', id, 'amount_ml', amount_ml, 'created_at', created_at) ORDER BY created_at DESC) as logs
       FROM water_log WHERE day_id = $1`,
            [day.id]
        );

        // Get journal
        const journal = await pool.query(
            'SELECT * FROM journal WHERE day_id = $1',
            [day.id]
        );

        // Get active workouts for today
        const workouts = await pool.query(
            `SELECT wl.*, e.name as exercise_name, r.name as routine_name
       FROM workout_log wl
       JOIN exercise e ON wl.exercise_id = e.id
       JOIN routine r ON e.routine_id = r.id
       WHERE wl.day_id = $1`,
            [day.id]
        );

        return {
            day: {
                id: day.id,
                date: day.date,
                mood: day.mood,
                hand_status: day.hand_status,
                streak: day.streak,
                gym_status: day.gym_status,
                sleep_bedtime: day.sleep_bedtime,
                sleep_waketime: day.sleep_waketime
            },
            missions: missions.rows,
            water: {
                total: parseInt(water.rows[0]?.total || 0),
                goal: 2000, // Default 2L goal
                logs: water.rows[0]?.logs || []
            },
            journal: journal.rows[0] || null,
            workouts: workouts.rows
        };
    },

    /**
     * Update day's mood
     */
    async updateMood(mood) {
        const day = await this.getOrCreateToday();

        const result = await pool.query(
            'UPDATE day SET mood = $1 WHERE id = $2 RETURNING *',
            [mood, day.id]
        );

        return result.rows[0];
    },

    /**
     * Update day's hand status
     */
    async updateHandStatus(status) {
        const day = await this.getOrCreateToday();

        const result = await pool.query(
            'UPDATE day SET hand_status = $1 WHERE id = $2 RETURNING *',
            [status, day.id]
        );

        return result.rows[0];
    },

    /**
     * Update day's gym status
     */
    async updateGymStatus(status) {
        const day = await this.getOrCreateToday();

        const result = await pool.query(
            'UPDATE day SET gym_status = $1 WHERE id = $2 RETURNING *',
            [status, day.id]
        );

        return result.rows[0];
    },

    /**
     * Update day's sleep times
     */
    async updateSleep(bedtime, waketime) {
        const day = await this.getOrCreateToday();

        const result = await pool.query(
            'UPDATE day SET sleep_bedtime = $1, sleep_waketime = $2 WHERE id = $3 RETURNING *',
            [bedtime, waketime, day.id]
        );

        return result.rows[0];
    }
};

module.exports = dayService;

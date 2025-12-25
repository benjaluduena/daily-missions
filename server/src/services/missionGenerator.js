const { v4: uuidv4 } = require('uuid');
const pool = require('../db/pool');
const { generateDailyMissions } = require('./aiService');

const missionGenerator = {
    /**
     * Generate daily missions using AI
     */
    async generateMissions(dayId, mood) {
        // Call AI to generate missions
        const missionsData = await generateDailyMissions({ mood });

        // Save to database
        const client = await pool.connect();
        try {
            await client.query('BEGIN');

            const createdMissions = [];

            for (const mission of missionsData) {
                const id = uuidv4();
                const query = `
          INSERT INTO mission (id, day_id, type, title, description, difficulty, completed)
          VALUES ($1, $2, $3, $4, $5, $6, false)
          RETURNING *
        `;
                const values = [
                    id,
                    dayId,
                    mission.type || 'productivity',
                    mission.title,
                    mission.description,
                    mission.difficulty || 'easy'
                ];

                const res = await client.query(query, values);
                createdMissions.push(res.rows[0]);
            }

            await client.query('COMMIT');
            return createdMissions;
        } catch (e) {
            await client.query('ROLLBACK');
            console.error("Error saving missions:", e);
            // Fallback if DB fails? For now just throw
            throw e;
        } finally {
            client.release();
        }
    },

    /**
     * Ensure today has missions, generating if needed
     */
    async ensureTodayMissions(dayId, mood) {
        const res = await pool.query('SELECT * FROM mission WHERE day_id = $1', [dayId]);
        if (res.rows.length > 0) {
            return res.rows;
        }
        return this.generateMissions(dayId, mood);
    },

    /**
     * Toggle mission completion
     */
    async toggleMission(id) {
        const res = await pool.query(
            'UPDATE mission SET completed = NOT completed, completed_at = CASE WHEN completed = FALSE THEN NOW() ELSE NULL END WHERE id = $1 RETURNING *',
            [id]
        );
        return res.rows[0];
    },

    /**
     * Get today's missions
     */
    async getTodayMissions(dayId) {
        const res = await pool.query('SELECT * FROM mission WHERE day_id = $1 ORDER BY completed ASC', [dayId]);
        return res.rows;
    }
};

module.exports = missionGenerator;

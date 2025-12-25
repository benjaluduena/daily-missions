const pool = require('../db/pool');

const statsService = {
    /**
     * Get gym attendance history for heatmap
     * Returns array of { date, count } where count is 1 if attended, 0 if not
     * or just { date, attended: true }
     */
    async getGymHeatmap() {
        const res = await pool.query(
            `SELECT date, gym_status 
             FROM day 
             WHERE gym_status = TRUE 
             ORDER BY date ASC`
        );

        // Format for heatmap (usually expects date and value/count)
        return res.rows.map(row => ({
            date: row.date.toISOString().split('T')[0],
            count: 1
        }));
    },

    /**
     * Get sleep stats for the last 7 days
     */
    async getSleepStats() {
        const res = await pool.query(
            `SELECT date, sleep_bedtime, sleep_waketime 
             FROM day 
             WHERE date >= CURRENT_DATE - INTERVAL '7 days'
             ORDER BY date ASC`
        );

        const days = res.rows.map(row => {
            let duration = 0;
            if (row.sleep_bedtime && row.sleep_waketime) {
                const start = new Date(row.sleep_bedtime);
                const end = new Date(row.sleep_waketime);
                // Handle case where waketime is next day (usual case)
                // If waketime < bedtime, assume next day
                // Actually, timestamps should be absolute, so simple diff works
                duration = (end - start) / (1000 * 60 * 60); // hours
            }

            return {
                date: row.date.toISOString().split('T')[0],
                bedtime: row.sleep_bedtime,
                waketime: row.sleep_waketime,
                duration: parseFloat(duration.toFixed(2))
            };
        });

        // Calculate average duration
        const validDurations = days.filter(d => d.duration > 0).map(d => d.duration);
        const averageDuration = validDurations.length > 0
            ? validDurations.reduce((a, b) => a + b, 0) / validDurations.length
            : 0;

        return {
            history: days,
            averageDuration: parseFloat(averageDuration.toFixed(2))
        };
    }
};

module.exports = statsService;

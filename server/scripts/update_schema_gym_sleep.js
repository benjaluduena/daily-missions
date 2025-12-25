const pool = require('../src/db/pool');

async function updateSchema() {
    try {
        console.log('Starting schema update...');

        // Add gym_status
        await pool.query(`
      ALTER TABLE day 
      ADD COLUMN IF NOT EXISTS gym_status BOOLEAN DEFAULT FALSE;
    `);
        console.log('Added gym_status column.');

        // Add sleep_bedtime
        await pool.query(`
      ALTER TABLE day 
      ADD COLUMN IF NOT EXISTS sleep_bedtime TIMESTAMP;
    `);
        console.log('Added sleep_bedtime column.');

        // Add sleep_waketime
        await pool.query(`
      ALTER TABLE day 
      ADD COLUMN IF NOT EXISTS sleep_waketime TIMESTAMP;
    `);
        console.log('Added sleep_waketime column.');

        console.log('Schema update completed successfully.');
    } catch (error) {
        console.error('Error updating schema:', error);
    } finally {
        await pool.end();
    }
}

updateSchema();

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const pool = require('./db/pool');

// Import routes
const dayRoutes = require('./routes/day');
const missionRoutes = require('./routes/missions');
const waterRoutes = require('./routes/water');
const gymRoutes = require('./routes/gym');
const moodRoutes = require('./routes/mood');
const journalRoutes = require('./routes/journal');
const handRoutes = require('./routes/hand');
const prayerRoutes = require('./routes/prayer');
const statsRoutes = require('./routes/stats');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Routes
app.use('/api/today', dayRoutes);
app.use('/api/missions', missionRoutes);
app.use('/api/water', waterRoutes);
app.use('/api/gym', gymRoutes);
app.use('/api/mood', moodRoutes);
app.use('/api/journal', journalRoutes);
app.use('/api/hand', handRoutes);
app.use('/api/prayer', prayerRoutes);
app.use('/api/stats', statsRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, () => {
    console.log(`Daily Missions server running on port ${PORT}`);
});

module.exports = app;

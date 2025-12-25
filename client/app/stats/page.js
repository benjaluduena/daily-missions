'use client';

import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import HandHeatmap from '../components/HandHeatmap';

import GymHeatmap from '../components/GymHeatmap';
import SleepCharts from '../components/SleepCharts';
import * as api from '../lib/api';

export default function StatsPage() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    const [handHistory, setHandHistory] = useState([]);
    const [gymHistory, setGymHistory] = useState([]);
    const [sleepStats, setSleepStats] = useState(null);

    useEffect(() => {
        loadStats();

        loadHandHistory();
        loadNewStats();
    }, []);

    const loadStats = async () => {
        try {
            const todayData = await api.getToday();

            const completedMissions = todayData.missions?.filter(m => m.completed).length || 0;
            const totalMissions = todayData.missions?.length || 0;

            setStats({
                streak: todayData.day?.streak || 0,
                completedToday: completedMissions,
                totalMissionsToday: totalMissions,
                waterToday: todayData.water?.total || 0,
                waterGoal: todayData.water?.goal || 2000,
                mood: todayData.day?.mood || null,
                hasJournal: !!todayData.journal?.answer,
                handStatus: todayData.day?.hand_status
            });
        } catch (err) {
            console.error('Error loading stats:', err);
        } finally {
            setLoading(false);
        }
    };

    const loadHandHistory = async () => {
        try {
            const history = await api.getHandHistory();
            setHandHistory(history || []);
        } catch (err) {
            console.error('Error loading hand history:', err);
        }
    };

    const loadNewStats = async () => {
        try {
            const gymData = await api.getGymHeatmap();
            setGymHistory(gymData || []);

            const sleepData = await api.getSleepStats();
            setSleepStats(sleepData);
        } catch (err) {
            console.error('Error loading new stats:', err);
        }
    };

    const moodLabels = {
        very_low: '😔 Baja',
        low: '😐 Media',
        normal: '🙂 Alta',
        high: '😊 Tope'
    };

    if (loading) {
        return (
            <div className="loading">
                <div className="loading__spinner"></div>
            </div>
        );
    }

    const waterPercentage = Math.round((stats?.waterToday / stats?.waterGoal) * 100);
    const missionPercentage = stats?.totalMissionsToday > 0
        ? Math.round((stats?.completedToday / stats?.totalMissionsToday) * 100)
        : 0;

    return (
        <>
            <div className="container">
                <header className="header">
                    <div className="header__title">
                        <h1>Tu Progreso</h1>
                    </div>
                </header>

                <div className="bento-grid">
                    {/* Streak Card */}
                    <div className="bento-item card-orange flex-center flex-col">
                        <div style={{ fontSize: '48px', marginBottom: '8px' }}>🔥</div>
                        <div className="stat-value">{stats?.streak || 0}</div>
                        <div className="stat-label">Racha</div>
                    </div>

                    {/* Mood Card */}
                    <div className="bento-item card-blue flex-center flex-col">
                        <div style={{ fontSize: '48px', marginBottom: '8px' }}>
                            {stats?.mood ? stats.mood === 'high' ? '😊' : stats.mood === 'normal' ? '🙂' : stats.mood === 'low' ? '😐' : '😔' : '😶'}
                        </div>
                        <div className="stat-label">Energía</div>
                    </div>

                    {/* Heatmap (Full Width) */}
                    <div className="bento-item bento-item--full" style={{ background: 'white' }}>
                        <HandHeatmap history={handHistory} />
                    </div>

                    {/* Missions Completion */}
                    <div className="bento-item bento-item--full card-mint">
                        <div className="flex justify-between items-end mb-md">
                            <div>
                                <div className="stat-label">Misiones Hoy</div>
                                <div className="stat-value" style={{ fontSize: '40px' }}>{missionPercentage}%</div>
                            </div>
                            <div className="text-right">
                                <div className="text-lg font-bold">{stats?.completedToday} / {stats?.totalMissionsToday}</div>
                                <div className="text-sm text-muted">Completadas</div>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div style={{ width: '100%', height: '10px', background: 'rgba(0,0,0,0.05)', borderRadius: '5px', overflow: 'hidden' }}>
                            <div style={{
                                width: `${missionPercentage}%`,
                                height: '100%',
                                background: 'var(--accent-teal)',
                                borderRadius: '5px',
                                transition: 'width 0.5s ease'
                            }} />
                        </div>
                    </div>

                    {/* Water Stats */}
                    <div className="bento-item card-blue">
                        <div className="stat-label mb-sm">💧 Agua</div>
                        <div className="stat-value">{waterPercentage}%</div>
                        <div className="text-sm text-muted">{stats?.waterToday}ml</div>
                    </div>

                    {/* Control Stats */}
                    <div className="bento-item card-purple">
                        <div className="stat-label mb-sm">✋ Control</div>
                        <div style={{ fontSize: '32px' }}>{stats?.handStatus === 'open' ? '✋' : stats?.handStatus === 'closed' ? '✊' : '—'}</div>
                        <div className="text-sm text-muted">
                            {stats?.handStatus === 'open' ? 'Bien' : stats?.handStatus === 'closed' ? 'Caída' : 'Pendiente'}
                        </div>
                    </div>
                </div>

                {/* Gym Heatmap */}
                <div className="bento-item bento-item--full" style={{ background: 'white', marginTop: '20px' }}>
                    <GymHeatmap history={gymHistory} />
                </div>

                {/* Sleep Charts */}
                <div style={{ marginTop: '20px', width: '100%' }}>
                    <SleepCharts
                        history={sleepStats?.history}
                        averageDuration={sleepStats?.averageDuration}
                    />
                </div>
            </div>
            <Navbar />
        </>
    );
}

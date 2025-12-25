'use client';

import { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import MissionCard from './components/MissionCard';
import WaterTracker from './components/WaterTracker';
import DailyPrayer from './components/DailyPrayer';
import MoodSelector from './components/MoodSelector';
import JournalEntry from './components/JournalEntry';

import HandTracker from './components/HandTracker';
import GymTracker from './components/GymTracker';
import SleepTracker from './components/SleepTracker';
import { useToast } from './components/Toast';
import * as api from './lib/api';

export default function Home() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState(null);
  const [userName, setUserName] = useState('Benja');
  const [waterGoal, setWaterGoal] = useState(2000);
  const [pendingDays, setPendingDays] = useState([]);
  const { showToast } = useToast();

  const loadData = async () => {
    try {
      setLoading(true);
      const todayData = await api.getToday();
      setData(todayData);
    } catch (err) {
      console.error(err);
      showToast('Error al cargar datos', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    loadSettings();
    loadPendingDays();
  }, []);

  const loadPendingDays = async () => {
    try {
      const pending = await api.getPendingDays();
      setPendingDays(pending || []);
    } catch (err) {
      console.error('Error loading pending days:', err);
    }
  };

  // Reload settings when page regains focus (e.g., after navigating back from profile)
  useEffect(() => {
    const handleFocus = () => loadSettings();
    window.addEventListener('focus', handleFocus);
    // Also listen for visibility change for better SPA navigation support
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') loadSettings();
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  const loadSettings = () => {
    const settings = localStorage.getItem('dailyMissionsSettings');
    if (settings) {
      const parsed = JSON.parse(settings);
      setUserName(parsed.name || 'Benja');
      setWaterGoal(parsed.waterGoal || 2000);
    } else {
      setUserName('Benja');
      setWaterGoal(2000);
    }
  };

  const handleToggleMission = async (missionId) => {
    await api.toggleMission(missionId);
    loadData();
    showToast('Misión actualizada', 'success');
  };

  const handleAddWater = async (amount) => {
    await api.addWater(amount);
    loadData();
    showToast(`+${amount}ml de agua 💧`, 'success');
  };

  const handleSubtractWater = async (amount) => {
    // For subtract, we need to delete the last water log
    // For simplicity, we'll just add a negative message and reload
    // In a real implementation, you'd track individual logs
    try {
      const waterLogs = data?.water?.logs;
      if (waterLogs && waterLogs.length > 0) {
        await api.deleteWaterLog(waterLogs[0].id);
        loadData();
        showToast(`-${amount}ml de agua`, 'info');
      }
    } catch (err) {
      showToast('Error al restar agua', 'error');
    }
  };

  const handleSetMood = async (mood) => {
    await api.setMood(mood);
    loadData();
    showToast('Energía actualizada ✨', 'success');
  };

  const handleSaveJournal = async (answer) => {
    await api.saveJournal(answer);
    loadData();
    showToast('Reflexión guardada 📝', 'success');
  };

  const handleSetHandStatus = async (status) => {
    await api.setHandStatus(status);
    loadData();
    showToast(status === 'open' ? '¡Bien hecho! 💪' : 'Mañana será mejor 🌅', 'success');
  };

  const handleSetPendingStatus = async (dayId, status) => {
    await api.setHandStatusForDay(dayId, status);
    loadPendingDays();
    showToast('Día completado', 'success');
  };

  if (loading) return <div className="loading"><div className="loading__spinner"></div></div>;

  const completedCount = data?.missions?.filter(m => m.completed).length || 0;
  const totalCount = data?.missions?.length || 0;

  // Format date in Spanish
  const dateOptions = { weekday: 'long', day: 'numeric', month: 'long' };
  const dateStr = new Date().toLocaleDateString('es-ES', dateOptions);
  const formattedDate = dateStr.charAt(0).toUpperCase() + dateStr.slice(1);

  return (
    <>
      <div className="container">
        {/* Header */}
        <header className="header">
          <div className="header__title">
            <div className="header__subtitle">{formattedDate}</div>
            <h1>¡Hola, {userName}!</h1>
          </div>
          <div className="header__actions">
            <button className="pulse-dot">🔔</button>
          </div>
        </header>

        {/* Bento Grid */}
        <div className="bento-grid">
          {/* Left Col: Daily Prayer (Tall) */}
          <div className="bento-item bento-item--tall card-mint">
            <DailyPrayer />
          </div>

          {/* Right Col Top: Water */}
          <div className="bento-item card-blue">
            <WaterTracker
              total={data?.water?.total || 0}
              goal={waterGoal}
              onAddWater={handleAddWater}
              onSubtractWater={handleSubtractWater}
            />
          </div>

          {/* Right Col Bottom: Mood (now with time lock) */}
          <div className="bento-item card-orange">
            <MoodSelector
              currentMood={data?.day?.mood}
              onSetMood={handleSetMood}
            />
          </div>

          {/* Right Col Bottom: Gym Check */}
          <div className="bento-item card-orange">
            <GymTracker initialStatus={data?.day?.gym_status} />
          </div>

          {/* Sleep Tracker - Full Width */}
          <div className="bento-item bento-item--full card-purple">
            <SleepTracker
              initialBedtime={data?.day?.sleep_bedtime}
              initialWaketime={data?.day?.sleep_waketime}
            />
          </div>

          {/* Hand Tracker - full width below overview */}
          <div className="bento-item bento-item--full card-purple">
            <HandTracker
              currentStatus={data?.day?.hand_status}
              onSetStatus={handleSetHandStatus}
              pendingDays={pendingDays}
              onSetPendingStatus={handleSetPendingStatus}
            />
          </div>

          {/* Full Width: Missions */}
          <div className="bento-item bento-item--full card-green" style={{ minHeight: '200px' }}>
            <div className="flex justify-between items-center mb-sm">
              <div className="stat-label">Misiones de Hoy</div>
              <div className="text-xs text-muted">{completedCount}/{totalCount} Completadas</div>
            </div>

            <div className="mission-list">
              {data?.missions?.map((mission) => (
                <MissionCard
                  key={mission.id}
                  mission={mission}
                  onToggle={handleToggleMission}
                />
              ))}
            </div>
          </div>

          {/* Full Width: Journal */}
          <JournalEntry
            question={data?.journal?.question}
            answer={data?.journal?.answer}
            onSave={handleSaveJournal}
          />
        </div>
      </div>

      <Navbar />
    </>
  );
}


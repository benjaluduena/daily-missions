'use client';

import { useState } from 'react';
import { updateSleep } from '../lib/api';
import { useToast } from './Toast';

export default function SleepTracker({ initialBedtime, initialWaketime }) {
    const { showToast } = useToast();

    const formatTime = (isoString) => {
        if (!isoString) return '';
        const date = new Date(isoString);
        return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    };

    const [bedtime, setBedtime] = useState(formatTime(initialBedtime));
    const [waketime, setWaketime] = useState(formatTime(initialWaketime));
    const [loading, setLoading] = useState(false);
    const [saved, setSaved] = useState(false);

    // Calculate sleep duration
    const calculateDuration = () => {
        if (!bedtime || !waketime) return null;
        const [bedH, bedM] = bedtime.split(':').map(Number);
        const [wakeH, wakeM] = waketime.split(':').map(Number);

        let bedMinutes = bedH * 60 + bedM;
        let wakeMinutes = wakeH * 60 + wakeM;

        if (wakeMinutes < bedMinutes) {
            wakeMinutes += 24 * 60;
        }

        const diffMinutes = wakeMinutes - bedMinutes;
        const hours = Math.floor(diffMinutes / 60);
        const minutes = diffMinutes % 60;

        return { hours, minutes, total: diffMinutes };
    };

    const duration = calculateDuration();

    const handleSave = async () => {
        if (!bedtime || !waketime) return;

        setLoading(true);
        try {
            const now = new Date();
            const [bedH, bedM] = bedtime.split(':').map(Number);
            const [wakeH, wakeM] = waketime.split(':').map(Number);

            const wakeDate = new Date(now);
            wakeDate.setHours(wakeH, wakeM, 0, 0);

            const bedDate = new Date(now);
            bedDate.setHours(bedH, bedM, 0, 0);

            if (bedDate > wakeDate) {
                bedDate.setDate(bedDate.getDate() - 1);
            }

            await updateSleep(bedDate.toISOString(), wakeDate.toISOString());

            setSaved(true);
            showToast('Sueño registrado 😴', 'success');
            setTimeout(() => setSaved(false), 2000);
        } catch (error) {
            console.error('Failed to save sleep times', error);
            showToast('Error al guardar', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="sleep-tracker">
            <div className="sleep-tracker__header">
                <div className="sleep-tracker__title">
                    <span className="sleep-tracker__icon">😴</span>
                    <span className="stat-label">Sueño</span>
                </div>
                {saved && <span className="sleep-tracker__saved">✓</span>}
            </div>

            <div className="sleep-tracker__content">
                <div className="sleep-tracker__inputs">
                    <div className="sleep-tracker__field">
                        <label className="sleep-tracker__label">🌙 DORMÍ</label>
                        <input
                            type="time"
                            value={bedtime}
                            onChange={(e) => setBedtime(e.target.value)}
                            className="sleep-tracker__input"
                        />
                    </div>
                    <div className="sleep-tracker__field">
                        <label className="sleep-tracker__label">☀️ DESPERTÉ</label>
                        <input
                            type="time"
                            value={waketime}
                            onChange={(e) => setWaketime(e.target.value)}
                            className="sleep-tracker__input"
                        />
                    </div>
                </div>

                {duration && (
                    <div className="sleep-tracker__duration">
                        <span className="sleep-tracker__duration-value">{duration.hours}h {duration.minutes}m</span>
                        <span className="sleep-tracker__quality">
                            {duration.hours >= 7 ? '✨ Buen descanso' : duration.hours >= 5 ? '😐 Regular' : '😴 Poco'}
                        </span>
                    </div>
                )}

                <button
                    onClick={handleSave}
                    disabled={loading || !bedtime || !waketime}
                    className="sleep-tracker__button"
                >
                    {loading ? '...' : '💤 Registrar'}
                </button>
            </div>
        </div>
    );
}

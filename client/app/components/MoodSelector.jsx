'use client';

import { useState, useEffect } from 'react';

export default function MoodSelector({ currentMood, onSetMood }) {
    const [isLocked, setIsLocked] = useState(true);
    const [timeLeft, setTimeLeft] = useState('');

    const moods = [
        { value: 'very_low', emoji: '😴', label: 'Baja' },
        { value: 'low', emoji: '😐', label: 'Media' },
        { value: 'normal', emoji: '🙂', label: 'Alta' },
        { value: 'high', emoji: '🤩', label: 'Tope' },
    ];

    useEffect(() => {
        // Check time lock (20:00 / 8 PM) - same as Journal
        const checkLock = () => {
            const now = new Date();
            const unlockTime = new Date();

            // Get unlock hour from localStorage or default to 20
            const settings = localStorage.getItem('dailyMissionsSettings');
            const unlockHour = settings ? JSON.parse(settings).journalUnlockHour || 20 : 20;
            unlockTime.setHours(unlockHour, 0, 0, 0);

            if (now >= unlockTime) {
                setIsLocked(false);
            } else {
                setIsLocked(true);
                const diff = unlockTime - now;
                const hours = Math.floor(diff / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                setTimeLeft(`${hours}h ${minutes}m`);
            }
        };

        checkLock();
        const interval = setInterval(checkLock, 60000); // Check every minute
        return () => clearInterval(interval);
    }, []);

    if (isLocked) {
        return (
            <div className="flex flex-col h-full justify-center items-center">
                <div className="stat-label mb-sm">Nivel de Energía</div>
                <div className="mood-locked">
                    <div className="lock-icon">🔒</div>
                    <div className="lock-timer">{timeLeft}</div>
                    <div className="text-xs text-muted mt-sm">Reflexión nocturna</div>
                </div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-full justify-center">
            <div className="stat-label mb-sm">Nivel de Energía</div>
            <div className="mood-slider-container">
                <div className="mood-track"></div>
                {moods.map((m) => (
                    <div
                        key={m.value}
                        className={`mood-emoji ${currentMood === m.value ? 'active' : ''}`}
                        onClick={() => onSetMood(m.value)}
                        title={m.label}
                    >
                        {m.emoji}
                    </div>
                ))}
            </div>
            <div className="text-center mt-sm text-sm font-bold text-accent">
                {currentMood ? moods.find(m => m.value === currentMood)?.label : '¿Cómo estás?'}
            </div>
        </div>
    );
}

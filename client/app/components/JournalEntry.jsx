'use client';

import { useState, useEffect } from 'react';

export default function JournalEntry({ question, answer: initialAnswer, onSave }) {
    const [answer, setAnswer] = useState(initialAnswer || '');
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(!!initialAnswer);
    const [isLocked, setIsLocked] = useState(true);
    const [timeLeft, setTimeLeft] = useState('');

    useEffect(() => {
        setAnswer(initialAnswer || '');
        setSaved(!!initialAnswer);
    }, [initialAnswer]);

    useEffect(() => {
        // Check time lock (20:00 / 8 PM)
        const checkLock = () => {
            const now = new Date();
            const unlockTime = new Date();
            unlockTime.setHours(20, 0, 0, 0);

            if (now >= unlockTime) {
                setIsLocked(false);
            } else {
                setIsLocked(true);
                const diff = unlockTime - now;
                const hours = Math.floor(diff / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                setTimeLeft(`Se desbloquea en ${hours}h ${minutes}m`);
            }
        };

        checkLock();
        const interval = setInterval(checkLock, 60000); // Check every minute
        return () => clearInterval(interval);
    }, []);

    const handleSave = async () => {
        if (!answer.trim()) return;

        setSaving(true);
        try {
            await onSave(answer);
            setSaved(true);
        } finally {
            setSaving(false);
        }
    };

    if (isLocked) {
        return (
            <div className="bento-item bento-item--full journal-locked">
                <div className="journal-lock-overlay">
                    <div className="lock-icon">🔒</div>
                    <div className="lock-timer">{timeLeft}</div>
                    <div className="text-sm font-bold mt-sm" style={{ color: 'var(--text-accent)' }}>Reflexión Nocturna</div>
                    <p className="text-xs text-muted mt-sm text-center" style={{ maxWidth: '200px', lineHeight: 1.5 }}>
                        El diario se desbloquea en la noche para que puedas reflexionar sobre tu día
                    </p>
                </div>
                {/* Blurred fake content for visual effect */}
                <div className="journal-blur-content" style={{ padding: '20px', width: '100%' }}>
                    <h3>¿Qué aprendiste hoy?</h3>
                    <p>Hoy fue un día interesante porque...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="bento-item bento-item--full" style={{ background: 'white' }}>
            <div className="stat-label mb-sm">Reflexión Diaria</div>
            <p className="text-sm text-muted italic mb-md">
                "{question || '¿Qué fue lo mejor de tu día hoy?'}"
            </p>

            <textarea
                className="form-input"
                placeholder="Escribe aquí tu reflexión..."
                value={answer}
                onChange={(e) => {
                    setAnswer(e.target.value);
                    setSaved(false);
                }}
                style={{
                    width: '100%',
                    minHeight: '100px',
                    padding: '12px',
                    borderRadius: '16px',
                    border: '1px solid #eee',
                    background: '#F5F7FA',
                    fontSize: '14px',
                    resize: 'none'
                }}
            />

            <div className="flex justify-end mt-sm">
                <button
                    className="btn"
                    onClick={handleSave}
                    disabled={saving || !answer.trim() || saved}
                    style={{
                        background: saved ? 'var(--accent-green)' : 'var(--text-primary)',
                        color: 'white',
                        padding: '8px 16px',
                        borderRadius: '12px',
                        border: 'none',
                        fontSize: '14px',
                        fontWeight: '600',
                        opacity: (!answer.trim() && !saved) ? 0.5 : 1
                    }}
                >
                    {saving ? 'Guardando...' : saved ? '✓ Guardado' : 'Guardar'}
                </button>
            </div>
        </div>
    );
}

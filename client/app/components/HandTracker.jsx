'use client';

import { useState, useEffect } from 'react';

export default function HandTracker({ currentStatus, onSetStatus, pendingDays, onSetPendingStatus }) {
    const [showPendingModal, setShowPendingModal] = useState(false);

    const options = [
        { value: 'open', emoji: '✋', label: 'Bien', color: 'var(--accent-primary)' },
        { value: 'closed', emoji: '✊', label: 'Caída', color: 'var(--accent-orange)' },
    ];

    // Check if there are pending days when component mounts
    useEffect(() => {
        if (pendingDays && pendingDays.length > 0) {
            setShowPendingModal(true);
        }
    }, [pendingDays]);

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        const options = { weekday: 'long', day: 'numeric', month: 'short' };
        return date.toLocaleDateString('es-ES', options);
    };

    return (
        <>
            <div className="hand-tracker">
                <div className="stat-label mb-sm">Control Diario</div>

                {/* Show badge if there are pending days */}
                {pendingDays && pendingDays.length > 0 && (
                    <button
                        className="pending-badge"
                        onClick={() => setShowPendingModal(true)}
                    >
                        ⚠️ {pendingDays.length} día{pendingDays.length > 1 ? 's' : ''} sin completar
                    </button>
                )}

                <div className="hand-options">
                    {options.map((opt) => (
                        <button
                            key={opt.value}
                            className={`hand-option ${currentStatus === opt.value ? 'active' : ''}`}
                            onClick={() => onSetStatus(opt.value)}
                            style={{ '--option-color': opt.color }}
                        >
                            <span className="hand-emoji">{opt.emoji}</span>
                            <span className="hand-label">{opt.label}</span>
                        </button>
                    ))}
                </div>

                {currentStatus && (
                    <div className="text-center mt-sm text-sm font-bold" style={{ color: options.find(o => o.value === currentStatus)?.color }}>
                        {currentStatus === 'open' ? '¡Buen día! 💪' : 'Mañana será mejor 🌅'}
                    </div>
                )}
            </div>

            {/* Pending Days Modal */}
            {showPendingModal && pendingDays && pendingDays.length > 0 && (
                <div className="modal-overlay" onClick={() => setShowPendingModal(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h3 className="modal-title">📝 Días sin completar</h3>
                        <p className="modal-subtitle">¿Cómo te fue estos días?</p>

                        <div className="pending-list">
                            {pendingDays.map((day) => (
                                <div key={day.id} className="pending-day">
                                    <span className="pending-date">{formatDate(day.date)}</span>
                                    <div className="pending-options">
                                        <button
                                            className="pending-btn pending-btn--open"
                                            onClick={() => {
                                                onSetPendingStatus(day.id, 'open');
                                            }}
                                        >
                                            ✋ Bien
                                        </button>
                                        <button
                                            className="pending-btn pending-btn--closed"
                                            onClick={() => {
                                                onSetPendingStatus(day.id, 'closed');
                                            }}
                                        >
                                            ✊ Caída
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <button
                            className="modal-close"
                            onClick={() => setShowPendingModal(false)}
                        >
                            Cerrar
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}

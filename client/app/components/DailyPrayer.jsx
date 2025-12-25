'use client';

import { useState, useEffect } from 'react';
import * as api from '../lib/api';

export default function DailyPrayer() {
    const [prayer, setPrayer] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadTodayPrayer();
    }, []);

    const loadTodayPrayer = async () => {
        try {
            const data = await api.getTodayPrayer();
            setPrayer(data);
        } catch (err) {
            console.error('Error loading prayer:', err);
            // Fallback if API fails
            setPrayer({
                title: 'Oración del Día',
                content: 'Señor, guía mis pasos hoy y llena mi corazón de paz.'
            });
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="prayer-widget">
                <div className="prayer-header">
                    <span className="prayer-icon">🙏</span>
                    <div className="stat-label">Oración del Día</div>
                </div>
                <p className="prayer-text">Cargando...</p>
            </div>
        );
    }

    return (
        <div className="prayer-widget">
            <div className="prayer-header">
                <span className="prayer-icon">🙏</span>
                <div className="stat-label">Oración del Día</div>
            </div>

            <h3 className="prayer-title">{prayer?.title}</h3>
            <p className="prayer-text">{prayer?.content}</p>

            <div className="prayer-footer">
                <span className="text-xs text-muted italic">Para tu reflexión nocturna</span>
            </div>
        </div>
    );
}

'use client';

import { useState } from 'react';
import { updateGymStatus } from '../lib/api';
import { useToast } from './Toast';

export default function GymTracker({ initialStatus }) {
    const [status, setStatus] = useState(initialStatus || false);
    const [loading, setLoading] = useState(false);
    const { showToast } = useToast();

    const toggleGym = async () => {
        const newStatus = !status;
        setStatus(newStatus);
        setLoading(true);
        try {
            await updateGymStatus(newStatus);
            showToast(newStatus ? '¡Bien hecho! 💪' : 'Descanso registrado', 'success');
        } catch (error) {
            console.error('Failed to update gym status', error);
            setStatus(!newStatus);
            showToast('Error al guardar', 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="gym-tracker">
            <div className="gym-tracker__header">
                <span className="gym-tracker__icon">🏋️</span>
                <span className="stat-label">Gym Check</span>
            </div>

            <button
                onClick={toggleGym}
                disabled={loading}
                className={`gym-tracker__button ${status ? 'gym-tracker__button--active' : ''}`}
            >
                <span className="gym-tracker__emoji">{status ? '💪' : '😴'}</span>
            </button>

            <p className="gym-tracker__status">
                {status ? '¡Entrenamiento completado!' : '¿Fuiste hoy?'}
            </p>
        </div>
    );
}

'use client';

import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import { useToast } from '../components/Toast';
import * as api from '../lib/api';

export default function GymPage() {
    const [routines, setRoutines] = useState([]);
    const [workouts, setWorkouts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showNewRoutine, setShowNewRoutine] = useState(false);
    const { showToast } = useToast();
    const [newRoutineName, setNewRoutineName] = useState('');
    const [newExercises, setNewExercises] = useState(['']);

    const loadData = async () => {
        try {
            setLoading(true);
            const [routineData, workoutData] = await Promise.all([
                api.getRoutines(),
                api.getTodayWorkouts()
            ]);
            setRoutines(routineData || []);
            setWorkouts(workoutData || []);
        } catch (err) {
            console.error('Error loading gym data:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleCreateRoutine = async () => {
        if (!newRoutineName.trim()) return;

        const exercises = newExercises
            .filter(e => e.trim())
            .map(name => ({ name }));

        if (exercises.length === 0) return;

        try {
            await api.createRoutine(newRoutineName, exercises);
            setNewRoutineName('');
            setNewExercises(['']);
            setShowNewRoutine(false);
            loadData();
            showToast('Rutina creada 💪', 'success');
        } catch (err) {
            console.error('Error creating routine:', err);
        }
    };

    const handleLogWorkout = async (exerciseId) => {
        try {
            await api.logWorkout(exerciseId, 0, '');
            loadData();
            showToast('Ejercicio registrado ✓', 'success');
        } catch (err) {
            console.error('Error logging workout:', err);
            showToast('Error al registrar', 'error');
        }
    };

    const handleUpdateWorkout = async (workoutId, sets, weight, reps = null) => {
        try {
            await api.updateWorkout(workoutId, sets, weight, reps);
            showToast('Guardado', 'success');
        } catch (err) {
            console.error('Error updating workout:', err);
            showToast('Error al guardar', 'error');
        }
    };

    const handleDeleteRoutine = async (routineId) => {
        if (!confirm('¿Eliminar esta rutina?')) return;

        try {
            await api.deleteRoutine(routineId);
            loadData();
            showToast('Rutina eliminada', 'info');
        } catch (err) {
            console.error('Error deleting routine:', err);
            showToast('Error al eliminar', 'error');
        }
    };

    const addExerciseField = () => {
        setNewExercises([...newExercises, '']);
    };

    const updateExerciseField = (index, value) => {
        const updated = [...newExercises];
        updated[index] = value;
        setNewExercises(updated);
    };

    const getWorkoutLog = (exerciseId) => {
        return workouts.find(w => w.exercise_id === exerciseId);
    };

    if (loading) {
        return (
            <div className="app-wrapper flex-center">
                <div className="loading__spinner"></div>
            </div>
        );
    }

    return (
        <>
            <div className="container">
                <header className="header">
                    <div className="header__title">
                        <h1>Gimnasio y Rutinas</h1>
                    </div>
                    <div className="header__actions">
                        <button onClick={() => setShowNewRoutine(true)} style={{ background: 'var(--accent-teal)', color: 'white' }}>
                            +
                        </button>
                    </div>
                </header>

                {/* New Routine Modal/Card Overlay */}
                {showNewRoutine && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.5)', zIndex: 200,
                        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px'
                    }}>
                        <div className="bento-item" style={{ width: '100%', maxWidth: '400px', background: 'white' }}>
                            <div className="flex justify-between items-center mb-md">
                                <h3>Nueva Rutina</h3>
                                <button onClick={() => setShowNewRoutine(false)} style={{ border: 'none', background: 'none', fontSize: '24px' }}>×</button>
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label className="stat-label">Nombre de la Rutina</label>
                                <input
                                    type="text"
                                    placeholder="ej. Día de Pierna"
                                    value={newRoutineName}
                                    onChange={(e) => setNewRoutineName(e.target.value)}
                                    style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #eee', marginTop: '8px', fontSize: '16px' }}
                                />
                            </div>

                            <div style={{ marginBottom: '16px' }}>
                                <label className="stat-label">Ejercicios</label>
                                {newExercises.map((exercise, index) => (
                                    <input
                                        key={index}
                                        type="text"
                                        placeholder={`Ejercicio ${index + 1}`}
                                        value={exercise}
                                        onChange={(e) => updateExerciseField(index, e.target.value)}
                                        style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #eee', marginTop: '8px', fontSize: '14px' }}
                                    />
                                ))}
                                <button
                                    onClick={addExerciseField}
                                    style={{ marginTop: '8px', color: 'var(--accent-teal)', background: 'none', border: 'none', fontWeight: '600', fontSize: '14px' }}
                                >
                                    + Agregar Ejercicio
                                </button>
                            </div>

                            <button
                                onClick={handleCreateRoutine}
                                style={{ width: '100%', padding: '16px', background: 'var(--text-primary)', color: 'white', borderRadius: '16px', border: 'none', fontWeight: 'bold', fontSize: '16px' }}
                            >
                                Crear Rutina
                            </button>
                        </div>
                    </div>
                )}

                <div className="bento-grid" style={{ gridTemplateColumns: '1fr' }}>
                    {routines.length === 0 ? (
                        <div className="bento-item card-mint" style={{ textAlign: 'center', padding: '40px 20px' }}>
                            <div style={{ fontSize: '40px', marginBottom: '16px' }}>💪</div>
                            <h3>Sin rutinas aún</h3>
                            <p className="text-muted text-sm">Crea tu primera rutina para empezar.</p>
                        </div>
                    ) : (
                        routines.map((routine, i) => {
                            // Cycle through card colors
                            const cardClass = ['card-mint', 'card-blue', 'card-green', 'card-orange'][i % 4];

                            return (
                                <div key={routine.id} className={`bento-item ${cardClass}`}>
                                    <div className="flex justify-between items-center mb-md">
                                        <h3 style={{ fontSize: '20px' }}>{routine.name}</h3>
                                        <button
                                            onClick={() => handleDeleteRoutine(routine.id)}
                                            style={{ border: 'none', background: 'rgba(255,255,255,0.5)', width: '32px', height: '32px', borderRadius: '50%', cursor: 'pointer' }}
                                        >
                                            🗑️
                                        </button>
                                    </div>

                                    <div className="exercise-list">
                                        {routine.exercises?.map((exercise) => {
                                            const log = getWorkoutLog(exercise.id);

                                            return (
                                                <div key={exercise.id} style={{
                                                    background: 'rgba(255,255,255,0.6)',
                                                    padding: '12px',
                                                    borderRadius: '16px',
                                                    marginBottom: '8px',
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    alignItems: 'center'
                                                }}>
                                                    <div style={{ fontWeight: '600', fontSize: '14px', flex: 1 }}>{exercise.name}</div>

                                                    <div style={{ display: 'flex', gap: '8px' }}>
                                                        {log ? (
                                                            <div className="flex items-center gap-2">
                                                                <input
                                                                    type="number"
                                                                    placeholder="Sets"
                                                                    defaultValue={log.sets || ''}
                                                                    onBlur={(e) => handleUpdateWorkout(log.id, parseInt(e.target.value) || 0, log.weight)}
                                                                    className="form-input"
                                                                    style={{ width: '45px', padding: '6px', borderRadius: '10px', border: '1px solid var(--card-bg-mint)', textAlign: 'center', fontSize: '13px', background: 'white' }}
                                                                />
                                                                <span className="text-xs text-muted">x</span>
                                                                <input
                                                                    type="number"
                                                                    placeholder="Reps"
                                                                    defaultValue={log.reps || ''}
                                                                    onBlur={(e) => handleUpdateWorkout(log.id, log.sets, log.weight, parseInt(e.target.value) || 0)}
                                                                    className="form-input"
                                                                    style={{ width: '45px', padding: '6px', borderRadius: '10px', border: '1px solid var(--card-bg-mint)', textAlign: 'center', fontSize: '13px', background: 'white' }}
                                                                />
                                                                <span className="text-xs text-muted">@</span>
                                                                <input
                                                                    type="text"
                                                                    placeholder="kg"
                                                                    defaultValue={log.weight || ''}
                                                                    onBlur={(e) => handleUpdateWorkout(log.id, log.sets, e.target.value, log.reps)}
                                                                    className="form-input"
                                                                    style={{ width: '50px', padding: '6px', borderRadius: '10px', border: '1px solid var(--card-bg-mint)', textAlign: 'center', fontSize: '13px', background: 'white' }}
                                                                />
                                                                <div style={{ color: 'var(--accent-primary)', marginLeft: '2px' }}>✓</div>
                                                            </div>
                                                        ) : (
                                                            <button
                                                                onClick={() => handleLogWorkout(exercise.id)}
                                                                style={{
                                                                    width: '36px',
                                                                    height: '36px',
                                                                    borderRadius: '50%',
                                                                    background: 'var(--accent-primary)',
                                                                    color: 'white',
                                                                    border: 'none',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'center',
                                                                    fontSize: '20px',
                                                                    boxShadow: '0 4px 10px rgba(79, 209, 197, 0.3)',
                                                                    cursor: 'pointer'
                                                                }}
                                                            >
                                                                +
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            <Navbar />
        </>
    );
}

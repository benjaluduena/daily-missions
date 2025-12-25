'use client';

import { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';

export default function ProfilePage() {
    const [settings, setSettings] = useState({
        name: 'Benja',
        waterGoal: 2000,
        journalUnlockHour: 20,
    });
    const [saved, setSaved] = useState(false);

    useEffect(() => {
        // Load settings from localStorage
        const savedSettings = localStorage.getItem('dailyMissionsSettings');
        if (savedSettings) {
            setSettings(JSON.parse(savedSettings));
        }
    }, []);

    const handleSave = () => {
        localStorage.setItem('dailyMissionsSettings', JSON.stringify(settings));
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const handleChange = (field, value) => {
        setSettings(prev => ({ ...prev, [field]: value }));
        setSaved(false);
    };

    return (
        <>
            <div className="container">
                <header className="header">
                    <div className="header__title">
                        <h1>Tu Perfil</h1>
                    </div>
                </header>

                <div className="bento-grid" style={{ gridTemplateColumns: '1fr' }}>
                    {/* Profile Card */}
                    <div className="bento-item card-mint">
                        <div className="flex items-center gap-4 mb-lg">
                            <div style={{
                                width: '80px',
                                height: '80px',
                                borderRadius: '50%',
                                background: 'linear-gradient(135deg, var(--accent-teal), var(--accent-blue))',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '36px',
                                color: 'white',
                                fontWeight: 'bold'
                            }}>
                                {settings.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                                <h2 style={{ fontSize: '24px', marginBottom: '4px' }}>{settings.name}</h2>
                                <p className="text-muted text-sm">Usuario de Daily Missions</p>
                            </div>
                        </div>
                    </div>

                    {/* Settings Card */}
                    <div className="bento-item" style={{ background: 'white' }}>
                        <h3 className="stat-label mb-md">⚙️ Configuración</h3>

                        {/* Name */}
                        <div className="setting-group">
                            <label className="setting-label">Tu Nombre</label>
                            <input
                                type="text"
                                value={settings.name}
                                onChange={(e) => handleChange('name', e.target.value)}
                                className="setting-input"
                                placeholder="Tu nombre"
                            />
                        </div>

                        {/* Water Goal */}
                        <div className="setting-group">
                            <label className="setting-label">Meta de Agua Diaria (ml)</label>
                            <div className="flex gap-2">
                                {[1500, 2000, 2500, 3000].map(goal => (
                                    <button
                                        key={goal}
                                        onClick={() => handleChange('waterGoal', goal)}
                                        className={`setting-chip ${settings.waterGoal === goal ? 'active' : ''}`}
                                    >
                                        {goal / 1000}L
                                    </button>
                                ))}
                            </div>
                            <input
                                type="range"
                                min="1000"
                                max="4000"
                                step="250"
                                value={settings.waterGoal}
                                onChange={(e) => handleChange('waterGoal', parseInt(e.target.value))}
                                className="setting-slider"
                            />
                            <div className="text-center text-sm text-muted">{settings.waterGoal}ml</div>
                        </div>

                        {/* Journal Unlock Hour */}
                        <div className="setting-group">
                            <label className="setting-label">Hora de Desbloqueo del Diario</label>
                            <p className="text-sm text-muted mb-sm">La reflexión nocturna se desbloquea a esta hora</p>
                            <select
                                value={settings.journalUnlockHour}
                                onChange={(e) => handleChange('journalUnlockHour', parseInt(e.target.value))}
                                className="setting-input"
                            >
                                {[18, 19, 20, 21, 22].map(hour => (
                                    <option key={hour} value={hour}>{hour}:00</option>
                                ))}
                            </select>
                        </div>

                        {/* Save Button */}
                        <button
                            onClick={handleSave}
                            className="btn-primary"
                            style={{ width: '100%', marginTop: '20px' }}
                        >
                            {saved ? '✓ Guardado' : 'Guardar Cambios'}
                        </button>
                    </div>
                </div>
            </div>

            <Navbar />
        </>
    );
}

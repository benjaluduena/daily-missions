'use client';

export default function HabitOverview({ completed, total, streak }) {
    // Mock data for the chart
    const weekDays = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
    const chartData = [80, 40, 15, 40, 60, 40, 80];

    return (
        <div style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div>
                <div className="stat-label">Resumen Semanal</div>
                <div className="stat-value" style={{ marginTop: '8px', fontSize: '42px' }}>
                    {Math.round((completed / Math.max(total, 1)) * 100)}%
                </div>
                <div className="text-muted text-sm" style={{ marginTop: '4px' }}>
                    {completed}/{total} misiones
                </div>
            </div>

            {/* Curved Area Chart Mockup */}
            <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: '80px', gap: '4px' }}>
                {chartData.map((value, i) => (
                    <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1 }}>
                        <div
                            style={{
                                width: '100%',
                                height: `${value}%`,
                                background: 'linear-gradient(180deg, var(--accent-teal) 0%, rgba(38, 166, 154, 0.2) 100%)',
                                borderRadius: '4px 4px 0 0',
                                opacity: 0.8
                            }}
                        />
                        <span style={{ fontSize: '10px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                            {weekDays[i]}
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

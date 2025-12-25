'use client';

export default function SleepCharts({ history, averageDuration }) {
    if (!history || history.length === 0) {
        return (
            <div className="sleep-charts__empty">
                <span style={{ fontSize: '32px', marginBottom: '12px' }}>😴</span>
                <p>No hay datos de sueño recientes</p>
                <p className="text-sm text-muted">Registra tu sueño en la página principal</p>
            </div>
        );
    }

    const formatDate = (dateStr) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' });
    };

    const maxDuration = Math.max(...history.map(d => d.duration || 0), 10);
    const avgFormatted = averageDuration ? Number(averageDuration).toFixed(1) : '0';

    // Quality indicator
    const getQualityEmoji = (hours) => {
        if (hours >= 8) return '🌟';
        if (hours >= 7) return '😊';
        if (hours >= 6) return '😐';
        return '😴';
    };

    return (
        <div className="sleep-charts">
            {/* Average Card */}
            <div className="sleep-charts__average">
                <div className="sleep-charts__average-info">
                    <span className="stat-label">Promedio (7 días)</span>
                    <div className="sleep-charts__average-value">
                        <span className="sleep-charts__hours">{avgFormatted}</span>
                        <span className="sleep-charts__unit">horas</span>
                    </div>
                </div>
                <div className="sleep-charts__average-emoji">
                    {getQualityEmoji(Number(avgFormatted))}
                </div>
            </div>

            {/* Duration Chart */}
            <div className="sleep-charts__chart">
                <h3 className="stat-label" style={{ marginBottom: '16px' }}>Horas de Sueño</h3>
                <div className="sleep-charts__bars">
                    {history.map((d, i) => {
                        const heightPct = ((d.duration || 0) / maxDuration) * 100;
                        const isGood = d.duration >= 7;

                        return (
                            <div key={i} className="sleep-charts__bar-container">
                                <div className="sleep-charts__bar-wrapper">
                                    <div
                                        className={`sleep-charts__bar ${isGood ? 'sleep-charts__bar--good' : ''}`}
                                        style={{ height: `${heightPct}%` }}
                                    >
                                        <span className="sleep-charts__bar-value">{d.duration}h</span>
                                    </div>
                                </div>
                                <span className="sleep-charts__bar-label">{formatDate(d.date)}</span>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}

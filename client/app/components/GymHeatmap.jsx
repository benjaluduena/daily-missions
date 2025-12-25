'use client';

export default function GymHeatmap({ history }) {
    const year = new Date().getFullYear();

    // Generate array of all days in the year
    const generateYearDays = () => {
        const days = [];
        const startDate = new Date(year, 0, 1);
        const endDate = new Date(year, 11, 31);

        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
            days.push(new Date(d).toISOString().split('T')[0]);
        }
        return days;
    };

    // Create a map of dates
    const statusMap = {};
    if (history) {
        history.forEach(day => {
            const dateStr = typeof day.date === 'string' ? day.date.split('T')[0] : new Date(day.date).toISOString().split('T')[0];
            statusMap[dateStr] = true;
        });
    }

    const yearDays = generateYearDays();

    // Group by weeks
    const weeks = [];
    let currentWeek = [];

    yearDays.forEach((date, index) => {
        const dayOfWeek = new Date(date).getDay();

        if (index === 0 && dayOfWeek !== 0) {
            for (let i = 0; i < dayOfWeek; i++) {
                currentWeek.push(null);
            }
        }

        currentWeek.push(date);

        if (currentWeek.length === 7) {
            weeks.push(currentWeek);
            currentWeek = [];
        }
    });

    if (currentWeek.length > 0) {
        weeks.push(currentWeek);
    }

    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    const getMonthLabels = () => {
        const labels = [];
        let lastMonth = -1;

        weeks.forEach((week, weekIndex) => {
            const validDate = week.find(d => d !== null);
            if (validDate) {
                const month = new Date(validDate).getMonth();
                if (month !== lastMonth) {
                    labels.push({ month: months[month], position: weekIndex });
                    lastMonth = month;
                }
            }
        });

        return labels;
    };

    const monthLabels = getMonthLabels();
    const attendedCount = history?.length || 0;

    return (
        <div className="heatmap-container">
            <div className="heatmap-header">
                <div className="heatmap-title">
                    <span style={{ fontSize: '20px', marginRight: '8px' }}>🏋️</span>
                    <h3 className="stat-label">Constancia en Gym</h3>
                </div>
                <div className="heatmap-stats">
                    <span className="heatmap-stat">
                        <span className="heatmap-stat-value" style={{ color: 'var(--accent-orange)' }}>{attendedCount}</span>
                        <span className="heatmap-stat-label">días</span>
                    </span>
                </div>
            </div>

            {/* Month labels */}
            <div className="heatmap-months">
                {monthLabels.map(({ month, position }) => (
                    <span
                        key={`${month}-${position}`}
                        className="heatmap-month"
                        style={{ left: `${position * 14}px` }}
                    >
                        {month}
                    </span>
                ))}
            </div>

            {/* Heatmap grid */}
            <div className="heatmap-grid">
                {weeks.map((week, weekIndex) => (
                    <div key={weekIndex} className="heatmap-week">
                        {week.map((date, dayIndex) => {
                            if (date === null) {
                                return <div key={dayIndex} className="heatmap-day heatmap-day--empty" />;
                            }

                            const attended = statusMap[date];
                            const isToday = date === new Date().toISOString().split('T')[0];
                            const isFuture = new Date(date) > new Date();

                            let className = 'heatmap-day';
                            if (isFuture) {
                                className += ' heatmap-day--future';
                            } else if (attended) {
                                className += ' heatmap-day--gym';
                            } else {
                                className += ' heatmap-day--none';
                            }

                            if (isToday) {
                                className += ' heatmap-day--today';
                            }

                            return (
                                <div
                                    key={dayIndex}
                                    className={className}
                                    title={`${date}: ${attended ? '💪 Entrenado' : 'Descanso'}`}
                                />
                            );
                        })}
                    </div>
                ))}
            </div>

            {/* Legend */}
            <div className="heatmap-legend">
                <span className="heatmap-legend-item">
                    <span className="heatmap-legend-box heatmap-day--none"></span>
                    Descanso
                </span>
                <span className="heatmap-legend-item">
                    <span className="heatmap-legend-box heatmap-day--gym"></span>
                    Entrenado
                </span>
            </div>
        </div>
    );
}

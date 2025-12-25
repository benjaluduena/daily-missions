'use client';

import { useState, useEffect } from 'react';

export default function HandHeatmap({ history }) {
    const [year, setYear] = useState(new Date().getFullYear());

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

    // Create a map of dates to hand_status
    const statusMap = {};
    if (history) {
        history.forEach(day => {
            const dateStr = new Date(day.date).toISOString().split('T')[0];
            statusMap[dateStr] = day.hand_status;
        });
    }

    const yearDays = generateYearDays();

    // Group by weeks (7 days each)
    const weeks = [];
    let currentWeek = [];

    yearDays.forEach((date, index) => {
        const dayOfWeek = new Date(date).getDay();

        // Fill empty spots for first week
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

    // Get month labels with positions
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

    // Count stats
    const closedCount = history?.filter(d => d.hand_status === 'closed').length || 0;
    const openCount = history?.filter(d => d.hand_status === 'open').length || 0;
    const totalDays = closedCount + openCount;
    const successRate = totalDays > 0 ? Math.round((openCount / totalDays) * 100) : 0;

    return (
        <div className="heatmap-container">
            <div className="heatmap-header">
                <h3 className="stat-label">Historial de Control</h3>
                <div className="heatmap-stats">
                    <span className="heatmap-stat">
                        <span className="heatmap-stat-value text-accent">{successRate}%</span>
                        <span className="heatmap-stat-label">éxito</span>
                    </span>
                    <span className="heatmap-stat">
                        <span className="heatmap-stat-value">{closedCount}</span>
                        <span className="heatmap-stat-label">caídas</span>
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

                            const status = statusMap[date];
                            const isToday = date === new Date().toISOString().split('T')[0];
                            const isFuture = new Date(date) > new Date();

                            let className = 'heatmap-day';
                            if (isFuture) {
                                className += ' heatmap-day--future';
                            } else if (status === 'closed') {
                                className += ' heatmap-day--closed';
                            } else if (status === 'open') {
                                className += ' heatmap-day--open';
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
                                    title={`${date}: ${status === 'closed' ? 'Caída' : status === 'open' ? 'Bien' : 'Sin registro'}`}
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
                    Sin registro
                </span>
                <span className="heatmap-legend-item">
                    <span className="heatmap-legend-box heatmap-day--open"></span>
                    Bien
                </span>
                <span className="heatmap-legend-item">
                    <span className="heatmap-legend-box heatmap-day--closed"></span>
                    Caída
                </span>
            </div>
        </div>
    );
}

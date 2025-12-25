'use client';

export default function WaterTracker({ total, goal, onAddWater, onSubtractWater }) {
    const percentage = Math.min(Math.round((total / goal) * 100), 100);

    return (
        <div className="flex flex-col items-center justify-center h-full">
            <div className="stat-label mb-sm">Hidratación</div>

            <div
                className="water-blob"
                onClick={() => onAddWater(250)}
                title="Toca para añadir 250ml"
            >
                <div
                    className="water-blob-fill"
                    style={{
                        position: 'absolute',
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: `${percentage}%`,
                        background: 'linear-gradient(180deg, #63B3ED 0%, #4299E1 100%)',
                        transition: 'height 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)',
                        zIndex: 1
                    }}
                />
                <div className="water-blob-content">
                    {percentage}%
                </div>
            </div>

            <div className="text-center mt-sm">
                <div style={{ fontSize: '14px', fontWeight: '600', color: 'var(--text-secondary)' }}>
                    {total} / {goal} ml
                </div>
            </div>

            {/* Quick action buttons */}
            <div className="water-buttons">
                {onSubtractWater && total >= 250 && (
                    <button
                        className="water-btn water-btn--subtract"
                        onClick={(e) => { e.stopPropagation(); onSubtractWater(250); }}
                        title="Restar 250ml"
                    >
                        -250
                    </button>
                )}
                <button
                    className="water-btn water-btn--add"
                    onClick={(e) => { e.stopPropagation(); onAddWater(250); }}
                    title="Añadir 250ml"
                >
                    +250
                </button>
                <button
                    className="water-btn water-btn--add water-btn--large"
                    onClick={(e) => { e.stopPropagation(); onAddWater(500); }}
                    title="Añadir 500ml"
                >
                    +500
                </button>
            </div>
        </div>
    );
}

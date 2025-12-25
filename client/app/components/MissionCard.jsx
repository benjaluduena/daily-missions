'use client';

export default function MissionCard({ mission, onToggle }) {
    const isBreathe = mission.type === 'emotional' && mission.title.toLowerCase().includes('respir');

    return (
        <div
            className={`mission-item ${mission.completed ? 'completed' : ''}`}
            onClick={() => onToggle(mission.id)}
        >
            <div className="mission-check">
                {mission.completed && '✓'}
            </div>

            <div className="mission-content">
                <div className="mission-title">{mission.title}</div>
                <div className="mission-desc">{mission.description}</div>
            </div>

            {isBreathe && !mission.completed && (
                <div style={{
                    fontSize: '10px',
                    background: 'var(--accent-secondary)',
                    color: 'white',
                    padding: '4px 8px',
                    borderRadius: '12px',
                    marginLeft: '8px',
                    fontWeight: '600'
                }}>
                    Start
                </div>
            )}
        </div>
    );
}

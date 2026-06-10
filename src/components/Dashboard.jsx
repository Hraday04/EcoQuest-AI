import React from 'react';
import { useApp } from '../context/AppContext';
import { 
  Flame, ShieldAlert, Award, Calendar, 
  TrendingDown, CheckCircle2, RefreshCw, HelpCircle,
  Car, Zap, Apple, Trash2
} from 'lucide-react';

const ALL_BADGES = [
  { id: 'onboarded', name: 'Pioneer', desc: 'Completed onboarding questionnaire', icon: '🌿' },
  { id: 'eco_novice', name: 'Eco Novice', desc: 'Reached 150 points', icon: '🌱' },
  { id: 'carbon_slayer', name: 'Carbon Slayer', desc: 'Reached 500 points', icon: '⚔️' },
  { id: 'streak_warrior', name: 'Streak Warrior', desc: 'Active streak of 3 days', icon: '🔥' },
  { id: 'eco_champion', name: 'Eco Champion', desc: 'Active streak of 7 days', icon: '👑' }
];

export default function Dashboard() {
  const { profile, missions, setActiveView, refreshWeeklyMissions } = useApp();
  const { carbonScore, points, streak, badges } = profile;
  const { total, breakdown } = carbonScore;

  // Level computation
  const userLevel = Math.floor(points / 200) + 1;
  const pointsToNextLevel = 200 - (points % 200);
  const levelProgressPercent = ((points % 200) / 200) * 100;

  // Active missions calculations
  const totalMissions = missions.length;
  const completedMissions = missions.filter(m => m.completed).length;
  const missionsProgress = totalMissions > 0 ? (completedMissions / totalMissions) * 100 : 0;

  // Donut chart math
  const categories = [
    { key: 'transport', label: 'Transport', value: breakdown.transport, color: 'hsl(142, 72%, 45%)', icon: <Car size={16} /> },
    { key: 'energy', label: 'Energy', value: breakdown.energy, color: 'hsl(190, 80%, 45%)', icon: <Zap size={16} /> },
    { key: 'diet', label: 'Diet', value: breakdown.diet, color: 'hsl(38, 92%, 50%)', icon: <Apple size={16} /> },
    { key: 'waste', label: 'Waste', value: breakdown.waste, color: 'hsl(350, 70%, 50%)', icon: <Trash2 size={16} /> }
  ];

  const totalValue = categories.reduce((sum, c) => sum + c.value, 0);

  // SVG math
  const radius = 55;
  const circumference = 2 * Math.PI * radius; // ~345.57
  let currentOffset = 0;

  const chartSegments = categories.map(cat => {
    const share = cat.value / (totalValue || 1);
    const dashArray = `${(share * circumference).toFixed(2)} ${circumference.toFixed(2)}`;
    const dashOffset = currentOffset.toFixed(2);
    currentOffset -= share * circumference;
    return {
      ...cat,
      share: (share * 100).toFixed(0),
      dashArray,
      dashOffset
    };
  });

  return (
    <div className="dashboard-grid">
      {/* 1. Footprint Overview */}
      <div className="glass-card col-8" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--heading)', fontWeight: '700', color: '#fff' }}>Carbon Footprint Summary</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>A detailed look at your annual greenhouse gas emissions.</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '3rem', marginTop: '0.5rem' }}>
          <div>
            <span className="footprint-number">{total}</span>
            <div className="footprint-unit">Tons of CO2 / Year</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary-light)', marginTop: '0.5rem', fontSize: '0.85rem', fontWeight: '500' }}>
              <TrendingDown size={16} /> {Math.max(0, 100 - Math.round((total / 16.0) * 100))}% lower than US Avg
            </div>
          </div>

          <div style={{ flex: 1, minWidth: '220px' }}>
            <div className="footprint-compare-bar">
              <div className="bar-label">
                <span>Your Footprint</span>
                <span style={{ fontWeight: '700' }}>{total} tons</span>
              </div>
              <div className="bar-track">
                <div className="bar-fill user" style={{ width: `${Math.min(100, (total / 24) * 100)}%` }}></div>
              </div>

              <div className="bar-label" style={{ marginTop: '0.75rem' }}>
                <span>US National Average</span>
                <span style={{ fontWeight: '700' }}>16.0 tons</span>
              </div>
              <div className="bar-track">
                <div className="bar-fill average" style={{ width: `${(16.0 / 24) * 100}%` }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Gamified Stats Sidebar */}
      <div className="glass-card col-4" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--heading)', fontWeight: '700', color: '#fff' }}>Level Progression</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Earn points by completing weekly missions.</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="avatar" style={{ width: '64px', height: '64px', fontSize: '1.5rem' }}>
            {userLevel}
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: '700', color: '#fff', fontSize: '1.1rem' }}>Level {userLevel} Adventurer</div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.15rem' }}>
              {pointsToNextLevel} pts to Level {userLevel + 1}
            </div>
            <div className="progress-track" style={{ height: '4px', margin: '0.5rem 0 0' }}>
              <div className="progress-bar" style={{ width: `${levelProgressPercent}%` }}></div>
            </div>
          </div>
        </div>

        {streak > 0 ? (
          <div className="streak-container">
            <span className="flame-icon">🔥</span>
            <div style={{ textAlign: 'left' }}>
              <span className="streak-text-number">{streak} Day Streak!</span>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                Complete a mission tomorrow to keep it burning.
              </div>
            </div>
          </div>
        ) : (
          <div className="streak-container" style={{ background: 'rgba(255,255,255,0.01)', borderColor: 'rgba(255,255,255,0.05)' }}>
            <span className="flame-icon" style={{ filter: 'grayscale(1)', opacity: 0.5 }}>🔥</span>
            <div style={{ textAlign: 'left' }}>
              <span className="streak-text-number" style={{ color: 'var(--text-muted)' }}>No Active Streak</span>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>
                Complete a mission to start a streak!
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Breakdown Donut Chart */}
      <div className="glass-card col-8" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--heading)', fontWeight: '700', color: '#fff' }}>Impact Breakdown</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Categorized breakdown of your personal greenhouse gas sources.</p>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-around', alignItems: 'center', gap: '2rem' }}>
          <div className="chart-container" style={{ width: '160px', height: '160px' }}>
            <svg width="150" height="150" className="chart-svg" viewBox="0 0 150 150">
              <circle cx="75" cy="75" r={radius} className="chart-bg-ring" />
              {chartSegments.map((seg, idx) => (
                <circle
                  key={idx}
                  cx="75"
                  cy="75"
                  r={radius}
                  className="chart-segment"
                  stroke={seg.color}
                  strokeDasharray={seg.dashArray}
                  strokeDashoffset={seg.dashOffset}
                />
              ))}
            </svg>
            <div className="chart-text">
              <span style={{ fontSize: '1.5rem', fontWeight: '800', fontFamily: 'var(--heading)', color: '#fff' }}>
                {total}
              </span>
              <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', color: 'var(--text-muted)', fontWeight: '600' }}>
                Tons CO₂
              </span>
            </div>
          </div>

          <div style={{ flex: 1, minWidth: '220px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
              {chartSegments.map((seg, idx) => (
                <div key={idx} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0.5rem 0.75rem', background: 'rgba(255,255,255,0.01)', borderRadius: '10px', borderLeft: `3px solid ${seg.color}` }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
                    <span style={{ color: seg.color }}>{seg.icon}</span>
                    <span style={{ fontWeight: '500', fontSize: '0.85rem', color: '#fff' }}>{seg.label}</span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span style={{ fontWeight: '700', fontSize: '0.85rem', color: '#fff' }}>{seg.value} tons</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '0.5rem' }}>({seg.share}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Missions Tracker & Achievements */}
      <div className="glass-card col-4" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div>
          <h2 style={{ fontFamily: 'var(--heading)', fontWeight: '700', color: '#fff' }}>Missions & Badges</h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Track weekly completion and achievements.</p>
        </div>

        {/* Missions completion rate */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', fontWeight: '600', marginBottom: '0.5rem' }}>
            <span>Weekly Quest Progress</span>
            <span style={{ color: 'var(--primary-light)' }}>{completedMissions}/{totalMissions} Done</span>
          </div>
          <div className="progress-track" style={{ height: '8px' }}>
            <div className="progress-bar" style={{ width: `${missionsProgress}%` }}></div>
          </div>
          <button 
            className="btn btn-secondary" 
            onClick={() => setActiveView('missions')}
            style={{ width: '100%', padding: '0.6rem', fontSize: '0.85rem', justifyContent: 'center', marginTop: '0.75rem' }}
          >
            Go to Active Quests
          </button>
        </div>

        {/* Badges Locker */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.25rem' }}>
          <div style={{ fontWeight: '600', fontSize: '0.85rem', color: '#fff', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={16} style={{ color: 'var(--streak-gold-light)' }} /> Unlocked Badges ({badges.length}/{ALL_BADGES.length})
          </div>
          <div className="badge-grid" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }}>
            {ALL_BADGES.map((badge) => {
              const isUnlocked = badges.includes(badge.id);
              return (
                <div 
                  key={badge.id} 
                  className={`badge-item ${isUnlocked ? 'unlocked' : ''}`}
                  title={`${badge.name}: ${badge.desc}`}
                >
                  <div className="badge-icon" style={{ width: '42px', height: '42px', fontSize: '1.2rem', opacity: isUnlocked ? 1 : 0.25 }}>
                    {badge.icon}
                  </div>
                  <span className="badge-name" style={{ fontSize: '0.65rem' }}>{badge.name}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

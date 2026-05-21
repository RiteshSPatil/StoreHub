// Dashboard statistic tile
const StatTile = ({ icon, label, value, accentColor }) => (
  <div
    className="stat-tile"
    style={{ '--tile-accent': accentColor || 'var(--accent-primary)' }}
    id={`stat-${label.toLowerCase().replace(/\s+/g, '-')}`}
  >
    <div className="tile-icon-area">
      <span className="tile-icon">{icon}</span>
    </div>
    <div className="tile-content">
      <span className="tile-value">{value ?? '—'}</span>
      <span className="tile-label">{label}</span>
    </div>
  </div>
);

export default StatTile;

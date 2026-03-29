export default function StatCard({ icon: Icon, label, value, change, color = 'purple' }) {
  const isPositive = change && !change.startsWith('-');
  return (
    <div className={`stat-card ${color} slide-in-up`}>
      <div className="stat-card-header">
        <div className="stat-card-icon">
          <Icon size={22} />
        </div>
        {change && (
          <span className={`stat-card-change ${isPositive ? 'positive' : 'negative'}`}>
            {isPositive ? '↑' : '↓'} {change}
          </span>
        )}
      </div>
      <div className="stat-card-value">{value}</div>
      <div className="stat-card-label">{label}</div>
    </div>
  );
}

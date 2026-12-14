export default function AdminStatsCard({ label, value, icon: Icon }) {
  return (
    <div className="admin-stat-card">
      <div>
        <div className="admin-stat-card__value">{value}</div>
        <div className="admin-stat-card__label">{label}</div>
      </div>
      {Icon && (
        <div className="admin-stat-card__icon">
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}

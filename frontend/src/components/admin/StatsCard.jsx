export default function StatsCard({ label, value, icon: Icon, tone = 'default' }) {
  return (
    <div className={`adm-card adm-stat adm-stat--${tone}`}>
      <div className="adm-stat__icon" aria-hidden="true">{Icon && <Icon size={20} />}</div>
      <div>
        <div className="adm-stat__value">{value}</div>
        <div className="adm-stat__label">{label}</div>
      </div>
    </div>
  );
}

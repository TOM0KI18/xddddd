import Icon from './Icon.jsx';

export default function KpiCard({ icon, tone = 'blue', label, value, trend, trendTone = 'up' }) {
  return (
    <article className="kpi">
      <div className={`kpi-icon kpi-icon-${tone}`}>
        <Icon name={icon} size={20} />
      </div>
      <div className="kpi-body">
        <span className="kpi-label">{label}</span>
        <strong className="kpi-value">{value}</strong>
        {trend && (
          <span className={`kpi-trend ${trendTone}`}>
            <Icon name={trendTone === 'up' ? 'arrowUpRight' : 'arrowDownRight'} size={13} />
            {trend}
          </span>
        )}
      </div>
    </article>
  );
}

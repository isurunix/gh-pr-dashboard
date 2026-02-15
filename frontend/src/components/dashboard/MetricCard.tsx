interface MetricCardProps {
  label: string;
  value: number | string;
  color?: string;
}

export function MetricCard({ label, value, color }: MetricCardProps) {
  return (
    <div className="stat bg-base-200 rounded-lg p-4">
      <div className="stat-title text-xs">{label}</div>
      <div className={`stat-value text-2xl ${color ? `text-${color}` : ''}`}>
        {value}
      </div>
    </div>
  );
}

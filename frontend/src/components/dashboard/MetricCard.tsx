import styles from './MetricCard.module.scss';

interface MetricCardProps {
  label: string;
  value: number | string;
  color?: string;
}

export function MetricCard({ label, value, color }: MetricCardProps) {
  return (
    <div className={styles.card}>
      <span className={styles.label}>{label}</span>
      <span className={styles.value} style={color ? { color } : undefined}>
        {value}
      </span>
    </div>
  );
}

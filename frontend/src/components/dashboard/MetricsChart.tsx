import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { StatusCount } from '../../types';
import styles from './MetricsChart.module.scss';

interface MetricsChartProps {
  data: StatusCount[];
  type?: 'bar' | 'pie';
  title?: string;
}

const COLORS: Record<string, string> = {
  TODO: '#8b949e',
  IN_PROGRESS: '#58a6ff',
  IN_REVIEW: '#d29922',
  DONE: '#3fb950',
};

const STATUS_LABELS: Record<string, string> = {
  TODO: 'To Do',
  IN_PROGRESS: 'In Progress',
  IN_REVIEW: 'In Review',
  DONE: 'Done',
};

const tooltipStyle = {
  backgroundColor: '#161b22',
  border: '1px solid #30363d',
  borderRadius: 6,
  fontSize: 13,
  color: '#e6edf3',
};

export function MetricsChart({ data, type = 'bar', title }: MetricsChartProps) {
  const chartData = data.map((item) => ({
    name: STATUS_LABELS[item.status] || item.status,
    count: item.count,
    status: item.status,
  }));

  return (
    <div className={styles.card}>
      {title && <h3 className={styles.title}>{title}</h3>}
      <ResponsiveContainer width="100%" height={240}>
        {type === 'pie' ? (
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              outerRadius={80}
              dataKey="count"
              label
              stroke="#0d1117"
              strokeWidth={2}
            >
              {chartData.map((entry) => (
                <Cell
                  key={entry.status}
                  fill={COLORS[entry.status] || '#8b949e'}
                />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend
              wrapperStyle={{ fontSize: 12, color: '#8b949e' }}
            />
          </PieChart>
        ) : (
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#21262d" />
            <XAxis
              dataKey="name"
              tick={{ fontSize: 12, fill: '#8b949e' }}
              axisLine={{ stroke: '#30363d' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 12, fill: '#8b949e' }}
              axisLine={{ stroke: '#30363d' }}
              tickLine={false}
            />
            <Tooltip contentStyle={tooltipStyle} />
            <Bar dataKey="count" radius={[4, 4, 0, 0]}>
              {chartData.map((entry) => (
                <Cell
                  key={entry.status}
                  fill={COLORS[entry.status] || '#8b949e'}
                />
              ))}
            </Bar>
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}

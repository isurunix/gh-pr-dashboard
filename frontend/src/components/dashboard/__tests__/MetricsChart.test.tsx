import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MetricsChart } from '../MetricsChart';

// Mock recharts components
vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="responsive-container">{children}</div>
  ),
  BarChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="bar-chart">{children}</div>
  ),
  PieChart: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="pie-chart">{children}</div>
  ),
  Bar: () => <div data-testid="bar" />,
  Pie: () => <div data-testid="pie" />,
  XAxis: () => <div data-testid="x-axis" />,
  YAxis: () => <div data-testid="y-axis" />,
  CartesianGrid: () => <div data-testid="cartesian-grid" />,
  Tooltip: () => <div data-testid="tooltip" />,
  Legend: () => <div data-testid="legend" />,
  Cell: () => <div data-testid="cell" />,
}));

describe('MetricsChart', () => {
  const mockData = [
    { status: 'TODO', count: 10 },
    { status: 'IN_PROGRESS', count: 5 },
    { status: 'IN_REVIEW', count: 8 },
    { status: 'DONE', count: 15 },
  ];

  it('renders with title', () => {
    render(<MetricsChart data={mockData} title="Test Chart" />);
    
    expect(screen.getByText('Test Chart')).toBeInTheDocument();
  });

  it('renders bar chart by default', () => {
    render(<MetricsChart data={mockData} />);
    
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    expect(screen.queryByTestId('pie-chart')).not.toBeInTheDocument();
  });

  it('renders bar chart when type is bar', () => {
    render(<MetricsChart data={mockData} type="bar" />);
    
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
    expect(screen.getByTestId('cartesian-grid')).toBeInTheDocument();
    expect(screen.getByTestId('x-axis')).toBeInTheDocument();
    expect(screen.getByTestId('y-axis')).toBeInTheDocument();
    expect(screen.getByTestId('bar')).toBeInTheDocument();
  });

  it('renders pie chart when type is pie', () => {
    render(<MetricsChart data={mockData} type="pie" />);
    
    expect(screen.getByTestId('pie-chart')).toBeInTheDocument();
    expect(screen.getByTestId('pie')).toBeInTheDocument();
    expect(screen.queryByTestId('bar-chart')).not.toBeInTheDocument();
  });

  it('renders responsive container', () => {
    render(<MetricsChart data={mockData} />);
    
    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
  });

  it('renders tooltip and legend for bar chart', () => {
    render(<MetricsChart data={mockData} type="bar" />);
    
    expect(screen.getByTestId('tooltip')).toBeInTheDocument();
    expect(screen.getByTestId('legend')).toBeInTheDocument();
  });

  it('renders tooltip and legend for pie chart', () => {
    render(<MetricsChart data={mockData} type="pie" />);
    
    expect(screen.getByTestId('tooltip')).toBeInTheDocument();
    expect(screen.getByTestId('legend')).toBeInTheDocument();
  });

  it('renders with empty data', () => {
    render(<MetricsChart data={[]} title="Empty Chart" />);
    
    expect(screen.getByText('Empty Chart')).toBeInTheDocument();
    expect(screen.getByTestId('responsive-container')).toBeInTheDocument();
  });

  it('renders without title', () => {
    render(<MetricsChart data={mockData} />);
    
    expect(screen.getByTestId('bar-chart')).toBeInTheDocument();
  });
});

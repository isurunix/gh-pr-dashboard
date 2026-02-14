import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MetricCard } from '../MetricCard';

describe('MetricCard', () => {
  it('renders with basic props', () => {
    render(
      <MetricCard
        title="Total PRs"
        value={42}
      />
    );

    expect(screen.getByText('Total PRs')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('renders with icon', () => {
    const icon = <svg data-testid="test-icon" />;
    
    render(
      <MetricCard
        title="Test Metric"
        value={100}
        icon={icon}
      />
    );

    expect(screen.getByTestId('test-icon')).toBeInTheDocument();
  });

  it('renders with subtitle', () => {
    render(
      <MetricCard
        title="Active PRs"
        value={15}
        subtitle="Across 5 repositories"
      />
    );

    expect(screen.getByText('Across 5 repositories')).toBeInTheDocument();
  });

  it('renders with positive trend', () => {
    render(
      <MetricCard
        title="Completed"
        value={25}
        trend={{ value: 12, isPositive: true }}
      />
    );

    expect(screen.getByText('+12%')).toBeInTheDocument();
  });

  it('renders with negative trend', () => {
    render(
      <MetricCard
        title="Pending"
        value={8}
        trend={{ value: 5, isPositive: false }}
      />
    );

    expect(screen.getByText('5%')).toBeInTheDocument();
  });

  it('applies blue color class by default', () => {
    const icon = <svg data-testid="blue-icon" />;
    const { container } = render(
      <MetricCard
        title="Default"
        value={10}
        icon={icon}
      />
    );

    const iconContainer = container.querySelector('.bg-blue-50');
    expect(iconContainer).toBeInTheDocument();
  });

  it('applies green color class when specified', () => {
    const icon = <svg data-testid="green-icon" />;
    const { container } = render(
      <MetricCard
        title="Success"
        value={20}
        icon={icon}
        color="green"
      />
    );

    const iconContainer = container.querySelector('.bg-green-50');
    expect(iconContainer).toBeInTheDocument();
  });

  it('applies yellow color class when specified', () => {
    const icon = <svg data-testid="yellow-icon" />;
    const { container } = render(
      <MetricCard
        title="Warning"
        value={5}
        icon={icon}
        color="yellow"
      />
    );

    const iconContainer = container.querySelector('.bg-yellow-50');
    expect(iconContainer).toBeInTheDocument();
  });

  it('applies purple color class when specified', () => {
    const icon = <svg data-testid="purple-icon" />;
    const { container } = render(
      <MetricCard
        title="Info"
        value={15}
        icon={icon}
        color="purple"
      />
    );

    const iconContainer = container.querySelector('.bg-purple-50');
    expect(iconContainer).toBeInTheDocument();
  });

  it('renders all props together', () => {
    const icon = <svg data-testid="full-icon" />;
    
    render(
      <MetricCard
        title="Complete Test"
        value={99}
        icon={icon}
        subtitle="All features"
        trend={{ value: 25, isPositive: true }}
        color="green"
      />
    );

    expect(screen.getByText('Complete Test')).toBeInTheDocument();
    expect(screen.getByText('99')).toBeInTheDocument();
    expect(screen.getByTestId('full-icon')).toBeInTheDocument();
    expect(screen.getByText('All features')).toBeInTheDocument();
    expect(screen.getByText('+25%')).toBeInTheDocument();
  });
});

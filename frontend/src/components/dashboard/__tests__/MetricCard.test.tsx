import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { MetricCard } from '../MetricCard';

describe('MetricCard', () => {
  it('renders label and numeric value', () => {
    render(<MetricCard label="Total PRs" value={42} />);

    expect(screen.getByText('Total PRs')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
  });

  it('renders label and string value', () => {
    render(<MetricCard label="Status" value="Active" />);

    expect(screen.getByText('Status')).toBeInTheDocument();
    expect(screen.getByText('Active')).toBeInTheDocument();
  });

  it('applies inline color style when color prop is provided', () => {
    render(<MetricCard label="Merged" value={10} color="#2ea043" />);

    const valueEl = screen.getByText('10');
    expect(valueEl).toHaveStyle({ color: '#2ea043' });
  });

  it('does not apply inline color style when color is omitted', () => {
    render(<MetricCard label="Open" value={5} />);

    const valueEl = screen.getByText('5');
    expect(valueEl).not.toHaveAttribute('style');
  });

  it('renders zero value', () => {
    render(<MetricCard label="Errors" value={0} />);

    expect(screen.getByText('Errors')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument();
  });

  it('renders large numeric value', () => {
    render(<MetricCard label="Total Reviews" value={1234} />);

    expect(screen.getByText('1234')).toBeInTheDocument();
  });
});

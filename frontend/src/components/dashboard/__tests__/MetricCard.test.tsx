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

  it('applies color class when color prop is provided', () => {
    render(<MetricCard label="Merged" value={10} color="success" />);

    const valueEl = screen.getByText('10');
    expect(valueEl.className).toContain('text-success');
  });

  it('does not apply color class when color is omitted', () => {
    render(<MetricCard label="Open" value={5} />);

    const valueEl = screen.getByText('5');
    // Should not have a specific color class beyond the base styling
    expect(valueEl.className).not.toContain('text-success');
    expect(valueEl.className).not.toContain('text-error');
    expect(valueEl.className).not.toContain('text-warning');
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

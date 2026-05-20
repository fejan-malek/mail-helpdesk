import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { FilterBar } from './FilterBar';

describe('FilterBar component', () => {
  const mockProps = {
    statusFilter: 'all' as any,
    assigneeFilter: 'all' as any,
    priorityFilter: 'all' as any,
    searchQuery: '',
    onStatusChange: vi.fn(),
    onAssigneeChange: vi.fn(),
    onPriorityChange: vi.fn(),
    onSearchChange: vi.fn(),
  };

  it('should render search input and filter buttons', () => {
    render(<FilterBar {...mockProps} />);
    
    expect(screen.getByPlaceholderText(/search subject/i)).toBeInTheDocument();
    expect(screen.getByText('Open')).toBeInTheDocument();
    expect(screen.getByText('Me')).toBeInTheDocument();
  });

  it('should call onSearchChange when typing', () => {
    render(<FilterBar {...mockProps} />);
    const input = screen.getByPlaceholderText(/search subject/i);
    
    fireEvent.change(input, { target: { value: 'test' } });
    expect(mockProps.onSearchChange).toHaveBeenCalledWith('test');
  });

  it('should call onStatusChange when clicking a status button', () => {
    render(<FilterBar {...mockProps} />);
    const openBtn = screen.getByText('Open');
    
    fireEvent.click(openBtn);
    expect(mockProps.onStatusChange).toHaveBeenCalledWith('open');
  });
});

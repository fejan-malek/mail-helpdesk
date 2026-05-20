import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TicketTable } from './TicketTable';

const mockConvs: any[] = [
  {
    id: '1',
    subject: 'Issue A',
    participant: 'userA',
    lastUpdated: Date.now(),
    meta: {
      status: 'open',
      priority: 'normal',
      assignedTo: null,
    },
    sla: {
      timeOpenMs: 1000,
      breached: false,
    },
  },
];

describe('TicketTable component', () => {
  const mockProps = {
    conversations: mockConvs,
    onAssign: vi.fn(),
    onStatusChange: vi.fn(),
    onPriorityChange: vi.fn(),
    onSelect: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render conversation details', () => {
    render(<TicketTable {...mockProps} />);
    expect(screen.getByText('Issue A')).toBeInTheDocument();
    expect(screen.getByText('userA')).toBeInTheDocument();
  });

  it('should call onSelect when clicking a row cell', async () => {
    const user = userEvent.setup();
    render(<TicketTable {...mockProps} />);
    const subjectCell = screen.getByText('Issue A');
    await user.click(subjectCell);
    expect(mockProps.onSelect).toHaveBeenCalledWith('1');
  });

  it('should not call onSelect when clicking dropdowns', async () => {
    const user = userEvent.setup();
    render(<TicketTable {...mockProps} />);
    const statusSelect = screen.getByDisplayValue('Open');
    await user.click(statusSelect);
    expect(mockProps.onSelect).not.toHaveBeenCalled();
  });
});

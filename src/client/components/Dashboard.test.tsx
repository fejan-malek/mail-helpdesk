import { describe, it, expect, vi, beforeEach } from 'vitest';
import '@testing-library/jest-dom';
import { render, screen, waitFor, fireEvent, act } from '@testing-library/react';
import { Dashboard } from './Dashboard';
import { useConversations } from '../hooks/useConversations';

vi.mock('../hooks/useConversations');
vi.mock('./StatsBar', () => ({ StatsBar: () => <div data-testid="stats-bar" /> }));

describe('Dashboard component', () => {
  const mockConversations = [
    {
      id: '1',
      subject: 'Test subject',
      participant: 'user1',
      lastUpdated: Date.now(),
      meta: { status: 'open', priority: 'normal', assignedTo: null },
      sla: { timeOpenMs: 100, breached: false },
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(useConversations).mockReturnValue({
      conversations: mockConversations as any,
      loading: false,
      error: null,
      refresh: vi.fn(),
    });
    
    // Mock fetch for /api/me
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ username: 'test-mod' }),
    } as any));
  });

  it('should render the dashboard with conversations', async () => {
    await act(async () => {
      render(<Dashboard />);
    });
    
    expect(screen.getByText('ModMail Helpdesk')).toBeInTheDocument();
    
    await waitFor(() => {
      expect(screen.getByText('Test subject')).toBeInTheDocument();
    });
  });

  it('should show empty state when no conversations match filters', async () => {
    await act(async () => {
      render(<Dashboard />);
    });
    
    const urgentBtn = screen.getByRole('button', { name: 'Urgent' });
    
    await act(async () => {
      fireEvent.click(urgentBtn);
    });

    await waitFor(() => {
      expect(screen.getByText('No tickets found')).toBeInTheDocument();
    });
  });
});

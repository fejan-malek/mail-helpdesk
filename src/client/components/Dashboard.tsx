import { useState, useCallback, useEffect } from 'react';
import { showToast } from '@devvit/web/client';
import { useConversations } from '../hooks/useConversations';
import { FilterBar } from './FilterBar';
import type { StatusFilter, AssigneeFilter, PriorityFilter } from './FilterBar';
import { QuickFilters } from './QuickFilters';
import { StatsBar } from './StatsBar';
import { TicketTable } from './TicketTable';
import { TicketDetail } from './TicketDetail';
import { ErrorBoundary } from './ErrorBoundary';
import { EmptyState } from './EmptyState';
import type { TicketStatus, TicketPriority } from '../../shared/api';

const updateStatus = async (convId: string, status: TicketStatus) => {
  const res = await fetch(`/api/conversations/${convId}/status`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

const updatePriority = async (convId: string, priority: TicketPriority) => {
  const res = await fetch(`/api/conversations/${convId}/priority`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ priority }),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
};

export const Dashboard = () => {
  const { conversations, loading, error, refresh } = useConversations();

  const [selectedConvId, setSelectedConvId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [assigneeFilter, setAssigneeFilter] = useState<AssigneeFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentModName, setCurrentModName] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/me')
      .then((res) => res.json())
      .then((data) => setCurrentModName(data.username))
      .catch(() => {});
  }, []);

  const handleClearFilters = useCallback(() => {
    setStatusFilter('all');
    setAssigneeFilter('all');
    setPriorityFilter('all');
    setSearchQuery('');
  }, []);

  const handleAssign = useCallback(
    (_convId: string, _modName: string | null) => {
      void refresh();
    },
    [refresh]
  );

  const handleStatusChange = useCallback(
    async (convId: string, status: TicketStatus) => {
      try {
        await updateStatus(convId, status);
        showToast(`Status updated to ${status.replace('_', ' ')}`);
        void refresh();
      } catch {
        showToast('Failed to update status');
      }
    },
    [refresh]
  );

  const handlePriorityChange = useCallback(
    async (convId: string, priority: TicketPriority) => {
      try {
        await updatePriority(convId, priority);
        showToast(`Priority set to ${priority}`);
        void refresh();
      } catch {
        showToast('Failed to update priority');
      }
    },
    [refresh]
  );

  const handleApplyQuickFilters = useCallback(
    (filters: { status?: string; assignee?: string; priority?: string }) => {
      if (filters.status) setStatusFilter(filters.status as StatusFilter);
      if (filters.assignee) setAssigneeFilter(filters.assignee as AssigneeFilter);
      if (filters.priority) setPriorityFilter(filters.priority as PriorityFilter);
    },
    []
  );

  const filtered = conversations.filter((c) => {
    if (statusFilter !== 'all' && c.meta.status !== statusFilter) return false;
    if (assigneeFilter === 'me') {
      if (c.meta.assignedTo !== currentModName) return false;
    } else if (assigneeFilter === 'assigned' && c.meta.assignedTo === null) {
      return false;
    } else if (assigneeFilter === 'unassigned' && c.meta.assignedTo !== null) {
      return false;
    }
    if (priorityFilter !== 'all' && c.meta.priority !== priorityFilter)
      return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const inSubject = c.subject.toLowerCase().includes(q);
      const inUser = c.participant.toLowerCase().includes(q);
      if (!inSubject && !inUser) return false;
    }
    return true;
  });

  if (selectedConvId) {
    return (
      <ErrorBoundary>
        <TicketDetail
          convId={selectedConvId}
          onBack={() => {
            setSelectedConvId(null);
            void refresh();
          }}
        />
      </ErrorBoundary>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">
          ModMail Helpdesk
        </h1>
        <button
          className="px-3 py-1 text-sm bg-[#d93900] text-white rounded hover:bg-[#c23300] disabled:opacity-50"
          onClick={refresh}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </header>

      <StatsBar />

      <QuickFilters
        currentModName={currentModName}
        onApply={handleApplyQuickFilters}
      />

      <FilterBar
        statusFilter={statusFilter}
        assigneeFilter={assigneeFilter}
        priorityFilter={priorityFilter}
        searchQuery={searchQuery}
        onStatusChange={setStatusFilter}
        onAssigneeChange={setAssigneeFilter}
        onPriorityChange={setPriorityFilter}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1 overflow-auto">
        {loading && conversations.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-gray-500 dark:text-gray-400 text-sm">
            Loading conversations...
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 p-8">
            <p className="text-red-500 text-sm">{error}</p>
            <button
              className="px-3 py-1 text-sm bg-[#d93900] text-white rounded"
              onClick={refresh}
            >
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No tickets found"
            description={
              conversations.length === 0
                ? "There are no ModMail conversations in this subreddit yet."
                : "No tickets match your current filters and search query."
            }
            onClearFilters={conversations.length > 0 ? handleClearFilters : undefined}
          />
        ) : (
          <TicketTable
            conversations={filtered}
            onAssign={handleAssign}
            onStatusChange={handleStatusChange}
            onPriorityChange={handlePriorityChange}
            onSelect={setSelectedConvId}
          />
        )}
      </main>
    </div>
  );
};

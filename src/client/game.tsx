import './index.css';

import { StrictMode, useState, useEffect, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import { showToast } from '@devvit/web/client';
import type { ConversationWithMeta } from '../shared/api';

type FilterState = 'all' | 'mine' | 'unassigned';

export const App = () => {
  const [conversations, setConversations] = useState<ConversationWithMeta[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterState>('all');

  const fetchConversations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/conversations');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setConversations(data.conversations ?? []);
    } catch (err) {
      console.error('Failed to fetch conversations', err);
      setError('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void fetchConversations();
  }, [fetchConversations]);

  const filtered = conversations.filter((c) => {
    if (filter === 'mine') return c.meta.assignedTo !== null;
    if (filter === 'unassigned') return c.meta.assignedTo === null;
    return true;
  });

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="flex items-center justify-between px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <h1 className="text-lg font-bold text-gray-900 dark:text-gray-100">
          ModMail Helpdesk
        </h1>
      </header>

      <div className="flex gap-2 px-4 py-2 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        {(
          [
            ['all', 'All'],
            ['mine', 'Assigned'],
            ['unassigned', 'Unassigned'],
          ] as [FilterState, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            className={`px-3 py-1 text-sm rounded ${
              filter === key
                ? 'bg-[#d93900] text-white'
                : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
            }`}
            onClick={() => setFilter(key)}
          >
            {label}
          </button>
        ))}
        <button
          className="ml-auto px-3 py-1 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-200 dark:hover:bg-gray-600"
          onClick={fetchConversations}
          disabled={loading}
        >
          {loading ? '...' : 'Refresh'}
        </button>
      </div>

      <main className="flex-1 overflow-auto">
        {loading && conversations.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-gray-500 dark:text-gray-400">
            Loading conversations...
          </div>
        ) : error ? (
          <div className="flex flex-col items-center gap-2 p-4">
            <p className="text-red-500">{error}</p>
            <button
              className="px-3 py-1 text-sm bg-[#d93900] text-white rounded"
              onClick={fetchConversations}
            >
              Retry
            </button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-gray-500 dark:text-gray-400">
            No conversations found
          </div>
        ) : (
          <div className="divide-y divide-gray-200 dark:divide-gray-700">
            {filtered.map((conv) => (
              <div
                key={conv.id}
                className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 cursor-pointer"
                onClick={() =>
                  showToast(`Conversation: ${conv.subject || conv.id}`)
                }
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">
                    {conv.subject || '(No subject)'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {conv.participant}
                  </p>
                </div>
                <span
                  className={`inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full ${
                    conv.meta.status === 'open'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                      : conv.meta.status === 'in_progress'
                        ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                        : conv.meta.status === 'waiting_user'
                          ? 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                          : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                  }`}
                >
                  {conv.meta.status.replace('_', ' ')}
                </span>
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {conv.meta.assignedTo || '—'}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

import { useState, useEffect, useRef, useCallback } from 'react';
import { showToast } from '@devvit/web/client';
import { MessageList } from './MessageList';
import { ReplyBox } from './ReplyBox';
import { UserContextPanel } from './UserContextPanel';
import { TicketActions } from './TicketActions';
import { StatusBadge } from './StatusBadge';
import { ErrorBoundary } from './ErrorBoundary';
import type {
  ConversationSummary,
  Message,
  TicketMeta,
} from '../../shared/api';

interface TicketDetailProps {
  convId: string;
  onBack: () => void;
}

const debugLog = (label: string, data: unknown) => {
  try {
    console.log(`[TicketDetail] ${label}:`, JSON.stringify(data).slice(0, 200));
  } catch {
    console.log(`[TicketDetail] ${label}: (non-serializable)`);
  }
};

const safeArray = (v: unknown): unknown[] => {
  if (Array.isArray(v)) return v;
  debugLog('Expected array but got', typeof v);
  return [];
};

export const TicketDetail = ({ convId, onBack }: TicketDetailProps) => {
  const [conversation, setConversation] = useState<ConversationSummary | null>(
    null
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [meta, setMeta] = useState<TicketMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentModName, setCurrentModName] = useState<string | null>(null);
  const cancelledRef = useRef(false);

  const fetchDetail = useCallback(() => {
    cancelledRef.current = false;
    setLoading(true);
    setError(null);

    fetch(`/api/conversations/${convId}/messages`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!cancelledRef.current) {
          debugLog('fetchDetail response keys', Object.keys(data));
          debugLog('messages type', typeof data.messages);
          if (data.messages !== undefined && !Array.isArray(data.messages)) {
            console.error(
              '[TicketDetail] messages is NOT an array!',
              data.messages
            );
          }
          setConversation(data.conversation);
          setMessages(safeArray(data.messages) as Message[]);
          setMeta(data.meta);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (!cancelledRef.current) {
          console.error('Failed to fetch conversation detail', err);
          setError('Failed to load conversation');
          setLoading(false);
        }
      });

    return () => {
      cancelledRef.current = true;
    };
  }, [convId]);

  useEffect(() => {
    fetch('/api/me')
      .then((res) => res.json())
      .then((data) => setCurrentModName(data.username))
      .catch(() => {});
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    const cleanup = fetchDetail();
    return cleanup;
  }, [fetchDetail]);

  const handleUpdate = useCallback(() => {
    void fetchDetail();
  }, [fetchDetail]);

  const handleStatusUpdate = useCallback(
    async (status: string) => {
      try {
        const res = await fetch(`/api/conversations/${convId}/status`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        showToast(`Status updated to ${status.replace('_', ' ')}`);
        handleUpdate();
      } catch {
        showToast('Failed to update status');
      }
    },
    [convId, handleUpdate]
  );

  const handleAssignSelf = useCallback(async () => {
    if (!currentModName) return;
    try {
      const res = await fetch(`/api/conversations/${convId}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modName: currentModName }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      showToast(`Assigned to self (${currentModName})`);
      handleUpdate();
    } catch {
      showToast('Failed to assign');
    }
  }, [convId, currentModName, handleUpdate]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        if (e.key === 'Escape') {
          (e.target as HTMLElement).blur();
        }
        return;
      }

      if (e.key.toLowerCase() === 'r') {
        e.preventDefault();
        document.querySelector('textarea')?.focus();
      } else if (e.key === '1') {
        void handleStatusUpdate('open');
      } else if (e.key === '2') {
        void handleStatusUpdate('in_progress');
      } else if (e.key === '3') {
        void handleStatusUpdate('waiting_user');
      } else if (e.key === '4') {
        void handleStatusUpdate('resolved');
      } else if (e.key.toLowerCase() === 'a') {
        void handleAssignSelf();
      } else if (e.key === 'Escape') {
        onBack();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onBack, handleStatusUpdate, handleAssignSelf]);

  if (loading && !conversation) {
    return (
      <div className="flex items-center justify-center h-32 text-sm text-gray-500 dark:text-gray-400">
        Loading conversation...
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center gap-3 p-8">
        <p className="text-sm text-red-500">{error}</p>
        <button
          className="px-3 py-1 text-sm bg-[#d93900] text-white rounded"
          onClick={handleUpdate}
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="flex items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <button
          className="text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
          onClick={onBack}
        >
          &larr; Back
        </button>
        <div className="flex-1 min-w-0">
          <h2 className="text-sm font-semibold text-gray-900 dark:text-gray-100 truncate">
            {conversation?.subject || '(No subject)'}
          </h2>
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {conversation?.participant}
          </p>
        </div>
        {meta && <StatusBadge status={meta.status} />}
      </header>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <div className="flex-1 flex flex-col overflow-hidden min-w-0">
          <div className="flex-1 overflow-y-auto">
            <ErrorBoundary>
              <MessageList messages={messages} />
            </ErrorBoundary>
          </div>
          <ErrorBoundary>
            <ReplyBox convId={convId} onSent={handleUpdate} />
          </ErrorBoundary>
        </div>

        <aside className="w-full lg:w-64 flex-shrink-0 border-t lg:border-t-0 lg:border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-y-auto">
          <div className="flex flex-col gap-4 p-3">
            {meta && (
              <ErrorBoundary>
                <TicketActions
                  convId={convId}
                  meta={meta}
                  onUpdate={handleUpdate}
                />
              </ErrorBoundary>
            )}
            {conversation?.participant && (
              <ErrorBoundary>
                <UserContextPanel username={conversation.participant} />
              </ErrorBoundary>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

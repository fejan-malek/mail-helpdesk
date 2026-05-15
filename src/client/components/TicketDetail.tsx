import { useState, useEffect, useRef, useCallback } from 'react';
import { MessageList } from './MessageList';
import { ReplyBox } from './ReplyBox';
import { UserContextPanel } from './UserContextPanel';
import { TicketActions } from './TicketActions';
import { StatusBadge } from './StatusBadge';
import type {
  ConversationSummary,
  Message,
  TicketMeta,
} from '../../shared/api';

interface TicketDetailProps {
  convId: string;
  onBack: () => void;
}

export const TicketDetail = ({ convId, onBack }: TicketDetailProps) => {
  const [conversation, setConversation] = useState<ConversationSummary | null>(
    null
  );
  const [messages, setMessages] = useState<Message[]>([]);
  const [meta, setMeta] = useState<TicketMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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
          setConversation(data.conversation);
          setMessages(data.messages ?? []);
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
    // eslint-disable-next-line react-hooks/set-state-in-effect
    const cleanup = fetchDetail();
    return cleanup;
  }, [fetchDetail]);

  const handleUpdate = useCallback(() => {
    void fetchDetail();
  }, [fetchDetail]);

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
            <MessageList messages={messages} />
          </div>
          <ReplyBox convId={convId} onSent={handleUpdate} />
        </div>

        <aside className="w-full lg:w-64 flex-shrink-0 border-t lg:border-t-0 lg:border-l border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 overflow-y-auto">
          <div className="flex flex-col gap-4 p-3">
            {meta && (
              <TicketActions
                convId={convId}
                meta={meta}
                onUpdate={handleUpdate}
              />
            )}
            {conversation?.participant && (
              <UserContextPanel username={conversation.participant} />
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

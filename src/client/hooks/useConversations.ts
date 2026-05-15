import { useState, useEffect, useCallback, useRef } from 'react';
import type { ConversationWithMeta } from '../../shared/api';

const POLL_INTERVAL = 30000;

interface UseConversationsResult {
  conversations: ConversationWithMeta[];
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export const useConversations = (): UseConversationsResult => {
  const [conversations, setConversations] = useState<ConversationWithMeta[]>(
    []
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = () => {
      setLoading(true);
      fetch('/api/conversations')
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((data) => {
          if (!cancelled) {
            setConversations(data.conversations ?? []);
            setError(null);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            console.error('Failed to fetch conversations', err);
            setError('Failed to load conversations');
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    load();

    intervalRef.current = setInterval(() => {
      fetch('/api/conversations')
        .then((res) => res.json())
        .then((data) => {
          if (!cancelled) setConversations(data.conversations ?? []);
        })
        .catch(() => {});
    }, POLL_INTERVAL);

    return () => {
      cancelled = true;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const refresh = useCallback(() => {
    setLoading(true);
    fetch('/api/conversations')
      .then((res) => res.json())
      .then((data) => {
        setConversations(data.conversations ?? []);
        setError(null);
      })
      .catch((err) => {
        console.error('Failed to fetch conversations', err);
        setError('Failed to load conversations');
      })
      .finally(() => setLoading(false));
  }, []);

  return { conversations, loading, error, refresh };
};

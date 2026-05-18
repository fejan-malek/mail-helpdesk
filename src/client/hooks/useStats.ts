import { useState, useEffect, useCallback, useRef } from 'react';
import type { TicketStats } from '../../shared/api';

const POLL_INTERVAL = 60000;

interface UseStatsResult {
  stats: TicketStats | null;
  loading: boolean;
  error: string | null;
  refresh: () => void;
}

export const useStats = (): UseStatsResult => {
  const [stats, setStats] = useState<TicketStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = () => {
      setLoading(true);
      fetch('/api/stats')
        .then((res) => {
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        })
        .then((data) => {
          if (!cancelled) {
            setStats(data.stats ?? null);
            setError(null);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            console.error('Failed to fetch stats', err);
            setError('Failed to load stats');
          }
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    };

    load();

    intervalRef.current = setInterval(() => {
      fetch('/api/stats')
        .then((res) => res.json())
        .then((data) => {
          if (!cancelled) setStats(data.stats ?? null);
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
    fetch('/api/stats')
      .then((res) => res.json())
      .then((data) => {
        setStats(data.stats ?? null);
        setError(null);
      })
      .catch((err) => {
        console.error('Failed to fetch stats', err);
        setError('Failed to load stats');
      })
      .finally(() => setLoading(false));
  }, []);

  return { stats, loading, error, refresh };
};

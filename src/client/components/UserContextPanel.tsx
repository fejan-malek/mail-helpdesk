import { useState, useEffect, useRef, type ReactNode } from 'react';
import type { ModNote, RecentPost, ModLogEntry } from '../../shared/api';

interface UserContextPanelProps {
  username: string;
}

interface UserContextData {
  modNotes: ModNote[];
  recentPosts: RecentPost[];
  modLogEntries: ModLogEntry[];
}

const formatDate = (ts: number) => {
  if (!ts) return '';
  const d = new Date(ts * 1000);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

export const UserContextPanel = ({ username }: UserContextPanelProps) => {
  const [data, setData] = useState<UserContextData | null>(null);
  const cancelledRef = useRef(false);

  useEffect(() => {
    cancelledRef.current = false;

    fetch(`/api/user-context/${encodeURIComponent(username)}`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((json) => {
        if (!cancelledRef.current) {
          setData(json.context);
        }
      })
      .catch(() => {});

    return () => {
      cancelledRef.current = true;
    };
  }, [username]);

  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
        User Context — {username}
      </div>

      {!data && (
        <div className="text-xs text-gray-400 dark:text-gray-500">
          Loading...
        </div>
      )}

      {data && (
        <>
          <Section title="Mod Notes" count={data.modNotes.length}>
            {data.modNotes.length === 0 ? (
              <Empty text="No recent notes" />
            ) : (
              data.modNotes.map((note, i) => (
                <div
                  key={i}
                  className="text-xs border-l-2 border-gray-300 dark:border-gray-600 pl-2"
                >
                  <div className="flex items-center gap-1">
                    {note.label && (
                      <span className="text-[10px] uppercase font-semibold text-gray-500 dark:text-gray-400">
                        {note.label}
                      </span>
                    )}
                    <span className="text-gray-400 dark:text-gray-500">
                      {formatDate(note.timestamp)}
                    </span>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 line-clamp-2">
                    {note.text}
                  </p>
                  {note.moderator && (
                    <span className="text-gray-400 dark:text-gray-500">
                      — {note.moderator}
                    </span>
                  )}
                </div>
              ))
            )}
          </Section>

          <Section title="Recent Posts" count={data.recentPosts.length}>
            {data.recentPosts.length === 0 ? (
              <Empty text="No recent posts" />
            ) : (
              data.recentPosts.map((post, i) => (
                <div key={i} className="text-xs">
                  <p className="text-gray-700 dark:text-gray-300 truncate">
                    {post.title}
                  </p>
                  {post.subreddit && (
                    <span className="text-gray-400 dark:text-gray-500">
                      r/{post.subreddit}
                    </span>
                  )}
                </div>
              ))
            )}
          </Section>

          <Section title="Mod Log" count={data.modLogEntries.length}>
            {data.modLogEntries.length === 0 ? (
              <Empty text="No recent actions" />
            ) : (
              data.modLogEntries.map((entry, i) => (
                <div key={i} className="text-xs">
                  <span className="font-medium text-gray-700 dark:text-gray-300">
                    {entry.action}
                  </span>
                  {entry.target && (
                    <span className="text-gray-500 dark:text-gray-400">
                      {' '}
                      on {entry.target}
                    </span>
                  )}
                </div>
              ))
            )}
          </Section>
        </>
      )}

      {!data && (
        <div className="text-xs text-red-500">Failed to load user context</div>
      )}
    </div>
  );
};

const Section = ({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: ReactNode;
}) => (
  <div className="flex flex-col gap-1">
    <div className="flex items-center justify-between">
      <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
        {title}
      </span>
      <span className="text-[10px] text-gray-400 dark:text-gray-500">
        {count}
      </span>
    </div>
    <div className="flex flex-col gap-1.5">{children}</div>
  </div>
);

const Empty = ({ text }: { text: string }) => (
  <div className="text-xs text-gray-400 dark:text-gray-500 italic">{text}</div>
);

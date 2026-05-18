import type { Message } from '../../shared/api';

interface MessageListProps {
  messages: Message[];
}

const toStr = (v: unknown, fallback = ''): string => {
  if (typeof v === 'string') return v;
  if (v === null || v === undefined) return fallback;
  try {
    return String(v);
  } catch {
    return fallback;
  }
};

const toNum = (v: unknown, fallback = 0): number => {
  if (typeof v === 'number') return v;
  if (v === null || v === undefined) return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const formatDate = (ts: number) => {
  const d = new Date(ts);
  return d.toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const MessageList = ({ messages }: MessageListProps) => {
  const list = Array.isArray(messages) ? messages : [];

  if (list.length === 0) {
    return (
      <div className="flex items-center justify-center h-24 text-xs text-gray-400 dark:text-gray-500">
        No messages
      </div>
    );
  }

  const sorted = [...list].sort((a, b) => toNum(a.date) - toNum(b.date));

  return (
    <div className="flex flex-col gap-2 p-3">
      {sorted.map((msg) => {
        const id = toStr(msg.id);
        const author = toStr(msg.author);
        const body = toStr(msg.body);
        const isInternal = !!msg.isInternal;
        const date = toNum(msg.date);

        return (
          <div
            key={id}
            className={`flex ${isInternal ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
                isInternal
                  ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200'
                  : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-600'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-medium">{author}</span>
                {isInternal && (
                  <span className="text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold">
                    Note
                  </span>
                )}
                <span className="text-[10px] text-gray-400 dark:text-gray-500 ml-auto">
                  {formatDate(date)}
                </span>
              </div>
              <div 
                className="break-words text-sm leading-relaxed md"
                dangerouslySetInnerHTML={{ __html: body }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

import type { Message } from '../../shared/api';

interface MessageListProps {
  messages: Message[];
}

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
  if (messages.length === 0) {
    return (
      <div className="flex items-center justify-center h-24 text-xs text-gray-400 dark:text-gray-500">
        No messages
      </div>
    );
  }

  const sorted = [...messages].sort((a, b) => a.date - b.date);

  return (
    <div className="flex flex-col gap-2 p-3">
      {sorted.map((msg) => (
        <div
          key={msg.id}
          className={`flex ${msg.isInternal ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-[80%] rounded-lg px-3 py-2 text-sm ${
              msg.isInternal
                ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-900 dark:text-amber-200'
                : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 border border-gray-200 dark:border-gray-600'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-medium">{msg.author}</span>
              {msg.isInternal && (
                <span className="text-[10px] uppercase tracking-wider text-amber-600 dark:text-amber-400 font-semibold">
                  Note
                </span>
              )}
              <span className="text-[10px] text-gray-400 dark:text-gray-500 ml-auto">
                {formatDate(msg.date)}
              </span>
            </div>
            <div className="whitespace-pre-wrap break-words text-sm leading-relaxed">
              {msg.body}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

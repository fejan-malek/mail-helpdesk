import { useState, useCallback } from 'react';
import { showToast } from '@devvit/web/client';
import { CannedReplies } from './CannedReplies';

interface ReplyBoxProps {
  convId: string;
  onSent: () => void;
}

export const ReplyBox = ({ convId, onSent }: ReplyBoxProps) => {
  const [body, setBody] = useState('');
  const [isInternal, setIsInternal] = useState(false);
  const [sending, setSending] = useState(false);

  const handleSelectCanned = useCallback((text: string) => {
    setBody((prev) => (prev ? `${prev}\n\n${text}` : text));
  }, []);

  const handleSend = async () => {
    const trimmed = body.trim();
    if (!trimmed || sending) return;

    setSending(true);
    try {
      const res = await fetch(`/api/conversations/${convId}/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: trimmed, isInternal }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      setBody('');
      showToast(isInternal ? 'Note added' : 'Reply sent');
      onSent();
    } catch {
      showToast('Failed to send message');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-3">
      <textarea
        className="w-full min-h-[64px] p-2 text-sm border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 resize-none"
        placeholder="Type your reply..."
        value={body}
        onChange={(e) => setBody(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) void handleSend();
        }}
        disabled={sending}
      />
      <div className="flex items-center justify-between mt-2">
        <label className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 cursor-pointer">
          <input
            type="checkbox"
            checked={isInternal}
            onChange={(e) => setIsInternal(e.target.checked)}
            className="rounded border-gray-300 dark:border-gray-600"
          />
          Add as mod note (internal)
        </label>
        <div className="flex items-center gap-2">
          <CannedReplies onSelect={handleSelectCanned} />
          <button
            className="px-3 py-1 text-sm bg-[#d93900] text-white rounded hover:bg-[#c23300] disabled:opacity-50"
            onClick={handleSend}
            disabled={!body.trim() || sending}
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
};

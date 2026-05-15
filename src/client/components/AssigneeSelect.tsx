import { useState } from 'react';
import { showToast } from '@devvit/web/client';

interface AssigneeSelectProps {
  convId: string;
  currentAssignee: string | null;
  onAssign: (convId: string, modName: string | null) => void;
}

export const AssigneeSelect = ({
  convId,
  currentAssignee,
  onAssign,
}: AssigneeSelectProps) => {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(currentAssignee ?? '');

  const handleSave = async () => {
    const newAssignee = value.trim() || null;
    setEditing(false);

    try {
      const res = await fetch(`/api/conversations/${convId}/assign`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modName: newAssignee }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      onAssign(convId, newAssignee);
      showToast(
        newAssignee
          ? `Assigned to ${newAssignee}`
          : 'Unassigned'
      );
    } catch {
      showToast('Failed to assign');
      setValue(currentAssignee ?? '');
    }
  };

  if (editing) {
    return (
      <input
        className="w-24 px-1 py-0.5 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') void handleSave();
          if (e.key === 'Escape') {
            setEditing(false);
            setValue(currentAssignee ?? '');
          }
        }}
        onBlur={handleSave}
        autoFocus
        placeholder="username"
      />
    );
  }

  return (
    <button
      className="text-xs text-gray-700 dark:text-gray-300 hover:text-[#d93900] dark:hover:text-orange-400 cursor-pointer truncate max-w-20"
      onClick={() => {
        setValue(currentAssignee ?? '');
        setEditing(true);
      }}
      title="Click to change assignee"
    >
      {currentAssignee || (
        <span className="text-gray-400 dark:text-gray-500 italic">
          assign
        </span>
      )}
    </button>
  );
};

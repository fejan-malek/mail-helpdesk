import { useState } from 'react';
import { showToast } from '@devvit/web/client';
import { AssigneeSelect } from './AssigneeSelect';
import type {
  TicketMeta,
  TicketStatus,
  TicketPriority,
} from '../../shared/api';

interface TicketActionsProps {
  convId: string;
  meta: TicketMeta;
  onUpdate: () => void;
}

const STATUS_OPTIONS: { value: TicketStatus; label: string }[] = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'waiting_user', label: 'Waiting on User' },
  { value: 'resolved', label: 'Resolved' },
];

const PRIORITY_OPTIONS: { value: TicketPriority; label: string }[] = [
  { value: 'low', label: 'Low' },
  { value: 'normal', label: 'Normal' },
  { value: 'urgent', label: 'Urgent' },
];

export const TicketActions = ({
  convId,
  meta,
  onUpdate,
}: TicketActionsProps) => {
  const [archiving, setArchiving] = useState(false);
  const [muting, setMuting] = useState(false);

  const handleArchive = async () => {
    setArchiving(true);
    try {
      const res = await fetch(`/api/conversations/${convId}/archive`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      showToast('Conversation archived');
      onUpdate();
    } catch {
      showToast('Failed to archive');
    } finally {
      setArchiving(false);
    }
  };

  const handleMute = async () => {
    setMuting(true);
    try {
      const res = await fetch(`/api/conversations/${convId}/mute`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      showToast('User muted for 72h');
      onUpdate();
    } catch {
      showToast('Failed to mute');
    } finally {
      setMuting(false);
    }
  };

  const handleStatus = async (status: TicketStatus) => {
    try {
      const res = await fetch(`/api/conversations/${convId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      showToast(`Status: ${status.replace('_', ' ')}`);
      onUpdate();
    } catch {
      showToast('Failed to update status');
    }
  };

  const handlePriority = async (priority: TicketPriority) => {
    try {
      const res = await fetch(`/api/conversations/${convId}/priority`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priority }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      showToast(`Priority: ${priority}`);
      onUpdate();
    } catch {
      showToast('Failed to update priority');
    }
  };

  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
        Actions
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-600 dark:text-gray-400">
            Status
          </span>
          <select
            className="text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-1 py-0.5"
            value={meta.status}
            onChange={(e) => void handleStatus(e.target.value as TicketStatus)}
          >
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-600 dark:text-gray-400">
            Priority
          </span>
          <select
            className="text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-1 py-0.5"
            value={meta.priority}
            onChange={(e) =>
              void handlePriority(e.target.value as TicketPriority)
            }
          >
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-600 dark:text-gray-400">
            Assignee
          </span>
          <AssigneeSelect
            convId={convId}
            currentAssignee={meta.assignedTo}
            onAssign={onUpdate}
          />
        </div>
      </div>

      <div className="flex gap-2 mt-1">
        <button
          className="flex-1 px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 disabled:opacity-50"
          onClick={handleArchive}
          disabled={archiving}
        >
          {archiving ? '...' : 'Archive'}
        </button>
        <button
          className="flex-1 px-2 py-1 text-xs border border-red-300 dark:border-red-700 rounded text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50"
          onClick={handleMute}
          disabled={muting}
        >
          {muting ? '...' : 'Mute'}
        </button>
      </div>
    </div>
  );
};

import type {
  ConversationWithMeta,
  TicketStatus,
  TicketPriority,
} from '../../shared/api';
import { AssigneeSelect } from './AssigneeSelect';

interface TicketTableProps {
  conversations: ConversationWithMeta[];
  onAssign: (convId: string, modName: string | null) => void;
  onStatusChange: (convId: string, status: TicketStatus) => Promise<void>;
  onPriorityChange: (convId: string, priority: TicketPriority) => Promise<void>;
  onSelect?: (convId: string) => void;
}

const formatTime = (ts: number) => {
  const diff = Date.now() - ts;
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'now';
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.floor(hours / 24);
  return `${days}d`;
};

const formatDuration = (ms: number) => {
  const mins = Math.floor(ms / 60000);
  if (mins < 60) return `${mins}m`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ${mins % 60}m`;
  const days = Math.floor(hours / 24);
  return `${days}d ${hours % 24}h`;
};

export const TicketTable = ({
  conversations,
  onAssign,
  onStatusChange,
  onPriorityChange,
  onSelect,
}: TicketTableProps) => {
  if (conversations.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-400 dark:text-gray-500 text-sm">
        No conversations match the current filters
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-850">
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Subject
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Participant
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Activity
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Open Time
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Assignee
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Status
            </th>
            <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
              Priority
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {conversations.map((conv) => {
            const handleSelect = () => onSelect?.(conv.id);
            return (
              <tr
                key={conv.id}
                className={`bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors ${
                  conv.meta.status !== 'resolved' && conv.sla.breached
                    ? 'bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20'
                    : ''
                }`}
              >
                <td className="px-3 py-2.5 cursor-pointer" onClick={handleSelect}>
                  <div className="flex items-center gap-2">
                    {conv.isHighlighted && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#d93900]" />
                    )}
                    {conv.meta.status !== 'resolved' && conv.sla.breached && (
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    )}
                    <span className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate max-w-40 block">
                      {conv.subject || '(No subject)'}
                    </span>
                  </div>
                </td>
                <td 
                  className="px-3 py-2.5 text-sm text-gray-600 dark:text-gray-400 cursor-pointer" 
                  onClick={handleSelect}
                >
                  {conv.participant}
                </td>
                <td 
                  className="px-3 py-2.5 text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap cursor-pointer"
                  onClick={handleSelect}
                >
                  {formatTime(conv.lastUpdated)}
                </td>
                <td className="px-3 py-2.5 whitespace-nowrap cursor-pointer" onClick={handleSelect}>
                  <span
                    className={`text-xs ${
                      conv.meta.status !== 'resolved' && conv.sla.breached
                        ? 'text-red-600 dark:text-red-400 font-semibold'
                        : 'text-gray-500 dark:text-gray-400'
                    }`}
                  >
                    {formatDuration(conv.sla.timeOpenMs)}
                  </span>
                </td>
                <td className="px-3 py-2.5">
                  <AssigneeSelect
                    convId={conv.id}
                    currentAssignee={conv.meta.assignedTo}
                    onAssign={onAssign}
                  />
                </td>
                <td className="px-3 py-2.5">
                  <select
                    className="text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-1 py-0.5"
                    value={conv.meta.status}
                    onChange={(e) =>
                      void onStatusChange(conv.id, e.target.value as TicketStatus)
                    }
                  >
                    <option value="open">Open</option>
                    <option value="in_progress">In Progress</option>
                    <option value="waiting_user">Waiting</option>
                    <option value="resolved">Resolved</option>
                  </select>
                </td>
                <td className="px-3 py-2.5">
                  <select
                    className="text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-1 py-0.5"
                    value={conv.meta.priority}
                    onChange={(e) =>
                      void onPriorityChange(
                        conv.id,
                        e.target.value as TicketPriority
                      )
                    }
                  >
                    <option value="low">Low</option>
                    <option value="normal">Normal</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

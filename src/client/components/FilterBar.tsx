import type { TicketStatus, TicketPriority } from '../../shared/api';

export type StatusFilter = 'all' | TicketStatus;
export type AssigneeFilter = 'all' | 'assigned' | 'unassigned';
export type PriorityFilter = 'all' | TicketPriority;

interface FilterBarProps {
  statusFilter: StatusFilter;
  assigneeFilter: AssigneeFilter;
  priorityFilter: PriorityFilter;
  searchQuery: string;
  onStatusChange: (f: StatusFilter) => void;
  onAssigneeChange: (f: AssigneeFilter) => void;
  onPriorityChange: (f: PriorityFilter) => void;
  onSearchChange: (q: string) => void;
}

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'waiting_user', label: 'Waiting' },
  { value: 'resolved', label: 'Resolved' },
];

const ASSIGNEE_OPTIONS: { value: AssigneeFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'unassigned', label: 'Unassigned' },
];

const PRIORITY_OPTIONS: { value: PriorityFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'urgent', label: 'Urgent' },
  { value: 'normal', label: 'Normal' },
  { value: 'low', label: 'Low' },
];

export const FilterBar = ({
  statusFilter,
  assigneeFilter,
  priorityFilter,
  searchQuery,
  onStatusChange,
  onAssigneeChange,
  onPriorityChange,
  onSearchChange,
}: FilterBarProps) => {
  const btnClass = (
    active: boolean
  ) =>
    `px-2 py-1 text-xs rounded ${
      active
        ? 'bg-[#d93900] text-white'
        : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
    }`;

  return (
    <div className="flex flex-wrap items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
      <input
        className="w-40 px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400"
        placeholder="Search subject..."
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500 dark:text-gray-400 mr-1">
          Status:
        </span>
        {STATUS_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={btnClass(statusFilter === opt.value)}
            onClick={() => onStatusChange(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500 dark:text-gray-400 mr-1">
          Assignee:
        </span>
        {ASSIGNEE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={btnClass(assigneeFilter === opt.value)}
            onClick={() => onAssigneeChange(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-1">
        <span className="text-xs text-gray-500 dark:text-gray-400 mr-1">
          Priority:
        </span>
        {PRIORITY_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            className={btnClass(priorityFilter === opt.value)}
            onClick={() => onPriorityChange(opt.value)}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </div>
  );
};

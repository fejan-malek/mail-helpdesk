import type { TicketStatus, TicketPriority } from '../../shared/api';

export type StatusFilter = 'all' | TicketStatus;
export type AssigneeFilter = 'all' | 'me' | 'assigned' | 'unassigned';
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
  { value: 'me', label: 'Me' },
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
    <div className="flex flex-wrap items-center gap-3 px-4 py-3 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="relative">
        <input
          className="w-full sm:w-48 px-3 py-1.5 text-xs border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 focus:ring-1 focus:ring-[#d93900] focus:border-[#d93900] outline-none transition-all"
          placeholder="Search subject or user..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        <svg className="absolute right-2.5 top-2 h-3.5 w-3.5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
      </div>

      <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-gray-900/50 p-1 rounded-lg border border-gray-100 dark:border-gray-700">
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 px-1">
          Status
        </span>
        <div className="flex gap-1">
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
      </div>

      <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-gray-900/50 p-1 rounded-lg border border-gray-100 dark:border-gray-700">
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 px-1">
          Assignee
        </span>
        <div className="flex gap-1">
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
      </div>

      <div className="flex items-center gap-1.5 bg-gray-50 dark:bg-gray-900/50 p-1 rounded-lg border border-gray-100 dark:border-gray-700">
        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 px-1">
          Priority
        </span>
        <div className="flex gap-1">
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
    </div>
  );
};

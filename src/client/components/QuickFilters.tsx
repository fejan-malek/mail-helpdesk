interface QuickFiltersProps {
  currentModName: string | null;
  onApply: (filters: {
    status?: string;
    assignee?: string;
    priority?: string;
  }) => void;
}

export const QuickFilters = ({ currentModName, onApply }: QuickFiltersProps) => {
  return (
    <div className="flex items-center gap-2 px-4 py-2 bg-gray-50 dark:bg-gray-850 border-b border-gray-200 dark:border-gray-700">
      <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500">
        Quick Filters:
      </span>
      
      <button
        onClick={() => onApply({ assignee: 'unassigned', status: 'open' })}
        className="px-2 py-0.5 text-[10px] font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-gray-600 dark:text-gray-300 hover:border-[#d93900] hover:text-[#d93900] transition-colors"
      >
        Unassigned Open
      </button>

      {currentModName && (
        <button
          onClick={() => onApply({ assignee: 'me', status: 'open' })}
          className="px-2 py-0.5 text-[10px] font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-gray-600 dark:text-gray-300 hover:border-[#d93900] hover:text-[#d93900] transition-colors"
        >
          My Active Tickets
        </button>
      )}

      <button
        onClick={() => onApply({ priority: 'urgent', status: 'open' })}
        className="px-2 py-0.5 text-[10px] font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
      >
        Urgent & Open
      </button>

      <button
        onClick={() => onApply({ status: 'waiting_user' })}
        className="px-2 py-0.5 text-[10px] font-medium bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-full text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors"
      >
        Waiting on User
      </button>
    </div>
  );
};

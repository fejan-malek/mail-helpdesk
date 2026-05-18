import { useStats } from '../hooks/useStats';

const formatDuration = (ms: number) => {
  const hours = Math.floor(ms / 3600000);
  if (hours < 1) return '<1h';
  return `${hours}h`;
};

export const StatsBar = () => {
  const { stats, loading } = useStats();

  if (loading && !stats) {
    return (
      <div className="flex items-center gap-4 px-4 py-1.5 bg-gray-50 dark:bg-gray-850 border-b border-gray-200 dark:border-gray-700">
        <span className="text-xs text-gray-400">Loading stats...</span>
      </div>
    );
  }

  if (!stats) return null;

  const openCount =
    stats.byStatus.open +
    stats.byStatus.in_progress +
    stats.byStatus.waiting_user;

  return (
    <div className="flex items-center gap-4 px-4 py-1.5 bg-gray-50 dark:bg-gray-850 border-b border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-400 overflow-x-auto whitespace-nowrap">
      <span className="font-medium text-gray-500 dark:text-gray-300">
        Stats
      </span>
      <span>
        <strong className="text-gray-800 dark:text-gray-200">
          {stats.total}
        </strong>{' '}
        total
      </span>
      <span>
        <strong className="text-blue-600 dark:text-blue-400">
          {openCount}
        </strong>{' '}
        open
      </span>
      <span>
        <strong className="text-green-600 dark:text-green-400">
          {stats.byStatus.resolved}
        </strong>{' '}
        resolved
      </span>
      <span className="hidden sm:inline">
        <strong className="text-gray-800 dark:text-gray-200">
          {stats.resolvedToday}
        </strong>{' '}
        resolved today
      </span>
      <span className="hidden md:inline">
        <strong className="text-gray-800 dark:text-gray-200">
          {stats.resolvedThisWeek}
        </strong>{' '}
        resolved this week
      </span>
      {stats.avgResolutionTimeMs > 0 && (
        <span className="hidden lg:inline">
          Avg resolution:{' '}
          <strong className="text-gray-800 dark:text-gray-200">
            {formatDuration(stats.avgResolutionTimeMs)}
          </strong>
        </span>
      )}
      {stats.busiestMods.length > 0 && (
        <span className="hidden lg:inline">
          Busiest:{' '}
          <strong className="text-gray-800 dark:text-gray-200">
            {stats.busiestMods[0]!.modName}
          </strong>{' '}
          ({stats.busiestMods[0]!.ticketCount})
        </span>
      )}
    </div>
  );
};

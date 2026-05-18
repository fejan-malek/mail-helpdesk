import { redis } from '@devvit/web/server';
import type {
  TicketMeta,
  TicketStatus,
  TicketPriority,
  SlaInfo,
  TicketStats,
} from '../../shared/api';

const META_PREFIX = 'conversation:';
const STATUS_INDEX_PREFIX = 'index:status:';
const ASSIGNED_INDEX_PREFIX = 'index:assigned:';
const ALL_INDEX_KEY = 'index:all';

const SLA_THRESHOLDS: Record<TicketPriority, number> = {
  low: 72 * 60 * 60 * 1000,
  normal: 24 * 60 * 60 * 1000,
  urgent: 4 * 60 * 60 * 1000,
};

export const getTicketMeta = async (
  convId: string
): Promise<TicketMeta | null> => {
  const raw = await redis.get(`${META_PREFIX}${convId}:meta`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as TicketMeta;
  } catch {
    return null;
  }
};

export const setTicketMeta = async (
  convId: string,
  meta: TicketMeta
): Promise<void> => {
  await redis.set(`${META_PREFIX}${convId}:meta`, JSON.stringify(meta));
};

export const updatePriority = async (
  convId: string,
  priority: TicketPriority
): Promise<TicketMeta | null> => {
  const meta = await getTicketMeta(convId);
  if (!meta) return null;

  meta.priority = priority;
  meta.updatedAt = Date.now();
  await setTicketMeta(convId, meta);
  return meta;
};

export const updateAssignment = async (
  convId: string,
  modName: string | null
): Promise<TicketMeta | null> => {
  const meta = await getTicketMeta(convId);
  if (!meta) return null;

  if (meta.assignedTo) {
    const oldKey = `${ASSIGNED_INDEX_PREFIX}${meta.assignedTo}`;
    await redis.hDel(oldKey, [convId]);
  }

  meta.assignedTo = modName;
  meta.updatedAt = Date.now();

  if (modName) {
    const newKey = `${ASSIGNED_INDEX_PREFIX}${modName}`;
    await redis.hSet(newKey, { [convId]: '1' });
  }

  await setTicketMeta(convId, meta);
  return meta;
};

export const updateStatus = async (
  convId: string,
  status: TicketStatus
): Promise<TicketMeta | null> => {
  const meta = await getTicketMeta(convId);
  if (!meta) return null;

  const oldKey = `${STATUS_INDEX_PREFIX}${meta.status}`;
  await redis.hDel(oldKey, [convId]);

  meta.status = status;
  meta.updatedAt = Date.now();

  const newKey = `${STATUS_INDEX_PREFIX}${status}`;
  await redis.hSet(newKey, { [convId]: '1' });

  await setTicketMeta(convId, meta);
  return meta;
};

export const getTicketsByStatus = async (
  status: TicketStatus
): Promise<string[]> => {
  const key = `${STATUS_INDEX_PREFIX}${status}`;
  return await redis.hKeys(key);
};

export const getTicketsByAssignee = async (
  modName: string
): Promise<string[]> => {
  const key = `${ASSIGNED_INDEX_PREFIX}${modName}`;
  return await redis.hKeys(key);
};

export const computeSlaInfo = (meta: TicketMeta): SlaInfo => {
  const timeOpenMs = Date.now() - meta.createdAt;
  const thresholdMs = SLA_THRESHOLDS[meta.priority];
  return { timeOpenMs, breached: timeOpenMs > thresholdMs, thresholdMs };
};

export const ensureTicketMeta = async (convId: string): Promise<TicketMeta> => {
  const existing = await getTicketMeta(convId);
  if (existing) {
    await redis.hSet(ALL_INDEX_KEY, { [convId]: '1' });
    return existing;
  }

  const now = Date.now();
  const meta: TicketMeta = {
    assignedTo: null,
    status: 'open',
    priority: 'normal',
    tags: [],
    lastReplyDate: now,
    createdAt: now,
    updatedAt: now,
  };

  await setTicketMeta(convId, meta);
  await redis.hSet(`${STATUS_INDEX_PREFIX}open`, { [convId]: '1' });
  await redis.hSet(ALL_INDEX_KEY, { [convId]: '1' });

  return meta;
};

export const getAllConversationIds = async (): Promise<string[]> => {
  return await redis.hKeys(ALL_INDEX_KEY);
};

export const updateLastReplyDate = async (
  convId: string
): Promise<TicketMeta | null> => {
  const meta = await getTicketMeta(convId);
  if (!meta) return null;
  meta.lastReplyDate = Date.now();
  meta.updatedAt = Date.now();
  await setTicketMeta(convId, meta);
  return meta;
};

export const computeTicketStats = async (): Promise<TicketStats> => {
  let ids = await getAllConversationIds();

  if (ids.length === 0) {
    const statusSets = await Promise.all(
      (
        ['open', 'in_progress', 'waiting_user', 'resolved'] as TicketStatus[]
      ).map((s) => redis.hKeys(`${STATUS_INDEX_PREFIX}${s}`))
    );
    ids = [...new Set(statusSets.flat())];
  }

  const metas = await Promise.all(ids.map((id) => getTicketMeta(id)));
  const validMetas = metas.filter((m): m is TicketMeta => m !== null);

  const total = validMetas.length;
  const byStatus: Record<TicketStatus, number> = {
    open: 0,
    in_progress: 0,
    waiting_user: 0,
    resolved: 0,
  };
  const byPriority: Record<TicketPriority, number> = {
    low: 0,
    normal: 0,
    urgent: 0,
  };

  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const todayStart = now - (now % dayMs);
  const weekStart = todayStart - new Date().getDay() * dayMs;

  let resolvedToday = 0;
  let resolvedThisWeek = 0;
  let totalResolutionTime = 0;
  let resolutionCount = 0;

  for (const m of validMetas) {
    byStatus[m.status]++;
    byPriority[m.priority]++;

    if (m.status === 'resolved') {
      const resolvedAt = m.updatedAt;
      if (resolvedAt >= todayStart) resolvedToday++;
      if (resolvedAt >= weekStart) resolvedThisWeek++;
      totalResolutionTime += resolvedAt - m.createdAt;
      resolutionCount++;
    }
  }

  const avgResolutionTimeMs =
    resolutionCount > 0 ? totalResolutionTime / resolutionCount : 0;

  const modCounts = new Map<string, number>();
  for (const m of validMetas) {
    if (m.assignedTo) {
      modCounts.set(m.assignedTo, (modCounts.get(m.assignedTo) ?? 0) + 1);
    }
  }

  const busiestMods = [...modCounts.entries()]
    .map(([modName, ticketCount]) => ({ modName, ticketCount }))
    .sort((a, b) => b.ticketCount - a.ticketCount)
    .slice(0, 10);

  return {
    total,
    byStatus,
    byPriority,
    resolvedToday,
    resolvedThisWeek,
    busiestMods,
    avgResolutionTimeMs,
  };
};

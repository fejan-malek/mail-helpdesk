import { redis } from '@devvit/web/server';
import type { TicketMeta, TicketStatus, TicketPriority } from '../../shared/api';

const META_PREFIX = 'conversation:';
const STATUS_INDEX_PREFIX = 'index:status:';
const ASSIGNED_INDEX_PREFIX = 'index:assigned:';

export const getTicketMeta = async (convId: string): Promise<TicketMeta | null> => {
  const raw = await redis.get(`${META_PREFIX}${convId}:meta`);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as TicketMeta;
  } catch {
    return null;
  }
};

export const setTicketMeta = async (convId: string, meta: TicketMeta): Promise<void> => {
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

export const getTicketsByStatus = async (status: TicketStatus): Promise<string[]> => {
  const key = `${STATUS_INDEX_PREFIX}${status}`;
  return await redis.hKeys(key);
};

export const getTicketsByAssignee = async (modName: string): Promise<string[]> => {
  const key = `${ASSIGNED_INDEX_PREFIX}${modName}`;
  return await redis.hKeys(key);
};

export const ensureTicketMeta = async (convId: string): Promise<TicketMeta> => {
  const existing = await getTicketMeta(convId);
  if (existing) return existing;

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

  return meta;
};

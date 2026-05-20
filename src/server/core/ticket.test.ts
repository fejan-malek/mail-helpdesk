import { describe, it, expect, vi, beforeEach } from 'vitest';
import { 
  ensureTicketMeta, 
  getTicketMeta, 
  updateStatus, 
  computeSlaInfo 
} from './ticket';
import { redis } from '@devvit/web/server';

vi.mock('@devvit/web/server', () => ({
  redis: {
    get: vi.fn(),
    set: vi.fn(),
    hDel: vi.fn(),
    hSet: vi.fn(),
    hKeys: vi.fn(),
  },
}));

describe('ticket core helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('ensureTicketMeta', () => {
    it('should create new meta if none exists', async () => {
      vi.mocked(redis.get).mockResolvedValue(null);
      
      const convId = 't4_123';
      const meta = await ensureTicketMeta(convId);
      
      expect(meta.status).toBe('open');
      expect(meta.priority).toBe('normal');
      expect(redis.set).toHaveBeenCalled();
      expect(redis.hSet).toHaveBeenCalledWith('index:all', { [convId]: '1' });
    });

    it('should return existing meta if it exists', async () => {
      const existing = {
        status: 'in_progress',
        priority: 'urgent',
        createdAt: 1000,
        updatedAt: 1000,
      };
      vi.mocked(redis.get).mockResolvedValue(JSON.stringify(existing));
      
      const meta = await ensureTicketMeta('t4_123');
      expect(meta.status).toBe('in_progress');
      expect(redis.set).not.toHaveBeenCalled();
    });
  });

  describe('updateStatus', () => {
    it('should update status and move index', async () => {
      const existing = {
        status: 'open',
        priority: 'normal',
        createdAt: 1000,
        updatedAt: 1000,
      };
      vi.mocked(redis.get).mockResolvedValue(JSON.stringify(existing));
      
      const convId = 't4_123';
      const updated = await updateStatus(convId, 'resolved');
      
      expect(updated?.status).toBe('resolved');
      expect(redis.hDel).toHaveBeenCalledWith('index:status:open', [convId]);
      expect(redis.hSet).toHaveBeenCalledWith('index:status:resolved', { [convId]: '1' });
    });
  });

  describe('computeSlaInfo', () => {
    it('should detect breached SLA for urgent tickets', () => {
      const now = Date.now();
      const meta: any = {
        priority: 'urgent',
        createdAt: now - (5 * 60 * 60 * 1000), // 5 hours ago (threshold is 4h)
      };
      
      const sla = computeSlaInfo(meta);
      expect(sla.breached).toBe(true);
    });

    it('should not detect breach for normal tickets under 24h', () => {
      const now = Date.now();
      const meta: any = {
        priority: 'normal',
        createdAt: now - (20 * 60 * 60 * 1000), // 20 hours ago
      };
      
      const sla = computeSlaInfo(meta);
      expect(sla.breached).toBe(false);
    });
  });
});

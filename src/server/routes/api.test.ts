import { describe, it, expect, vi, beforeEach } from 'vitest';
import { api } from './api';

vi.mock('../core/modmail', () => ({
  getConversations: vi.fn().mockResolvedValue({ conversations: [] }),
  getConversation: vi.fn().mockResolvedValue({ conversation: {}, messages: [] }),
}));

vi.mock('../core/ticket', () => ({
  ensureTicketMeta: vi.fn().mockResolvedValue({ status: 'open', priority: 'normal', createdAt: Date.now() }),
  computeSlaInfo: vi.fn().mockReturnValue({ timeOpenMs: 0, breached: false }),
  computeTicketStats: vi.fn().mockResolvedValue({ total: 0 }),
}));

describe('API routes', () => {
  it('GET /conversations should return conversations list', async () => {
    const res = await api.request('/conversations');
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('conversations');
  });

  it('GET /stats should return stats', async () => {
    const res = await api.request('/stats');
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body).toHaveProperty('stats');
  });

  it('GET /me should return current user', async () => {
    // Note: context.username is mocked in src/test/setup.ts
    const res = await api.request('/me');
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.username).toBe('test-mod');
  });
});

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { getConversations, getConversation } from './modmail';
import { reddit } from '@devvit/web/server';

vi.mock('@devvit/web/server', () => ({
  reddit: {
    modMail: {
      getConversations: vi.fn(),
      getConversation: vi.fn(),
    },
  },
}));

describe('modmail core helpers', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('getConversations', () => {
    it('should fetch and format conversations', async () => {
      const mockResult = {
        conversationIds: ['conv1'],
        conversations: {
          conv1: {
            subject: 'Test Subject',
            participant: { name: 'user1' },
            state: 'open',
            lastUpdated: '2026-05-18T20:00:00Z',
            isHighlighted: false,
            isAuto: false,
            numMessages: 2,
          },
        },
      };
      vi.mocked(reddit.modMail.getConversations).mockResolvedValue(mockResult as any);

      const result = await getConversations();
      
      expect(result.conversations).toHaveLength(1);
      expect(result.conversations[0]?.id).toBe('conv1');
      expect(result.conversations[0]?.subject).toBe('Test Subject');
      expect(result.conversations[0]?.participant).toBe('user1');
    });
  });

  describe('getConversation', () => {
    it('should fetch and format a single conversation with messages', async () => {
      const mockResult = {
        conversation: {
          subject: 'Thread',
          participant: { name: 'user2' },
          messages: {
            msg1: {
              author: { name: 'user2' },
              body: 'Hello',
              date: '2026-05-18T21:00:00Z',
              isInternal: false,
            },
          },
        },
      };
      vi.mocked(reddit.modMail.getConversation).mockResolvedValue(mockResult as any);

      const result = await getConversation('conv2');
      
      expect(result.conversation.subject).toBe('Thread');
      expect(result.messages).toHaveLength(1);
      expect(result.messages[0]?.body).toBe('Hello');
      expect(result.messages[0]?.author).toBe('user2');
    });
  });
});

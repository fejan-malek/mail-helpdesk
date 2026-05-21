import * as matchers from '@testing-library/jest-dom/matchers';
import { expect, vi } from 'vitest';

expect.extend(matchers);

// Mock Devvit globals if necessary
vi.mock('@devvit/web/server', () => ({
  redis: {
    get: vi.fn(),
    set: vi.fn(),
    hDel: vi.fn(),
    hSet: vi.fn(),
    hKeys: vi.fn(),
  },
  reddit: {
    modMail: {
      getConversations: vi.fn(),
      getConversation: vi.fn(),
      reply: vi.fn(),
      archiveConversation: vi.fn(),
      unarchiveConversation: vi.fn(),
      highlightConversation: vi.fn(),
      muteConversation: vi.fn(),
    },
    getModNotes: vi.fn(),
    getCommentsAndPostsByUser: vi.fn(),
    getModerationLog: vi.fn(),
  },
  context: {
    subredditName: 'test-subreddit',
    username: 'test-mod',
  },
}));

vi.mock('@devvit/web/client', () => ({
  showToast: vi.fn(),
}));

import { reddit } from '@devvit/web/server';
import type { MessageData, ConversationStateFilter } from '@devvit/reddit';
import type { ConversationSummary, Message } from '../../shared/api';

interface GetConversationsParams {
  subreddits?: string[];
  state?: string;
  sort?: string;
  limit?: number;
  after?: string;
}

interface ConversationsResult {
  conversations: ConversationSummary[];
  conversationIds: string[];
}

export const getConversations = async (
  params: GetConversationsParams = {}
): Promise<ConversationsResult> => {
  const result = await reddit.modMail.getConversations({
    after: params.after,
    subreddits: params.subreddits,
    limit: params.limit ?? 25,
    sort: params.sort as 'recent' | 'mod' | 'user' | 'unread',
    state: params.state as ConversationStateFilter,
  });

  const conversations: ConversationSummary[] = (
    result.conversationIds ?? []
  ).map((id: string) => {
    const conv = result.conversations[id];
    return {
      id,
      subject: conv?.subject ?? '',
      participant: conv?.participant?.name ?? '',
      state: conv?.state ?? '',
      lastUpdated: new Date(conv?.lastUpdated ?? 0).getTime(),
      isHighlighted: conv?.isHighlighted ?? false,
      isAuto: conv?.isAuto ?? false,
      numMessages: conv?.numMessages ?? 0,
    };
  });

  return { conversations, conversationIds: result.conversationIds ?? [] };
};

export const getConversation = async (
  convId: string
): Promise<{ conversation: ConversationSummary; messages: Message[] }> => {
  let result;
  try {
    result = await reddit.modMail.getConversation({
      conversationId: convId,
      markRead: false,
    });
  } catch (err) {
    console.error('getConversation Reddit API error:', err);
    throw err;
  }

  const conv = result?.conversation;

  const conversation: ConversationSummary = {
    id: convId,
    subject: conv?.subject ?? '',
    participant: conv?.participant?.name ?? '',
    state: String(conv?.state ?? ''),
    lastUpdated: conv?.lastUpdated ? new Date(conv.lastUpdated).getTime() : 0,
    isHighlighted: conv?.isHighlighted ?? false,
    isAuto: conv?.isAuto ?? false,
    numMessages: conv?.numMessages ?? 0,
  };

  const rawMessages = conv?.messages ?? {};
  const messages: Message[] = Object.entries(rawMessages).map(
    ([msgId, msg]) => {
      const m = msg as MessageData;
      const author =
        typeof m.author === 'object' && m.author !== null
          ? 'name' in m.author && typeof m.author.name === 'string'
            ? m.author.name
            : 'unknown'
          : typeof m.author === 'string'
            ? m.author
            : 'unknown';
      return {
        id: msgId,
        author,
        body: typeof m.body === 'string' ? m.body : String(m.body ?? ''),
        date: m.date ? new Date(m.date).getTime() : 0,
        isInternal: m.isInternal ?? false,
      };
    }
  );

  return { conversation, messages };
};

export const replyToConversation = async (
  convId: string,
  body: string,
  isInternal: boolean = false
): Promise<void> => {
  await reddit.modMail.reply({
    conversationId: convId,
    body,
    isAuthorHidden: isInternal,
    isInternal,
  });
};

export const archiveConversation = async (convId: string): Promise<void> => {
  await reddit.modMail.archiveConversation(convId);
};

export const unarchiveConversation = async (convId: string): Promise<void> => {
  await reddit.modMail.unarchiveConversation(convId);
};

export const highlightConversation = async (convId: string): Promise<void> => {
  await reddit.modMail.highlightConversation(convId);
};

export const muteUser = async (convId: string): Promise<void> => {
  await reddit.modMail.muteConversation({
    conversationId: convId,
    numHours: 72,
  });
};

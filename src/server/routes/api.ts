import { Hono } from 'hono';
import { context, reddit } from '@devvit/web/server';
import {
  getConversations,
  getConversation,
  replyToConversation,
  archiveConversation,
  unarchiveConversation,
  muteUser,
} from '../core/modmail';
import {
  getTicketMeta,
  updateAssignment,
  updateStatus,
  updatePriority,
  ensureTicketMeta,
  computeSlaInfo,
  computeTicketStats,
  updateLastReplyDate,
} from '../core/ticket';
import type {
  TicketStatus,
  TicketPriority,
  ErrorResponse,
} from '../../shared/api';

export const api = new Hono();

api.get('/conversations', async (c) => {
  try {
    const state = c.req.query('state') ?? 'all';
    const sort = c.req.query('sort') ?? 'recent';

    const { conversations } = await getConversations({
      state,
      sort,
    });

    const enriched = await Promise.all(
      conversations.map(async (conv) => {
        const meta = await ensureTicketMeta(conv.id);
        const sla = computeSlaInfo(meta);
        return { ...conv, meta, sla };
      })
    );

    return c.json({ conversations: enriched });
  } catch (error) {
    console.error('Failed to fetch conversations:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Failed to fetch conversations' },
      500
    );
  }
});

api.get('/conversations/:id/messages', async (c) => {
  try {
    const id = c.req.param('id');
    const [result, meta] = await Promise.all([
      getConversation(id),
      ensureTicketMeta(id),
    ]);

    const sla = computeSlaInfo(meta);

    return c.json({
      conversation: result.conversation,
      messages: result.messages,
      meta,
      sla,
    });
  } catch (error) {
    console.error('Failed to fetch conversation:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Failed to fetch conversation' },
      500
    );
  }
});

api.post('/conversations/:id/assign', async (c) => {
  try {
    const id = c.req.param('id');
    const { modName } = await c.req.json<{ modName: string | null }>();

    const meta = await updateAssignment(id, modName);
    if (!meta) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'Conversation not found' },
        404
      );
    }

    return c.json({ convId: id, assignedTo: meta.assignedTo });
  } catch (error) {
    console.error('Failed to assign:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Failed to assign moderator' },
      500
    );
  }
});

api.post('/conversations/:id/status', async (c) => {
  try {
    const id = c.req.param('id');
    const { status } = await c.req.json<{ status: TicketStatus }>();

    const meta = await updateStatus(id, status);
    if (!meta) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'Conversation not found' },
        404
      );
    }

    if (status === 'resolved') {
      await archiveConversation(id).catch(() => {});
    }

    return c.json({ convId: id, status: meta.status });
  } catch (error) {
    console.error('Failed to update status:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Failed to update status' },
      500
    );
  }
});

api.post('/conversations/:id/priority', async (c) => {
  try {
    const id = c.req.param('id');
    const { priority } = await c.req.json<{ priority: TicketPriority }>();

    const meta = await updatePriority(id, priority);
    if (!meta) {
      return c.json<ErrorResponse>(
        { status: 'error', message: 'Conversation not found' },
        404
      );
    }

    return c.json({ convId: id, priority: meta.priority });
  } catch (error) {
    console.error('Failed to update priority:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Failed to update priority' },
      500
    );
  }
});

api.post('/conversations/:id/reply', async (c) => {
  try {
    const id = c.req.param('id');
    const { body, isInternal } = await c.req.json<{
      body: string;
      isInternal?: boolean;
    }>();

    // Unarchive first so archived/resolved conversations accept replies
    await unarchiveConversation(id).catch(() => {});

    await replyToConversation(id, body, isInternal ?? false);

    const meta = await getTicketMeta(id);
    if (meta) {
      if (meta.status === 'resolved') {
        await updateStatus(id, 'open');
      }
      await updateLastReplyDate(id);
    }

    return c.json({ status: 'success' });
  } catch (error) {
    console.error('Failed to reply:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Failed to send reply' },
      500
    );
  }
});

api.post('/conversations/:id/archive', async (c) => {
  try {
    const id = c.req.param('id');
    await archiveConversation(id);
    await updateStatus(id, 'resolved');
    return c.json({ status: 'success', convId: id });
  } catch (error) {
    console.error('Failed to archive:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Failed to archive conversation' },
      500
    );
  }
});

api.post('/conversations/:id/mute', async (c) => {
  try {
    const id = c.req.param('id');
    await muteUser(id);
    return c.json({ status: 'success', convId: id });
  } catch (error) {
    console.error('Failed to mute:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Failed to mute conversation' },
      500
    );
  }
});

api.get('/me', async (c) => {
  try {
    return c.json({ username: context.username || null });
  } catch (error) {
    console.error('Failed to get current user:', error);
    return c.json({ username: null });
  }
});

api.get('/stats', async (c) => {
  try {
    const stats = await computeTicketStats();
    return c.json({ stats });
  } catch (error) {
    console.error('Failed to compute stats:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Failed to compute stats' },
      500
    );
  }
});

api.get('/user-context/:username', async (c) => {
  try {
    const username = c.req.param('username');

    const [modNotesResult, overviewResult, modLogResult] =
      await Promise.allSettled([
        reddit
          .getModNotes({
            subreddit: context.subredditName,
            user: username,
            limit: 10,
          })
          .all(),
        reddit
          .getCommentsAndPostsByUser({
            username,
            sort: 'new',
            limit: 5,
          })
          .all(),
        reddit
          .getModerationLog({
            subredditName: context.subredditName,
            moderatorUsernames: [username],
            limit: 5,
          })
          .all(),
      ]);

    const modNotes =
      modNotesResult.status === 'fulfilled' ? modNotesResult.value : [];
    const recentPosts =
      overviewResult.status === 'fulfilled' ? overviewResult.value : [];
    const modLogEntries =
      modLogResult.status === 'fulfilled' ? modLogResult.value : [];

    return c.json({
      context: {
        username,
        modNotes,
        recentPosts,
        modLogEntries,
      },
    });
  } catch (error) {
    console.error('Failed to fetch user context:', error);
    return c.json<ErrorResponse>(
      { status: 'error', message: 'Failed to fetch user context' },
      500
    );
  }
});

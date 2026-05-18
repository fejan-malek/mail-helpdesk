import { Hono } from 'hono';
import type {
  OnAppInstallRequest,
  OnModMailRequest,
  TriggerResponse,
} from '@devvit/web/shared';
import { createPost } from '../core/post';
import {
  ensureTicketMeta,
  updateStatus,
  getTicketMeta,
  updateLastReplyDate,
} from '../core/ticket';

export const triggers = new Hono();

triggers.post('/on-app-install', async (c) => {
  try {
    const input = await c.req.json<OnAppInstallRequest>();
    await createPost();

    return c.json<TriggerResponse>(
      {
        status: 'success',
        message: `Helpdesk post created (trigger: ${input.type})`,
      },
      200
    );
  } catch (error) {
    console.error('Error on app install:', error);
    return c.json<TriggerResponse>(
      {
        status: 'error',
        message: 'Failed to create helpdesk post',
      },
      400
    );
  }
});

triggers.post('/on-mod-mail', async (c) => {
  try {
    const input = await c.req.json<OnModMailRequest>();
    const convId = input.conversationId;
    const { messageAuthorType, conversationState } = input;

    if (convId) {
      await ensureTicketMeta(convId);

      const messageType = messageAuthorType ?? '';
      const state = conversationState ?? '';

      if (messageType === 'participant_user') {
        const meta = await getTicketMeta(convId);
        if (meta && meta.status === 'resolved') {
          await updateStatus(convId, 'open');
          console.log(`Auto-reopened conversation ${convId} (user replied)`);
        }
        await updateLastReplyDate(convId);
      }

      if (state === 'archived') {
        const meta = await getTicketMeta(convId);
        if (meta && meta.status !== 'resolved') {
          await updateStatus(convId, 'resolved');
          console.log(
            `Auto-resolved conversation ${convId} (archived from Reddit UI)`
          );
        }
      }

      console.log(`Processed ModMail event for conversation ${convId}`);
    }

    return c.json<TriggerResponse>(
      {
        status: 'success',
        message: convId
          ? `Processed ModMail for ${convId}`
          : 'No conversation ID in event',
      },
      200
    );
  } catch (error) {
    console.error('Error handling ModMail event:', error);
    return c.json<TriggerResponse>(
      {
        status: 'error',
        message: 'Failed to process ModMail event',
      },
      400
    );
  }
});

import { Hono } from 'hono';
import type {
  OnAppInstallRequest,
  OnModMailRequest,
  TriggerResponse,
} from '@devvit/web/shared';
import { createPost } from '../core/post';
import { ensureTicketMeta } from '../core/ticket';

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

    if (convId) {
      await ensureTicketMeta(convId);
      console.log(`Auto-created ticket meta for conversation ${convId}`);
    }

    return c.json<TriggerResponse>(
      {
        status: 'success',
        message: convId
          ? `Ticket meta created for ${convId}`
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

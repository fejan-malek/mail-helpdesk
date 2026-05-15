You are building a ModMail Helpdesk — a Devvit web app that layers assignment, custom status, priority, and user context on top of Reddit's native ModMail system. High-volume subreddits lose tickets because ModMail has no ownership, workflow, or SLA tracking.

## Tech Stack

- **Frontend**: React 19, Tailwind CSS 4, Vite
- **Backend**: Node.js v22 serverless environment (Devvit), Hono, TRPC
- **Communication**: tRPC v11 for end-to-end type safety
- **Persistence**: Redis (via `@devvit/web/server` — key-value only, no sets/sorted sets; implement indexes manually)

## Layout & Architecture

- `/src/server`: **Backend Code**. Runs in Devvit's secure serverless environment.
  - `index.ts`: Main Hono app entry point.
  - `routes/api.ts`: Hono API endpoints (get/assign/conversations, etc.)
  - `routes/menu.ts`: Menu item handlers
  - `routes/forms.ts`: Form submit handlers
  - `routes/triggers.ts`: Event triggers (onAppInstall, ModMail events)
  - `core/`: Business logic helpers (Redis helpers, ModMail API wrappers)
- `/src/client`: **Frontend Code**. Runs inside an iFrame on reddit.com.
  - `game.tsx`: Main React entry point (Expanded View — full dashboard).
  - `splash.tsx`: Initial React entry point (Inline View).
- `/src/shared`: **Shared Code** between client and server (`api.ts` — type definitions).

## Data Model — Redis Keys

### Ticket Metadata (per conversation)
```
conversation:{convId}:meta → {
  assignedTo: string | null,   // moderator username
  status: 'open' | 'in_progress' | 'waiting_user' | 'resolved',
  priority: 'low' | 'normal' | 'urgent',
  tags: string[],
  lastReplyDate: number,
  createdAt: number,
  updatedAt: number
}
```

### Indexes (manually managed, Redis strings/sets not available — use key schemas)
```
index:assigned:{modUsername}:{convId} → '1'         // convs assigned to a mod
index:status:{status}:{convId} → '1'                 // convs by status
index:activity                                 // sorted set emulation via individual keys + scan
```

### Helper functions (in `core/ticket.ts`)
- `getTicketMeta(convId)` / `setTicketMeta(convId, meta)`
- `updateAssignment(convId, modName)` — updates meta + index keys
- `updateStatus(convId, status)` — updates meta + index keys
- `getTicketsByStatus(status)` — scans index keys to resolve conv IDs

## Reddit ModMail API Reference

All OAuth2 endpoints under `https://oauth.reddit.com/api/mod/conversations`. Devvit's `context.reddit.modMail` wraps these.

### Endpoints Used
| Action | Endpoint | Devvit Method |
|--------|----------|---------------|
| List conversations | GET `/api/mod/conversations` | `modMail.getConversations({entity, state, sort, limit})` |
| Read conversation | GET `/api/mod/conversations/{id}` | `modMail.getConversation(id)` |
| Reply / Internal note | POST `/api/mod/conversations/{id}` | `modMail.reply({conversationId, body, isAuthorHidden})` |
| Archive | PUT `/api/mod/conversations/{id}/archive` | `modMail.archive(convId)` |
| Unarchive | DELETE `/api/mod/conversations/{id}/archive` | `modMail.unarchive(convId)` |
| Highlight | PUT `/api/mod/conversations/{id}/highlight` | `modMail.highlight(convId)` |
| Mute user | POST `/api/mod/conversations/{id}/mute` | `modMail.mute(convId)` |
| Bulk read | POST `/api/mod/conversations/bulk/read` | `modMail.bulkRead(convIds)` |

### User Context (Sidebar Panel)
- **Mod Notes**: `reddit.modNotes.getRecentNotes(subreddit, username)` (scope: `modnote`)
- **User Posts**: `reddit.getUserOverview(username, {limit: 5, subreddit})` or traditional `/user/{username}/submitted`
- **Mod Log**: `reddit.getModLog({subreddit, moderator: username, limit: 5})` (scope: `modlog`)

## Problem Domain — Why This App Exists

Native ModMail lacks:
1. **Ownership** — No assignee; multiple mods may reply, none feels responsible
2. **Workflow** — Only New/InProgress/Archived states; no "Waiting on User" or "Resolved"
3. **Enriched context** — Ban reasons, mod notes, past actions aren't shown alongside the ticket
4. **Search/filter** — No "assigned to me" or "urgent" filtering
5. **SLA tracking** — No visibility into how long tickets have been open

**Our solution**: A metadata layer in Redis that maps conversation IDs to custom fields (assignee, status, priority, tags) + a React dashboard for the mod team.

## Frontend

### Rules
- Instead of `window.location` or `window.assign`, use `navigateTo` from `@devvit/web/client`
- Instead of `window.alert`, use `showToast` or `showForm` from `@devvit/web/client`
- To switch from splash (inline) to game (full-page), use `requestExpandedMode(event, 'game')`

### Limitations
- File downloads: Use clipboard API with `showToast` to confirm
- Geolocation, camera, microphone, notifications: No alternatives
- Inline script tags inside HTML: Use separate ts/js file
- No complex CSS — Tailwind utility classes only, Devvit iFrame has constraints

## Commands

- `npm run dev`: Start dev server + `devvit playtest`
- `npm run type-check`: TypeScript type checking
- `npm run lint`: ESLint
- `npm run test -- my-file-name`: Run tests isolated to a file
- `npm run deploy`: type-check + lint + `devvit upload`
- `npm run build`: Vite build

## Code Style

- Prefer type aliases over interfaces
- Prefer named exports over default exports
- Never cast TypeScript types
- Shared types go in `/src/shared/api.ts`

## Global Rules

- Do NOT use `@devvit/public-api` — this project is configured for Devvit web only
- Whenever adding a new menu item action, add the mapping to `devvit.json`
- Use `context.reddit.modMail.*` for all ModMail API calls (Devvit handles OAuth)
- All custom ticket metadata lives in Redis, keyed by `conversation:{convId}:meta`
- After changing status to "resolved", sync Reddit's archive state via `modMail.archive(convId)`
- ModMail triggers (`onModMail` event) can auto-create Redis meta entries for new conversations

Docs: https://developers.reddit.com/docs/llms.txt

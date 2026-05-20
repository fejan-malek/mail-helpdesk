# ModMail Helpdesk — Milestones

## Phase 1 — Foundation & API Integration

**Goal**: Replace the counter scaffold with real ModMail data flowing through the app.

- [x] 1.1 Strip counter boilerplate from `src/server/routes/api.ts`, `src/server/core/post.ts`, `src/shared/api.ts`, `src/client/game.tsx`, `src/client/splash.tsx`
- [x] 1.2 Create `src/server/core/ticket.ts` — Redis helpers: `getTicketMeta`, `setTicketMeta`, `getTicketsByStatus`, `updateAssignment`, `updateStatus`
- [x] 1.3 Create `src/server/core/modmail.ts` — wrappers around `context.reddit.modMail.*` for fetching conversations, reading messages, replying
- [x] 1.4 Define shared types in `src/shared/api.ts`: `TicketMeta`, `ConversationWithMeta`, `UserContext`
- [x] 1.5 Wire up `/api/conversations` endpoint — fetches active conversations from Reddit, merges Redis metadata, returns enriched list
- [x] 1.6 Wire up `/api/conversations/:id/messages` endpoint — fetches full conversation with messages
- [x] 1.7 Wire up `/api/conversations/:id/assign` and `/api/conversations/:id/status` endpoints
- [x] 1.8 Wire up `/api/user-context/:username` endpoint — returns mod notes, recent posts, mod log entries
- [x] 1.9 Register new menu item "ModMail Helpdesk" in `devvit.json`, wire in `src/server/routes/menu.ts`
- [x] 1.10 Add ModMail trigger in `src/server/routes/triggers.ts` — auto-create Redis meta on new conversation

**Checkpoint**: `npm run type-check && npm run lint` passes. `devvit playtest` shows the menu item and loads conversation data.

---

## Phase 2 — Dashboard UI

**Goal**: Build the main dashboard view showing a table/filterable list of tickets.

- [x] 2.1 Create `src/client/components/Dashboard.tsx` — top-level layout (header, filters, ticket list)
- [x] 2.2 Create `src/client/components/TicketTable.tsx` — table with columns: Subject, Participant, Last Activity, Assignee, Status, Priority
- [x] 2.3 Create `src/client/components/AssigneeSelect.tsx` — dropdown to change assignee, calls `/api/conversations/:id/assign`
- [x] 2.4 Create `src/client/components/StatusBadge.tsx` — colored badge for status (Open=blue, In Progress=yellow, Waiting on User=orange, Resolved=green)
- [x] 2.5 Create `src/client/components/FilterBar.tsx` — filters by status, assignee, priority
- [x] 2.6 Create `src/client/hooks/useConversations.ts` — fetches from `/api/conversations`, handles loading/error/refresh
- [x] 2.7 Update `game.tsx` to render `<Dashboard />` instead of the counter UI
- [x] 2.8 Add polling or manual refresh button to keep dashboard up-to-date

**Checkpoint**: Dashboard shows real conversations from a test subreddit with assign/status working.

---

## Phase 3 — Ticket Detail & Reply

**Goal**: Click into a conversation to see the message thread, reply, and use the user context panel.

- [x] 3.1 Create `src/client/components/TicketDetail.tsx` — full view of conversation messages
- [x] 3.2 Create `src/client/components/MessageList.tsx` — renders message thread (user messages vs mod notes styled differently)
- [x] 3.3 Create `src/client/components/ReplyBox.tsx` — text input + send button, calls `/api/conversations/:id/reply`
- [x] 3.4 Create `src/client/components/UserContextPanel.tsx` — sidebar showing mod notes, recent posts, mod log for the participant
- [x] 3.5 Create `src/client/components/TicketActions.tsx` — change status, assign, archive, mute buttons
- [x] 3.6 Wire up reply endpoint in `src/server/routes/api.ts` — posts message via `modMail.reply()`
- [x] 3.7 Wire up archive/mute endpoints — syncs Reddit state + updates Redis meta

**Checkpoint**: Full ticket workflow — open dashboard, click a ticket, read messages, view user history, reply, change status.

---

## Phase 4 — Automation & Sync

**Goal**: Real-time updates and automatic metadata management.

- [x] 4.1 Implement `onModMail` trigger (`src/server/routes/triggers.ts`) — on new conversation, create default meta (status: open, priority: normal)
- [x] 4.2 On new user message in an existing conversation, auto-reopen if status was "resolved" (set to "open")
- [x] 4.3 On archive from Reddit native UI, sync status to "resolved" in Redis
- [x] 4.4 Add SLA tracking — compute "time open" from `createdAt`, highlight tickets exceeding threshold
- [x] 4.5 Add weekly/daily stats endpoint — resolved count, avg response time, busiest mods

**Checkpoint**: Tickets auto-create on incoming ModMail. Status syncs bidirectionally.

---

## Phase 5 — Polish & Canned Replies

**Goal**: Productivity features that make the helpdesk faster than native ModMail.

- [x] 5.1 Create `src/client/components/CannedReplies.tsx` — dropdown of pre-written responses, inserts into reply box
- [x] 5.2 Create `src/client/components/QuickFilters.tsx` — one-click filters: "My Tickets", "Unassigned", "Urgent"
- [x] 5.3 Add search-by-subject or search-by-user input in FilterBar
- [x] 5.4 Add keyboard shortcuts (e.g., `A`=assign to self, `R`=reply, `1-4`=set status)
- [x] 5.5 Design pass — consistent spacing, responsive layout, dark mode support
- [x] 5.6 Create `src/client/components/EmptyState.tsx` — shown when no tickets match filters

**Checkpoint**: Feature-complete helpdesk that a mod team would prefer over native ModMail.

---

## Phase 6 — Testing & Deployment

**Goal**: Ship to a production subreddit.

- [x] 6.1 Write server-side tests for core helpers (`ticket.ts`, `modmail.ts`)
- [x] 6.2 Write integration tests for API endpoints
- [x] 6.3 Write frontend tests for key components (Dashboard, TicketTable, FilterBar)
- [ ] 6.4 Run `npm run deploy` and install on a private test subreddit
- [ ] 6.5 Dogfood with a small mod team for 1 week, collect feedback
- [ ] 6.6 Address bugs and UX friction from dogfooding
- [x] 6.7 Update `devvit.json` with final menu labels, scopes, and permissions
- [ ] 6.8 `devvit publish` for public or targeted subreddit deployment

**Checkpoint**: App is live and actively used by a mod team. All tests green.

- [ ] Core features for submission:
- [ ] A ModMenu entry that opens your dashboard inside Reddit’s mod tools.
- [ ] Dashboard that lists active ModMail conversations with assignee dropdown and status selector.
- [ ] A detail view that shows the full conversation and lets you reply as mod.
- [ ] A side panel with user’s recent mod notes (via Devvit’s modNotes API).
- [ ] Data persistence in Redis so assignments/status survive refreshes.

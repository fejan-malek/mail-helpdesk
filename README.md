# ModMail Helpdesk

> **Efficiency & Clarity for Reddit Moderators.**

![ModMail Helpdesk Banner](./public/thumbnail.png)

## Overview

**ModMail Helpdesk** is a comprehensive ticket management system built directly on the Reddit Developer Platform (Devvit). It transforms the standard Reddit ModMail experience into a professional helpdesk interface, enabling moderator teams to collaborate effectively, track ticket statuses, and provide faster, more consistent support to their community members.

---

## The Problem: ModMail at Scale

Native Reddit ModMail works well for small communities, but for high-volume subreddits (1M+ members), it presents several critical challenges:

1.  **Lack of Ownership**: There is no native "Assignee" field. In large teams, multiple mods might start replying to the same user, or worse, everyone assumes someone else is handling it.
2.  **Binary State (Archive/Unarchive)**: Native ModMail only has two states. High-traffic subs need a middle ground—tracking tickets that are "In Progress" or "Waiting on User Information."
3.  **Missing Context**: Moderators often have to click through multiple screens to see a user's history or previous mod notes, adding 30-60 seconds of friction to every single interaction.
4.  **Repetitive Tasks**: Common questions (rules clarifications, ban appeals) require manual typing or external copy-pasting, leading to moderator burnout.

## The Solution: A Pro-Grade Helpdesk

ModMail Helpdesk solves these pain points by layering a professional CRM-style workflow on top of Reddit:

*   **Explicit Assignments**: No more "who's handling this?" One mod takes ownership, and the whole team sees it instantly.
*   **Workflow States**: Move beyond Archive. Use `In Progress` for complex investigations and `Waiting on User` to keep the dashboard clean.
*   **Integrated Intelligence**: User context, mod logs, and previous notes are pulled into a single sidebar. **Estimated time saved: 45 seconds per ticket.**
*   **Canned Replies**: One-click responses for common issues. **Estimated time saved: 2 minutes per complex inquiry.**

**The Impact**: For a subreddit receiving 100 ModMails a day, this tool can save a moderator team **3-5 hours of collective effort every single day**, allowing them to focus on community building rather than administrative overhead.

---

## Key Features

### Centralized Dashboard

- **Ticket Overview**: A high-level view of all active ModMail conversations.
- **Custom Statuses**: Track tickets through lifecycle stages: `Open`, `In Progress`, `Waiting on User`, and `Resolved`.
- **Team Assignment**: Explicitly assign tickets to specific moderators to prevent double-work.
- **Priority Tracking**: Focus on what matters most with priority levels.

### Advanced Ticket Detail View

- **Threaded Conversations**: A clean, readable interface for message history.
- **Direct Reply**: Respond to users directly from the Helpdesk interface.
- **Canned Replies**: Boost productivity with pre-written templates for common inquiries.
- **Quick Actions**: Archive, mute, or change status/assignee with a single click.

### Rich User Context

- **Moderator Notes**: Instantly view existing Reddit Mod Notes for the participant.
- **Activity History**: See recent posts and mod log entries to get full context before replying.
- **SLA Tracking**: Monitor how long tickets have been open and identify those needing urgent attention.

### Automation & Sync

- **Real-time Triggers**: Automatically creates and updates helpdesk metadata when new ModMail arrives.
- **Bi-directional Sync**: Syncs state with native Reddit ModMail (e.g., auto-resolving on archive).
- **Automatic Re-opening**: Tickets automatically move back to `Open` when a user replies to a resolved thread.

---

## Technical Stack

- **Frontend**: React 19 + TypeScript + Tailwind CSS
- **Backend**: Hono (Lightweight API framework)
- **Platform**: Reddit Devvit (Redis, ModMail API, ModNotes API, Triggers)
- **Build Tools**: Vite + Vitest (Unit & Integration Testing)

---

## Architecture

The app uses a **WebView-first** approach to provide a rich, responsive UI while leveraging Devvit's server-side capabilities:

1.  **WebView (Client)**: A React application that communicates with the Devvit backend via a Hono-powered API.
2.  **Devvit Server**: Handles Reddit API authentication, manages Redis state for ticket metadata, and processes background triggers.
3.  **Redis State**: Stores "Helpdesk-only" data (assignees, internal statuses, priority) that isn't native to Reddit ModMail.
4.  **Triggers**: Listens for `onModMail` events to ensure the dashboard is always up-to-date.

---

## Getting Started

### Prerequisites

- Node.js v22+
- Reddit account with moderator permissions on a test subreddit

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/your-repo/mail-helpdesk.git
    cd mail-helpdesk
    ```
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Login to Devvit:
    ```bash
    npm run login
    ```
4.  Start development/playtest:
    ```bash
    npm run dev
    ```

---

## Testing

We prioritize reliability. The project includes a comprehensive test suite covering core logic and UI components:

```bash
# Run all tests
npm test

# Run type-check & linting
npm run type-check
```

---

## Roadmap (Milestones)

- [x] Phase 1: Foundation & API Integration (Reddit + Redis)
- [x] Phase 2: Dashboard UI & Filtering
- [x] Phase 3: Ticket Detail, Replies & User Context
- [x] Phase 4: Automation, Triggers & Sync
- [x] Phase 5: Productivity Features (Canned Replies, Shortcuts)
- [x] Phase 6: Testing & Validation

---

## License

This project is licensed under the [BSD-3-Clause License](./LICENSE).

---

*Built for the Reddit Moderator Community.*

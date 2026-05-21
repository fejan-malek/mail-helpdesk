# 📬 ModMail Helpdesk

> **Efficiency & Clarity for Reddit Moderators.**

![ModMail Helpdesk Banner](./public/thumbnail.png)

## Overview

**ModMail Helpdesk** is a comprehensive ticket management system built directly on the Reddit Developer Platform (Devvit). It transforms the standard Reddit ModMail experience into a professional helpdesk interface, enabling moderator teams to collaborate effectively, track ticket statuses, and provide faster, more consistent support to their community members.

Built for the **Reddit Devvit Hackathon**, this project demonstrates the power of combining Reddit's native APIs with a modern React-based WebView and robust Redis-backed state management.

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

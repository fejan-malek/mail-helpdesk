export type TicketStatus = 'open' | 'in_progress' | 'waiting_user' | 'resolved';
export type TicketPriority = 'low' | 'normal' | 'urgent';

export interface TicketMeta {
  assignedTo: string | null;
  status: TicketStatus;
  priority: TicketPriority;
  tags: string[];
  lastReplyDate: number;
  createdAt: number;
  updatedAt: number;
}

export interface ConversationSummary {
  id: string;
  subject: string;
  participant: string;
  state: string;
  lastUpdated: number;
  isHighlighted: boolean;
  isAuto: boolean;
  numMessages: number;
}

export interface ConversationWithMeta extends ConversationSummary {
  meta: TicketMeta;
  sla: SlaInfo;
}

export interface Message {
  id: string;
  author: string;
  body: string;
  date: number;
  isInternal: boolean;
}

export interface ModNote {
  text: string;
  label: string;
  timestamp: number;
  moderator: string;
}

export interface RecentPost {
  title: string;
  permalink: string;
  subreddit: string;
  createdAt: number;
}

export interface ModLogEntry {
  action: string;
  description: string;
  timestamp: number;
  target: string;
}

export interface UserContext {
  username: string;
  modNotes: ModNote[];
  recentPosts: RecentPost[];
  modLogEntries: ModLogEntry[];
}

export type ErrorResponse = {
  status: 'error';
  message: string;
};

export interface SlaInfo {
  timeOpenMs: number;
  breached: boolean;
  thresholdMs: number;
}

export interface TicketStats {
  total: number;
  byStatus: Record<TicketStatus, number>;
  byPriority: Record<TicketPriority, number>;
  resolvedToday: number;
  resolvedThisWeek: number;
  busiestMods: { modName: string; ticketCount: number }[];
  avgResolutionTimeMs: number;
}

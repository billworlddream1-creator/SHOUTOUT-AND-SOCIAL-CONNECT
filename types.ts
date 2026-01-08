
export enum AppView {
  AUTH = 'auth',
  DASHBOARD = 'dashboard',
  MEETING = 'meeting',
  CHAT = 'chat',
  SOCIAL = 'social',
  CELEBRITY_HUB = 'celebrity_hub',
  TRACKING = 'tracking',
  CLOUD = 'cloud',
  SETTINGS = 'settings',
  SUPPORT = 'support',
  ADVISORY = 'advisory'
}

export type UserRole = 'Admin' | 'Moderator' | 'Participant' | 'Guest' | 'Speaker' | 'Viewer' | 'Advisor' | string;

export interface SupportActivity {
  id: string;
  userId: string;
  userName: string;
  amount: number;
  tier: string;
  timestamp: Date;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface Poll {
  question: string;
  options: PollOption[];
  totalVotes: number;
  votedOptionId?: string;
}

export interface User {
  id: string;
  name: string;
  avatar: string;
  status: 'online' | 'offline' | 'busy';
  role: UserRole;
  location: string;
  city?: string;
  email?: string;
  dob?: string;
  phone?: string;
  paypal?: string;
  walletAddress?: string;
  referralCount?: number;
  isVerified?: boolean;
  category?: string;
  coordinates?: { lat: number; lng: number };
  socials?: {
    instagram?: string;
    whatsapp?: string;
    twitter?: string;
    facebook?: string;
  };
  // Celebrity specific fields
  awards?: string[];
  careerHighlights?: string[];
  influenceScore?: number;
  recentActivities?: string[];
  biography?: string;
  performanceStats?: {
    views?: string;
    globalRank?: number;
    engagement?: string;
  };
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: Date;
  isAi?: boolean;
  isSystem?: boolean;
  poll?: Poll;
  reactions?: Record<string, number>;
}

export interface Meeting {
  id: string;
  title: string;
  type: 'class' | 'individual' | 'group';
  startTime: string;
  duration?: string;
  participants: User[];
  isLive: boolean;
  attendanceRate?: number;
}

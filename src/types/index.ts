export type RecurrenceType = 'once' | 'daily' | 'monthly' | 'custom_days';

export interface KidProfile {
  id: string;
  name: string;
  avatar: string;
  stars: number;
  streak: number;
  color: string;
}

export interface TaskItem {
  id: string;
  title: string;
  kidId: string;
  icon: string;
  scheduledTime: string; // HH:mm (24-hour format)
  scheduledDate?: string; // YYYY-MM-DD for one-time tasks
  recurrence: RecurrenceType;
  customDays?: number[]; // 0 = Sun, 1 = Mon ... 6 = Sat
  nagIntervalMinutes: number; // nag frequency until finished (e.g., 1, 2, 5, 10, 15, 30)
  voiceMessage: string; // voice line to speak out loud
  completed: boolean;
  completedAt?: string; // ISO string
  lastNaggedAt?: string; // ISO string of last voice trigger
  nagCount: number; // how many times nagged today
  active: boolean; // whether reminder is enabled
  points: number; // stars awarded upon completion
  category?: 'health' | 'hygiene' | 'school' | 'chores' | 'fun';
}

export interface BotSettings {
  geminiApiKey: string;
  voicePitch: number; // 0.5 to 1.8 (default ~1.2 for friendly kid voice)
  voiceRate: number; // 0.8 to 1.3
  voiceName: string;
  soundEffects: boolean;
  screenWakeLock: boolean;
  enableNotifications: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  requiredStars: number;
  unlocked: boolean;
}

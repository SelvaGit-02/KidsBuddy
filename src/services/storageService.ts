import { TaskItem, KidProfile, BotSettings, Badge, ChatMessage } from '../types';

const STORAGE_KEYS = {
  TASKS: 'robobuddy_tasks_v1',
  PROFILES: 'robobuddy_profiles_v1',
  ACTIVE_KID: 'robobuddy_active_kid_v1',
  SETTINGS: 'robobuddy_settings_v1',
  BADGES: 'robobuddy_badges_v1',
  CHAT: 'robobuddy_chat_v1'
};

const DEFAULT_PROFILES: KidProfile[] = [
  {
    id: 'kid-1',
    name: 'Leo',
    avatar: '🦁',
    stars: 30,
    streak: 3,
    color: '#38bdf8'
  },
  {
    id: 'kid-2',
    name: 'Mia',
    avatar: '🦄',
    stars: 45,
    streak: 4,
    color: '#f472b6'
  }
];

const DEFAULT_BADGES: Badge[] = [
  {
    id: 'badge-1',
    title: 'Water Champion',
    description: 'Drank water right when reminded!',
    icon: '💧',
    requiredStars: 20,
    unlocked: true
  },
  {
    id: 'badge-2',
    title: 'Sparkle Teeth',
    description: 'Brushed teeth twice without missing!',
    icon: '🪥',
    requiredStars: 50,
    unlocked: false
  },
  {
    id: 'badge-3',
    title: 'Tidy Superpower',
    description: 'Cleaned up toys like a superhero!',
    icon: '🧸',
    requiredStars: 100,
    unlocked: false
  },
  {
    id: 'badge-4',
    title: 'Master Scholar',
    description: 'Finished reading and homework on time!',
    icon: '📚',
    requiredStars: 150,
    unlocked: false
  },
  {
    id: 'badge-5',
    title: 'Early Bird Star',
    description: 'Completed morning routine with high energy!',
    icon: '🌟',
    requiredStars: 200,
    unlocked: false
  }
];

// Helper to get formatted current time in HH:mm
const getTodayTimePlusMinutes = (plusMinutes: number): string => {
  const d = new Date(Date.now() + plusMinutes * 60 * 1000);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
};

const DEFAULT_TASKS: TaskItem[] = [
  {
    id: 'task-water',
    title: 'Drink a Glass of Water',
    kidId: 'kid-1',
    icon: 'glass-water',
    scheduledTime: getTodayTimePlusMinutes(1), // Set 1 minute in the future for quick testing!
    recurrence: 'daily',
    nagIntervalMinutes: 2, // Nag every 2 mins until finished
    voiceMessage: "Hey Leo! Robot Buddy calling! It's time to drink a glass of fresh water to supercharge your brain!",
    completed: false,
    nagCount: 0,
    active: true,
    points: 10,
    category: 'health'
  },
  {
    id: 'task-teeth',
    title: 'Brush Your Teeth',
    kidId: 'kid-1',
    icon: 'sparkles',
    scheduledTime: '20:00',
    recurrence: 'daily',
    nagIntervalMinutes: 3,
    voiceMessage: "Captain Leo! Mission Alert: Clean those teeth sparkly bright! Grab your toothbrush and defeat the sugar bugs!",
    completed: false,
    nagCount: 0,
    active: true,
    points: 15,
    category: 'hygiene'
  },
  {
    id: 'task-tidy',
    title: 'Clean Up Toys',
    kidId: 'kid-1',
    icon: 'toys',
    scheduledTime: '17:30',
    recurrence: 'daily',
    nagIntervalMinutes: 5,
    voiceMessage: "Toy rescue mission! Let's put your toys back in their cozy homes before dinner!",
    completed: false,
    nagCount: 0,
    active: true,
    points: 20,
    category: 'chores'
  }
];

const DEFAULT_SETTINGS: BotSettings = {
  geminiApiKey: '',
  voicePitch: 1.25,
  voiceRate: 0.95,
  voiceName: '',
  soundEffects: true,
  screenWakeLock: false,
  enableNotifications: true
};

export const storageService = {
  getTasks(): TaskItem[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.TASKS);
      return data ? JSON.parse(data) : DEFAULT_TASKS;
    } catch {
      return DEFAULT_TASKS;
    }
  },

  saveTasks(tasks: TaskItem[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    } catch (e) {
      console.error('Failed to save tasks', e);
    }
  },

  getProfiles(): KidProfile[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PROFILES);
      return data ? JSON.parse(data) : DEFAULT_PROFILES;
    } catch {
      return DEFAULT_PROFILES;
    }
  },

  saveProfiles(profiles: KidProfile[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PROFILES, JSON.stringify(profiles));
    } catch (e) {
      console.error('Failed to save profiles', e);
    }
  },

  getActiveKidId(): string {
    try {
      return localStorage.getItem(STORAGE_KEYS.ACTIVE_KID) || 'kid-1';
    } catch {
      return 'kid-1';
    }
  },

  saveActiveKidId(id: string): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_KID, id);
    } catch (e) {
      console.error('Failed to save active kid id', e);
    }
  },

  getSettings(): BotSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (data) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(data) };
      }
      return DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  },

  saveSettings(settings: BotSettings): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    } catch (e) {
      console.error('Failed to save settings', e);
    }
  },

  getBadges(): Badge[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.BADGES);
      return data ? JSON.parse(data) : DEFAULT_BADGES;
    } catch {
      return DEFAULT_BADGES;
    }
  },

  saveBadges(badges: Badge[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.BADGES, JSON.stringify(badges));
    } catch (e) {
      console.error('Failed to save badges', e);
    }
  },

  getChatHistory(): ChatMessage[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.CHAT);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  },

  saveChatHistory(messages: ChatMessage[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.CHAT, JSON.stringify(messages.slice(-50)));
    } catch (e) {
      console.error('Failed to save chat', e);
    }
  }
};

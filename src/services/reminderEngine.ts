import { TaskItem, BotSettings, KidProfile } from '../types';
import { audioService } from './audioService';
import { storageService } from './storageService';

type ReminderListener = (activeTask: TaskItem | null) => void;

class ReminderEngine {
  private timer: number | null = null;
  private activeRemindingTask: TaskItem | null = null;
  private listeners: Set<ReminderListener> = new Set();
  private isRunning: boolean = false;

  public subscribe(listener: ReminderListener): () => void {
    this.listeners.add(listener);
    listener(this.activeRemindingTask);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify(task: TaskItem | null): void {
    this.activeRemindingTask = task;
    this.listeners.forEach((fn) => fn(task));
  }

  public getActiveRemindingTask(): TaskItem | null {
    return this.activeRemindingTask;
  }

  public start(): void {
    if (this.isRunning) return;
    this.isRunning = true;
    this.checkDueTasks();
    this.timer = window.setInterval(() => {
      this.checkDueTasks();
    }, 4000); // Check every 4 seconds
  }

  public stop(): void {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    this.isRunning = false;
  }

  // Heartbeat check for due & nagging tasks
  public checkDueTasks(): void {
    const tasks = storageService.getTasks();
    const settings = storageService.getSettings();
    const now = new Date();

    const currentHour = String(now.getHours()).padStart(2, '0');
    const currentMinute = String(now.getMinutes()).padStart(2, '0');
    const currentTimeStr = `${currentHour}:${currentMinute}`;
    const todayDateStr = now.toISOString().split('T')[0];
    const currentDayOfWeek = now.getDay(); // 0 = Sun ... 6 = Sat
    const currentDayOfMonth = now.getDate();

    let updatedTasks = false;
    let taskToNag: TaskItem | null = null;

    for (let i = 0; i < tasks.length; i++) {
      const task = tasks[i];

      // Check for daily rollover: if task was completed yesterday, reset it for today
      if (task.completed && task.completedAt) {
        const completedDate = task.completedAt.split('T')[0];
        if (completedDate !== todayDateStr) {
          if (task.recurrence === 'daily') {
            task.completed = false;
            task.completedAt = undefined;
            task.nagCount = 0;
            task.lastNaggedAt = undefined;
            updatedTasks = true;
          } else if (task.recurrence === 'custom_days' && task.customDays?.includes(currentDayOfWeek)) {
            task.completed = false;
            task.completedAt = undefined;
            task.nagCount = 0;
            task.lastNaggedAt = undefined;
            updatedTasks = true;
          } else if (task.recurrence === 'monthly') {
            const completedMonth = new Date(task.completedAt).getMonth();
            if (completedMonth !== now.getMonth() && currentDayOfMonth === 1) {
              task.completed = false;
              task.completedAt = undefined;
              task.nagCount = 0;
              task.lastNaggedAt = undefined;
              updatedTasks = true;
            }
          }
        }
      }

      if (!task.active || task.completed) {
        continue;
      }

      // Check recurrence validity for today
      if (task.recurrence === 'once' && task.scheduledDate && task.scheduledDate !== todayDateStr) {
        continue;
      }
      if (task.recurrence === 'custom_days' && task.customDays && !task.customDays.includes(currentDayOfWeek)) {
        continue;
      }

      // Check if task is due: current time reached or passed scheduled time today
      const isPastOrAtDueTime = currentTimeStr >= task.scheduledTime;

      if (!isPastOrAtDueTime) {
        continue;
      }

      // Check nagging timing:
      // If never nagged today, nag immediately!
      // If already nagged, check if interval in minutes has passed
      let shouldNagNow = false;

      if (!task.lastNaggedAt) {
        shouldNagNow = true;
      } else {
        const lastNagTime = new Date(task.lastNaggedAt).getTime();
        const elapsedMinutes = (now.getTime() - lastNagTime) / (60 * 1000);
        if (elapsedMinutes >= task.nagIntervalMinutes) {
          shouldNagNow = true;
        }
      }

      if (shouldNagNow) {
        task.lastNaggedAt = now.toISOString();
        task.nagCount = (task.nagCount || 0) + 1;
        updatedTasks = true;
        taskToNag = task;
        break; // Process one reminder at a time
      } else if (this.activeRemindingTask?.id === task.id) {
        // Keep active reminder card in view until finished
        taskToNag = task;
      }
    }

    if (updatedTasks) {
      storageService.saveTasks(tasks);
    }

    if (taskToNag) {
      const isNewNag = !this.activeRemindingTask || this.activeRemindingTask.id !== taskToNag.id || taskToNag.nagCount > (this.activeRemindingTask.nagCount || 0);

      this.notify(taskToNag);

      if (isNewNag) {
        this.triggerVoiceAndNotification(taskToNag, settings);
      }
    } else if (this.activeRemindingTask && this.activeRemindingTask.completed) {
      this.notify(null);
    }
  }

  // Voice speech & web notification trigger
  private triggerVoiceAndNotification(task: TaskItem, settings: BotSettings): void {
    const nagSuffix = task.nagCount > 1 ? ` (Friendly reminder number ${task.nagCount}! Don't forget!)` : '';
    const fullSpeech = `${task.voiceMessage}${nagSuffix}`;

    // Speak out loud!
    audioService.speak(fullSpeech, {
      pitch: settings.voicePitch,
      rate: settings.voiceRate,
      voiceName: settings.voiceName,
      playChimeFirst: settings.soundEffects
    });

    // Web Notification if granted
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted' && settings.enableNotifications) {
      try {
        new Notification(`⏰ RoboBuddy Task Alert!`, {
          body: `${task.title} - ${task.voiceMessage}`,
          icon: './bot-icon.svg',
          badge: './bot-icon.svg',
          tag: `task-${task.id}`
        } as NotificationOptions);
      } catch (e) {
        console.warn('Notification error:', e);
      }
    }
  }

  // Manually test a task's reminder immediately
  public testReminder(taskId: string): void {
    const tasks = storageService.getTasks();
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;

    const settings = storageService.getSettings();
    this.notify(task);
    this.triggerVoiceAndNotification(task, settings);
  }

  // Complete / Finish a task
  public finishTask(taskId: string): { task: TaskItem; pointsEarned: number } | null {
    const tasks = storageService.getTasks();
    const taskIndex = tasks.findIndex((t) => t.id === taskId);
    if (taskIndex === -1) return null;

    const task = tasks[taskIndex];
    task.completed = true;
    task.completedAt = new Date().toISOString();
    storageService.saveTasks(tasks);

    // Update Kid Profile stars & streak
    const profiles = storageService.getProfiles();
    const profile = profiles.find((p) => p.id === task.kidId) || profiles[0];
    if (profile) {
      profile.stars = (profile.stars || 0) + (task.points || 10);
      profile.streak = (profile.streak || 0) + 1;
      storageService.saveProfiles(profiles);

      // Check badge unlocks
      const badges = storageService.getBadges();
      let badgesUpdated = false;
      badges.forEach((b) => {
        if (!b.unlocked && profile.stars >= b.requiredStars) {
          b.unlocked = true;
          badgesUpdated = true;
        }
      });
      if (badgesUpdated) {
        storageService.saveBadges(badges);
      }
    }

    // Dismiss active reminder
    if (this.activeRemindingTask?.id === taskId) {
      this.notify(null);
    }

    return { task, pointsEarned: task.points || 10 };
  }

  // Reset or snooze active reminder for a few minutes
  public snoozeActiveTask(minutes: number = 5): void {
    if (!this.activeRemindingTask) return;
    const tasks = storageService.getTasks();
    const task = tasks.find((t) => t.id === this.activeRemindingTask?.id);
    if (task) {
      const now = new Date();
      // Delay next nag by modifying lastNaggedAt
      task.lastNaggedAt = new Date(now.getTime() - (task.nagIntervalMinutes - minutes) * 60 * 1000).toISOString();
      storageService.saveTasks(tasks);
    }
    audioService.stopSpeaking();
    this.notify(null);
  }
}

export const reminderEngine = new ReminderEngine();

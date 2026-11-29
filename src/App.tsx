import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { 
  Plus, 
  Bot, 
  Sparkles, 
  Volume2, 
  Clock, 
  CheckCircle, 
  Star, 
  Flame, 
  Calendar, 
  Filter, 
  Smile, 
  Smartphone,
  Play,
  RotateCcw,
  Zap,
  MessageCircle,
  HelpCircle,
  Pencil
} from 'lucide-react';
import { TaskItem, KidProfile, BotSettings, Badge } from './types';
import { storageService } from './services/storageService';
import { reminderEngine } from './services/reminderEngine';
import { audioService } from './services/audioService';
import { geminiService } from './services/geminiService';
import { wakeLockService } from './services/wakeLockService';
import { Navbar } from './components/Navbar';
import { ActiveReminderModal } from './components/ActiveReminderModal';
import { TaskCard } from './components/TaskCard';
import { TaskFormModal } from './components/TaskFormModal';
import { GeminiChatModal } from './components/GeminiChatModal';
import { RewardsModal } from './components/RewardsModal';
import { SettingsModal } from './components/SettingsModal';
import { EditKidModal } from './components/EditKidModal';

export const App: React.FC = () => {
  const [tasks, setTasks] = useState<TaskItem[]>(() => storageService.getTasks());
  const [profiles, setProfiles] = useState<KidProfile[]>(() => storageService.getProfiles());
  const [activeKidId, setActiveKidId] = useState<string>(() => storageService.getActiveKidId());
  const [settings, setSettings] = useState<BotSettings>(() => storageService.getSettings());
  const [badges, setBadges] = useState<Badge[]>(() => storageService.getBadges());
  
  // Active reminding state
  const [activeRemindingTask, setActiveRemindingTask] = useState<TaskItem | null>(null);

  // Modals state
  const [isTaskFormOpen, setIsTaskFormOpen] = useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<TaskItem | null>(null);
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [isRewardsOpen, setIsRewardsOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [editingKid, setEditingKid] = useState<KidProfile | null>(null);

  // Filter state
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'completed'>('all');
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(false);
  const [completionCheer, setCompletionCheer] = useState<string | null>(null);

  // Initialize reminder engine
  useEffect(() => {
    reminderEngine.start();
    const unsubscribe = reminderEngine.subscribe((task) => {
      setActiveRemindingTask(task);
    });

    return () => {
      unsubscribe();
      reminderEngine.stop();
    };
  }, []);

  // Save changes to storage
  useEffect(() => {
    storageService.saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    storageService.saveProfiles(profiles);
  }, [profiles]);

  useEffect(() => {
    storageService.saveActiveKidId(activeKidId);
  }, [activeKidId]);

  useEffect(() => {
    storageService.saveSettings(settings);
    if (settings.screenWakeLock) {
      wakeLockService.enable();
    } else {
      wakeLockService.disable();
    }
  }, [settings]);

  // Keep wake lock alive on tab switch / visibility change
  useEffect(() => {
    const handleVis = () => {
      if (settings.screenWakeLock) {
        wakeLockService.handleVisibilityChange();
      }
    };
    document.addEventListener('visibilitychange', handleVis);
    return () => document.removeEventListener('visibilitychange', handleVis);
  }, [settings.screenWakeLock]);

  const toggleWakeLock = async () => {
    const nextState = !settings.screenWakeLock;
    setSettings((prev) => ({ ...prev, screenWakeLock: nextState }));
    if (nextState) {
      await wakeLockService.enable();
      audioService.playTap();
    } else {
      await wakeLockService.disable();
    }
  };

  const activeKid = profiles.find((p) => p.id === activeKidId) || profiles[0];

  // Unlock audio on first user tap
  const handleWakeUpBot = () => {
    audioService.unlockAudio();
    audioService.playChime();
    setAudioUnlocked(true);
  };

  // Handlers for tasks
  const handleSaveTask = (taskToSave: TaskItem) => {
    setTasks((prev) => {
      const idx = prev.findIndex((t) => t.id === taskToSave.id);
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = taskToSave;
        return next;
      }
      return [taskToSave, ...prev];
    });
    setIsTaskFormOpen(false);
    setEditingTask(null);
  };

  const handleDeleteTask = (taskId: string) => {
    if (confirm('Are you sure you want to delete this reminder?')) {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    }
  };

  const handleToggleActive = (task: TaskItem) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === task.id ? { ...t, active: !t.active } : t))
    );
  };

  const handleResetTask = (task: TaskItem) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === task.id
          ? {
              ...t,
              completed: false,
              completedAt: undefined,
              nagCount: 0,
              lastNaggedAt: undefined
            }
          : t
      )
    );
  };

  const handleUpdateKid = (updatedKid: KidProfile, oldName?: string) => {
    setProfiles((prev) => prev.map((p) => (p.id === updatedKid.id ? updatedKid : p)));
    // If the child name was modified, update default or existing task voice lines referring to old name
    if (oldName && oldName.trim() && oldName.trim() !== updatedKid.name.trim()) {
      setTasks((prev) =>
        prev.map((task) => {
          if (task.kidId === updatedKid.id && task.voiceMessage.includes(oldName)) {
            return {
              ...task,
              voiceMessage: task.voiceMessage.split(oldName).join(updatedKid.name)
            };
          }
          return task;
        })
      );
    }
  };

  // When task is finished either via modal or directly on card
  const handleFinishTask = async (task: TaskItem, cheerText?: string) => {
    audioService.playSuccess();
    confetti({
      particleCount: 80,
      spread: 60,
      origin: { y: 0.7 }
    });

    const result = reminderEngine.finishTask(task.id);
    if (result) {
      setTasks(storageService.getTasks());
      setProfiles(storageService.getProfiles());
      setBadges(storageService.getBadges());
    }

    let cheer = cheerText;
    if (!cheer) {
      cheer = await geminiService.generateCheer(task.title, activeKid?.name || 'Champ', settings.geminiApiKey);
      audioService.speak(cheer, {
        pitch: settings.voicePitch,
        rate: settings.voiceRate,
        voiceName: settings.voiceName,
        playChimeFirst: false
      });
    }

    setCompletionCheer(cheer);
    setTimeout(() => {
      setCompletionCheer(null);
    }, 6000);
  };

  // Filter tasks based on active kid and completion status
  const filteredTasks = tasks.filter((t) => {
    const matchesKid = activeKidId === 'all' || t.kidId === activeKidId;
    if (!matchesKid) return false;
    if (filterStatus === 'pending') return !t.completed;
    if (filterStatus === 'completed') return t.completed;
    return true;
  });

  const totalTodayTasks = tasks.filter((t) => t.kidId === activeKidId && t.active).length;
  const completedTodayTasks = tasks.filter((t) => t.kidId === activeKidId && t.active && t.completed).length;
  const progressPercent = totalTodayTasks > 0 ? Math.round((completedTodayTasks / totalTodayTasks) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Fredoka',sans-serif]">
      {/* Top Navigation Bar */}
      <Navbar
        profiles={profiles}
        activeKidId={activeKidId}
        onSelectKid={(id) => setActiveKidId(id)}
        onEditActiveKid={() => setEditingKid(activeKid)}
        onOpenNewTask={() => {
          setEditingTask(null);
          setIsTaskFormOpen(true);
        }}
        onOpenChat={() => setIsChatOpen(true)}
        onOpenRewards={() => setIsRewardsOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Audio Wake-Up Pill (Helps mobile & Android browsers initialize Web Speech immediately) */}
        {!audioUnlocked && (
          <div className="bg-gradient-to-r from-sky-500/20 via-purple-500/20 to-pink-500/20 border border-sky-500/40 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-sky-500/20 flex items-center justify-center text-sky-400 flex-shrink-0 animate-bounce">
                <Volume2 className="w-5 h-5" />
              </div>
              <div className="text-center sm:text-left">
                <h4 className="text-sm font-bold text-white">Enable RoboBuddy Voice & Sounds</h4>
                <p className="text-xs text-slate-300">
                  Tap once so your browser gives permission to speak out loud on Android & desktop!
                </p>
              </div>
            </div>
            <button
              onClick={handleWakeUpBot}
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-500 hover:from-sky-300 hover:to-indigo-400 text-slate-950 font-bold text-xs sm:text-sm shadow-md active:scale-95 transition-all cursor-pointer whitespace-nowrap"
            >
              🔊 Wake Up RoboBuddy!
            </button>
          </div>
        )}

        {/* Celebratory Cheer Banner when task is marked finished */}
        {completionCheer && (
          <div className="bg-gradient-to-r from-emerald-500/20 via-teal-500/20 to-sky-500/20 border border-emerald-500/50 rounded-2xl p-4 shadow-xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl animate-spin">🌟</span>
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400">Task Finished!</h4>
                <p className="text-sm sm:text-base font-semibold text-white">{completionCheer}</p>
              </div>
            </div>
            <button
              onClick={() => setCompletionCheer(null)}
              className="text-slate-400 hover:text-white p-1"
            >
              ✕
            </button>
          </div>
        )}

        {/* Hero Banner: Child's Daily Mission & Habit Progress */}
        <section className="bg-gradient-to-br from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 rounded-3xl p-5 sm:p-7 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-10 -mt-10 w-48 h-48 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
            {/* Kid Avatar & Name */}
            <div className="flex items-center gap-4">
              <div
                onClick={() => setEditingKid(activeKid)}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-3xl p-1 shadow-lg shadow-sky-500/20 flex-shrink-0 cursor-pointer group relative transition-transform hover:scale-105"
                style={{
                  background: activeKid?.color
                    ? `linear-gradient(135deg, ${activeKid.color}, #6366f1, #ec4899)`
                    : 'linear-gradient(to top right, #38bdf8, #a855f7, #ec4899)'
                }}
                title="Click to edit child name & avatar"
              >
                <div className="w-full h-full bg-slate-900 rounded-[22px] flex items-center justify-center text-3xl sm:text-4xl">
                  {activeKid?.avatar || '🦁'}
                </div>
                <span className="absolute -bottom-1 -right-1 bg-slate-800 text-sky-400 p-1 rounded-full border border-slate-700 shadow opacity-0 group-hover:opacity-100 transition-opacity">
                  <Pencil className="w-3 h-3" />
                </span>
              </div>

              <div>
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30 text-xs font-bold mb-1">
                  <Bot className="w-3.5 h-3.5" />
                  <span>RoboBuddy Mission Control</span>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-black text-white">
                    Hey, {activeKid?.name || 'Kid'}! Ready for today?
                  </h1>
                  <button
                    onClick={() => setEditingKid(activeKid)}
                    className="p-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-sky-300 border border-slate-700/60 transition-all cursor-pointer flex items-center gap-1.5 text-xs font-semibold shadow-sm"
                    title="Edit child's name"
                  >
                    <Pencil className="w-3.5 h-3.5 text-sky-400" />
                    <span>Edit Name</span>
                  </button>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  RoboBuddy will voice-remind you at your scheduled times until you click <strong className="text-emerald-400">Finish</strong>!
                </p>
              </div>
            </div>

            {/* Daily Habit Progress Card */}
            <div className="w-full md:w-72 bg-slate-900/90 border border-slate-700/80 rounded-2xl p-4 shadow-inner">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-slate-300">Today's Missions</span>
                <span className="font-mono text-sky-400 font-bold">
                  {completedTodayTasks}/{totalTodayTasks} Completed
                </span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden p-0.5 border border-slate-700">
                <div
                  className="bg-gradient-to-r from-sky-400 via-indigo-500 to-emerald-400 h-full rounded-full transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2">
                <span>Earn +10 to +20 ⭐ per task</span>
                <span className="font-bold text-emerald-400">{progressPercent}% Done</span>
              </div>
            </div>
          </div>
        </section>

        {/* Task List Header & Filters */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="text-xl sm:text-2xl font-black text-white">
                Scheduled Reminders
              </h2>
              <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30">
                {filteredTasks.length} {filteredTasks.length === 1 ? 'task' : 'tasks'}
              </span>
            </div>

            {/* Filter buttons */}
            <div className="flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 p-1 rounded-2xl">
              <button
                onClick={() => setFilterStatus('all')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  filterStatus === 'all'
                    ? 'bg-sky-500 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                All
              </button>
              <button
                onClick={() => setFilterStatus('pending')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  filterStatus === 'pending'
                    ? 'bg-sky-500 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Pending
              </button>
              <button
                onClick={() => setFilterStatus('completed')}
                className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                  filterStatus === 'completed'
                    ? 'bg-sky-500 text-white shadow'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Completed
              </button>
            </div>
          </div>

          {/* Grid of Task Cards */}
          {filteredTasks.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  kidProfile={profiles.find((p) => p.id === task.kidId)}
                  onFinish={(t) => handleFinishTask(t)}
                  onEdit={(t) => {
                    setEditingTask(t);
                    setIsTaskFormOpen(true);
                  }}
                  onDelete={(id) => handleDeleteTask(id)}
                  onToggleActive={(t) => handleToggleActive(t)}
                  onResetTask={(t) => handleResetTask(t)}
                />
              ))}
            </div>
          ) : (
            <div className="bg-slate-900/60 border border-slate-800 rounded-3xl p-10 text-center space-y-4">
              <div className="w-16 h-16 mx-auto rounded-3xl bg-slate-800 flex items-center justify-center text-3xl">
                🧸
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">No tasks found</h3>
                <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-sm mx-auto">
                  {filterStatus !== 'all'
                    ? `No ${filterStatus} tasks right now for ${activeKid?.name}.`
                    : `No tasks assigned yet! Tap below to add healthy habits like Drinking Water or Brushing Teeth.`}
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingTask(null);
                  setIsTaskFormOpen(true);
                }}
                className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-sky-500/20 transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Assign First Task</span>
              </button>
            </div>
          )}
        </section>

        {/* iPad, Tablet & Stand Mode Quick Bar */}
        <section className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center flex-shrink-0 text-xl">
              📱
            </div>
            <div>
              <div className="font-bold text-white text-sm flex items-center gap-2">
                <span>iPad & Tablet Stand Mode</span>
                <span className="text-[10px] bg-sky-500/20 text-sky-300 px-2 py-0.5 rounded-full border border-sky-500/30 font-semibold">
                  Safari / Chrome
                </span>
              </div>
              <p className="text-slate-400 mt-0.5">
                On iPad Safari: Tap <strong>Share (⎘)</strong> → <strong>Add to Home Screen</strong> for a fullscreen bot on your child's desk.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-end">
            {/* 1-tap Keep Screen Awake toggle */}
            <button
              onClick={toggleWakeLock}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-bold transition-all text-xs border cursor-pointer ${
                settings.screenWakeLock
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-sm shadow-emerald-500/20'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
              }`}
              title="Keep tablet screen on continuously while sitting on desk or nightstand"
            >
              <Zap className={`w-3.5 h-3.5 ${settings.screenWakeLock ? 'text-emerald-400 fill-emerald-400' : 'text-slate-400'}`} />
              <span>{settings.screenWakeLock ? 'Screen Awake: ON' : 'Keep Screen Awake'}</span>
            </button>

            <button
              onClick={() => setIsSettingsOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700 font-semibold transition-all whitespace-nowrap cursor-pointer"
            >
              Setup Guide →
            </button>
          </div>
        </section>
      </main>

      {/* Floating Action Button (Mobile Friendly) */}
      <button
        onClick={() => {
          setEditingTask(null);
          setIsTaskFormOpen(true);
        }}
        className="fixed bottom-6 right-6 z-20 sm:hidden w-14 h-14 rounded-full bg-gradient-to-tr from-sky-400 to-pink-500 text-white shadow-2xl flex items-center justify-center cursor-pointer active:scale-95"
        title="Assign New Task"
      >
        <Plus className="w-7 h-7" />
      </button>

      {/* Active Nagging Reminder Modal (High Priority Overlay) */}
      {activeRemindingTask && (
        <ActiveReminderModal
          task={activeRemindingTask}
          kidProfile={profiles.find((p) => p.id === activeRemindingTask.kidId)}
          onFinished={(task, cheer) => handleFinishTask(task, cheer)}
          onSnooze={() => reminderEngine.snoozeActiveTask(5)}
        />
      )}

      {/* Task Create / Edit Modal */}
      {isTaskFormOpen && (
        <TaskFormModal
          initialTask={editingTask}
          profiles={profiles}
          activeKidId={activeKidId}
          onSave={handleSaveTask}
          onClose={() => {
            setIsTaskFormOpen(false);
            setEditingTask(null);
          }}
        />
      )}

      {/* Gemini Live Chat Modal */}
      {isChatOpen && (
        <GeminiChatModal
          kidProfile={activeKid}
          onClose={() => setIsChatOpen(false)}
        />
      )}

      {/* Rewards & Badges Modal */}
      {isRewardsOpen && (
        <RewardsModal
          kidProfile={activeKid}
          badges={badges}
          onClose={() => setIsRewardsOpen(false)}
        />
      )}

      {/* Bot & Voice Settings Modal */}
      {isSettingsOpen && (
        <SettingsModal
          settings={settings}
          profiles={profiles}
          onSaveSettings={(newSettings) => setSettings(newSettings)}
          onSaveProfiles={(newProfiles) => setProfiles(newProfiles)}
          onClose={() => setIsSettingsOpen(false)}
        />
      )}

      {/* Edit Child Profile Modal */}
      {editingKid && (
        <EditKidModal
          kid={editingKid}
          onSave={handleUpdateKid}
          onClose={() => setEditingKid(null)}
        />
      )}
    </div>
  );
};

export default App;

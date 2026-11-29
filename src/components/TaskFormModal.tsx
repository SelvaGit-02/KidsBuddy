import React, { useState } from 'react';
import { 
  X, 
  Sparkles, 
  Clock, 
  Repeat, 
  Volume2, 
  Star, 
  Droplets, 
  BookOpen, 
  Bed, 
  Box, 
  Calendar,
  Wand2,
  Check
} from 'lucide-react';
import { TaskItem, KidProfile, RecurrenceType } from '../types';
import { geminiService } from '../services/geminiService';
import { audioService } from '../services/audioService';
import { storageService } from '../services/storageService';

interface TaskFormModalProps {
  initialTask?: TaskItem | null;
  profiles: KidProfile[];
  activeKidId: string;
  onSave: (task: TaskItem) => void;
  onClose: () => void;
}

const PRESETS = [
  {
    title: 'Drink a Glass of Water',
    icon: 'glass-water',
    category: 'health' as const,
    voice: "Drink up, superhero! A big glass of cold fresh water keeps your energy tank full!",
    nag: 2,
    points: 10
  },
  {
    title: 'Brush Your Teeth',
    icon: 'sparkles',
    category: 'hygiene' as const,
    voice: "Time to shine those pearly whites! Two minutes of brushing to defeat the sugar monsters!",
    nag: 3,
    points: 15
  },
  {
    title: 'Clean Up Toys',
    icon: 'toys',
    category: 'chores' as const,
    voice: "Toy rescue squad assemble! Let's put every toy back in its cozy spot!",
    nag: 5,
    points: 15
  },
  {
    title: 'Reading & Homework Time',
    icon: 'book',
    category: 'school' as const,
    voice: "Brain workout time! Grab your book or homework, 20 minutes of focus makes you super smart!",
    nag: 5,
    points: 20
  },
  {
    title: 'Pack School Bag',
    icon: 'school',
    category: 'school' as const,
    voice: "Check your checklist! Books, pencil box, water bottle, and snack inside your backpack!",
    nag: 5,
    points: 10
  },
  {
    title: 'Bedtime Routine',
    icon: 'bed',
    category: 'health' as const,
    voice: "Pajamas on, teeth brushed, cozy bed awaits! Time to dream big dreams!",
    nag: 5,
    points: 15
  }
];

export const TaskFormModal: React.FC<TaskFormModalProps> = ({
  initialTask,
  profiles,
  activeKidId,
  onSave,
  onClose
}) => {
  const [kidId, setKidId] = useState<string>(initialTask?.kidId || activeKidId || profiles[0]?.id || 'kid-1');
  const [title, setTitle] = useState<string>(initialTask?.title || '');
  const [icon, setIcon] = useState<string>(initialTask?.icon || 'glass-water');
  
  // Format current or next 2 min time if creating new
  const getDefaultTime = () => {
    const d = new Date(Date.now() + 2 * 60 * 1000);
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  };

  const [scheduledTime, setScheduledTime] = useState<string>(initialTask?.scheduledTime || getDefaultTime());
  const [scheduledDate, setScheduledDate] = useState<string>(
    initialTask?.scheduledDate || new Date().toISOString().split('T')[0]
  );
  const [recurrence, setRecurrence] = useState<RecurrenceType>(initialTask?.recurrence || 'daily');
  const [customDays, setCustomDays] = useState<number[]>(initialTask?.customDays || [1, 2, 3, 4, 5]);
  const [nagIntervalMinutes, setNagIntervalMinutes] = useState<number>(initialTask?.nagIntervalMinutes || 2);
  const [voiceMessage, setVoiceMessage] = useState<string>(
    initialTask?.voiceMessage || 'Hey champion! It is time for your task! Finish it and earn your stars!'
  );
  const [points, setPoints] = useState<number>(initialTask?.points || 10);
  const [isGeneratingAI, setIsGeneratingAI] = useState<boolean>(false);
  const [aiTheme, setAiTheme] = useState<'superhero' | 'space' | 'funny' | 'animal'>('superhero');
  const [isPlayingTestVoice, setIsPlayingTestVoice] = useState<boolean>(false);

  const selectedKid = profiles.find((p) => p.id === kidId) || profiles[0];

  const handleApplyPreset = (preset: typeof PRESETS[0]) => {
    setTitle(preset.title);
    setIcon(preset.icon);
    setNagIntervalMinutes(preset.nag);
    setPoints(preset.points);
    setVoiceMessage(`Hey ${selectedKid?.name || 'Kid'}! ${preset.voice}`);
  };

  const handleSetQuickTime = (minutesFromNow: number) => {
    const d = new Date(Date.now() + minutesFromNow * 60 * 1000);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    setScheduledTime(`${hh}:${mm}`);
  };

  const handleGenerateWithGemini = async () => {
    if (!title.trim()) {
      alert('Please enter a task title first (e.g. Drink Water)!');
      return;
    }
    setIsGeneratingAI(true);
    try {
      const settings = storageService.getSettings();
      const generated = await geminiService.generateCreativeReminder(
        title,
        selectedKid?.name || 'Champion',
        settings.geminiApiKey,
        aiTheme
      );
      setVoiceMessage(generated);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handleTestVoice = () => {
    setIsPlayingTestVoice(true);
    const settings = storageService.getSettings();
    audioService.speak(voiceMessage, {
      pitch: settings.voicePitch,
      rate: settings.voiceRate,
      voiceName: settings.voiceName,
      playChimeFirst: settings.soundEffects,
      onEnd: () => setIsPlayingTestVoice(false)
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const newTask: TaskItem = {
      id: initialTask?.id || `task-${Date.now()}`,
      kidId,
      title: title.trim(),
      icon,
      scheduledTime,
      scheduledDate: recurrence === 'once' ? scheduledDate : undefined,
      recurrence,
      customDays: recurrence === 'custom_days' ? customDays : undefined,
      nagIntervalMinutes,
      voiceMessage: voiceMessage.trim(),
      completed: initialTask?.completed || false,
      completedAt: initialTask?.completedAt,
      lastNaggedAt: initialTask?.lastNaggedAt,
      nagCount: initialTask?.nagCount || 0,
      active: initialTask ? initialTask.active : true,
      points
    };

    onSave(newTask);
  };

  const toggleDay = (dayIndex: number) => {
    if (customDays.includes(dayIndex)) {
      setCustomDays(customDays.filter((d) => d !== dayIndex));
    } else {
      setCustomDays([...customDays, dayIndex].sort());
    }
  };

  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-3xl p-5 sm:p-7 shadow-2xl my-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-sky-400" />
              <span>{initialTask ? 'Edit Task Reminder' : 'Assign New Task'}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              RoboBuddy will speak out loud at the scheduled time until marked finished!
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 mt-5">
          {/* Quick Presets for Kids */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              Quick Habits / Presets
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {PRESETS.map((p) => (
                <button
                  type="button"
                  key={p.title}
                  onClick={() => handleApplyPreset(p)}
                  className="flex items-center gap-2 p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/70 border border-slate-700/60 text-left transition-all text-xs font-semibold text-slate-200 cursor-pointer"
                >
                  <span className="text-base">{p.title.includes('Water') ? '💧' : p.title.includes('Teeth') ? '🪥' : p.title.includes('Toys') ? '🧸' : p.title.includes('Reading') ? '📖' : p.title.includes('Pack') ? '🎒' : '🛌'}</span>
                  <span className="truncate">{p.title}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Child Assignment & Task Title */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Assign to Child
              </label>
              <select
                value={kidId}
                onChange={(e) => setKidId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white font-medium focus:ring-2 focus:ring-sky-500 focus:outline-none"
              >
                {profiles.map((kid) => (
                  <option key={kid.id} value={kid.id}>
                    {kid.avatar} {kid.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                Task Name
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Drink Water, Brush Teeth, Read 20 Mins"
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Scheduled Time & Quick Test Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-sky-400" />
                  Scheduled Time
                </span>
                <span className="text-[11px] text-slate-500 font-normal">24-hour clock</span>
              </label>
              <input
                type="time"
                required
                value={scheduledTime}
                onChange={(e) => setScheduledTime(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white font-mono focus:ring-2 focus:ring-sky-500 focus:outline-none"
              />
              <div className="flex items-center gap-1.5 mt-2">
                <span className="text-[11px] text-slate-500">Quick set:</span>
                <button
                  type="button"
                  onClick={() => handleSetQuickTime(1)}
                  className="px-2 py-0.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 text-[11px] font-semibold border border-sky-500/30"
                >
                  +1 min
                </button>
                <button
                  type="button"
                  onClick={() => handleSetQuickTime(5)}
                  className="px-2 py-0.5 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-400 text-[11px] font-semibold border border-sky-500/30"
                >
                  +5 min
                </button>
                <button
                  type="button"
                  onClick={() => setScheduledTime('08:00')}
                  className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold border border-slate-700"
                >
                  8:00 AM
                </button>
                <button
                  type="button"
                  onClick={() => setScheduledTime('20:00')}
                  className="px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-[11px] font-semibold border border-slate-700"
                >
                  8:00 PM
                </button>
              </div>
            </div>

            {/* Nag Repeat Frequency */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5 flex items-center gap-1.5">
                <Repeat className="w-3.5 h-3.5 text-pink-400" />
                Repeat Frequency (Until Finished)
              </label>
              <select
                value={nagIntervalMinutes}
                onChange={(e) => setNagIntervalMinutes(Number(e.target.value))}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2.5 text-sm text-white focus:ring-2 focus:ring-pink-500 focus:outline-none"
              >
                <option value={1}>Every 1 minute (Fast reminder)</option>
                <option value={2}>Every 2 minutes (Recommended)</option>
                <option value={3}>Every 3 minutes</option>
                <option value={5}>Every 5 minutes</option>
                <option value={10}>Every 10 minutes</option>
                <option value={15}>Every 15 minutes</option>
                <option value={30}>Every 30 minutes</option>
              </select>
              <p className="text-[11px] text-slate-400 mt-1.5">
                RoboBuddy will keep nagging by voice every {nagIntervalMinutes}m until "Finish" is tapped.
              </p>
            </div>
          </div>

          {/* Recurrence Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-purple-400" />
              Recurrence Schedule
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                onClick={() => setRecurrence('daily')}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  recurrence === 'daily'
                    ? 'bg-purple-600 border-purple-400 text-white shadow-md'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Daily (Every day)
              </button>

              <button
                type="button"
                onClick={() => setRecurrence('once')}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  recurrence === 'once'
                    ? 'bg-purple-600 border-purple-400 text-white shadow-md'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                One-Time
              </button>

              <button
                type="button"
                onClick={() => setRecurrence('monthly')}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  recurrence === 'monthly'
                    ? 'bg-purple-600 border-purple-400 text-white shadow-md'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Monthly
              </button>

              <button
                type="button"
                onClick={() => setRecurrence('custom_days')}
                className={`p-2.5 rounded-xl border text-xs font-bold transition-all ${
                  recurrence === 'custom_days'
                    ? 'bg-purple-600 border-purple-400 text-white shadow-md'
                    : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
                }`}
              >
                Select Days
              </button>
            </div>

            {/* Date picker for One-Time */}
            {recurrence === 'once' && (
              <div className="mt-3">
                <label className="block text-xs text-slate-400 mb-1">Select Date for Reminder</label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
            )}

            {/* Days picker for custom_days */}
            {recurrence === 'custom_days' && (
              <div className="flex items-center gap-1.5 mt-3">
                {DAYS.map((day, idx) => {
                  const isSelected = customDays.includes(idx);
                  return (
                    <button
                      type="button"
                      key={day}
                      onClick={() => toggleDay(idx)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold border transition-all ${
                        isSelected
                          ? 'bg-sky-500 border-sky-400 text-white'
                          : 'bg-slate-800 border-slate-700 text-slate-400'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Voice Reminder Message + Gemini AI Generator */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Volume2 className="w-3.5 h-3.5 text-sky-400" />
                Spoken Voice Message
              </label>

              {/* Gemini AI Generator trigger */}
              <div className="flex items-center gap-1.5">
                <select
                  value={aiTheme}
                  onChange={(e) => setAiTheme(e.target.value as any)}
                  className="bg-slate-800 text-[11px] text-slate-300 border border-slate-700 rounded-lg px-2 py-1"
                >
                  <option value="superhero">Superhero 🦸</option>
                  <option value="space">Space Explorer 🚀</option>
                  <option value="funny">Funny Robot 🤖</option>
                  <option value="animal">Animal Buddy 🐶</option>
                </select>

                <button
                  type="button"
                  onClick={handleGenerateWithGemini}
                  disabled={isGeneratingAI}
                  className="flex items-center gap-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white px-2.5 py-1 rounded-lg text-xs font-bold shadow transition-all cursor-pointer disabled:opacity-50"
                  title="Generate creative kid prompt using Gemini API"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>{isGeneratingAI ? 'Thinking...' : 'AI Prompt'}</span>
                </button>
              </div>
            </div>

            <textarea
              required
              rows={3}
              value={voiceMessage}
              onChange={(e) => setVoiceMessage(e.target.value)}
              placeholder="What RoboBuddy should say out loud..."
              className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm text-white focus:ring-2 focus:ring-sky-500 focus:outline-none"
            />

            <div className="flex items-center justify-between mt-2">
              <button
                type="button"
                onClick={handleTestVoice}
                className="flex items-center gap-1.5 text-xs text-sky-400 hover:text-sky-300 bg-sky-500/10 hover:bg-sky-500/20 px-3 py-1.5 rounded-lg border border-sky-500/30 transition-all cursor-pointer"
              >
                <Volume2 className={`w-3.5 h-3.5 ${isPlayingTestVoice ? 'animate-bounce text-pink-400' : ''}`} />
                <span>Test Voice Preview</span>
              </button>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Stars earned:</span>
                <input
                  type="number"
                  min={5}
                  max={50}
                  step={5}
                  value={points}
                  onChange={(e) => setPoints(Number(e.target.value))}
                  className="w-16 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1 text-xs text-center text-amber-400 font-bold"
                />
                <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              </div>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-sm font-bold shadow-lg shadow-sky-500/20 active:scale-95 transition-all cursor-pointer flex items-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>{initialTask ? 'Save Changes' : 'Create Reminder'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

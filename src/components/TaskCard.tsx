import React, { useState } from 'react';
import { 
  Volume2, 
  CheckCircle, 
  Clock, 
  Repeat, 
  Calendar, 
  Star, 
  Trash2, 
  Edit3, 
  Play, 
  RotateCcw,
  Sparkles,
  Droplets,
  BookOpen,
  Bed,
  Box,
  Smile,
  AlertCircle
} from 'lucide-react';
import { TaskItem, KidProfile } from '../types';
import { audioService } from '../services/audioService';
import { reminderEngine } from '../services/reminderEngine';
import { storageService } from '../services/storageService';

interface TaskCardProps {
  task: TaskItem;
  kidProfile?: KidProfile;
  onFinish: (task: TaskItem) => void;
  onEdit: (task: TaskItem) => void;
  onDelete: (taskId: string) => void;
  onToggleActive: (task: TaskItem) => void;
  onResetTask: (task: TaskItem) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({
  task,
  kidProfile,
  onFinish,
  onEdit,
  onDelete,
  onToggleActive,
  onResetTask
}) => {
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  // Pick appropriate icon based on category or icon string
  const getTaskIcon = () => {
    switch (task.icon) {
      case 'glass-water':
      case 'water':
        return <Droplets className="w-6 h-6 text-sky-400" />;
      case 'sparkles':
      case 'teeth':
        return <Sparkles className="w-6 h-6 text-yellow-300" />;
      case 'book':
      case 'homework':
        return <BookOpen className="w-6 h-6 text-emerald-400" />;
      case 'bed':
      case 'sleep':
        return <Bed className="w-6 h-6 text-purple-400" />;
      case 'toys':
      case 'box':
        return <Box className="w-6 h-6 text-amber-400" />;
      default:
        return <Smile className="w-6 h-6 text-pink-400" />;
    }
  };

  const handleTestVoice = () => {
    setIsPlaying(true);
    const settings = storageService.getSettings();
    audioService.speak(task.voiceMessage, {
      pitch: settings.voicePitch,
      rate: settings.voiceRate,
      voiceName: settings.voiceName,
      playChimeFirst: settings.soundEffects,
      onEnd: () => setIsPlaying(false)
    });
  };

  const formatScheduledTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':').map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  };

  const getRecurrenceLabel = () => {
    switch (task.recurrence) {
      case 'daily':
        return 'Daily';
      case 'monthly':
        return 'Monthly';
      case 'once':
        return task.scheduledDate ? `One-Time (${task.scheduledDate})` : 'One-Time';
      case 'custom_days':
        return 'Custom Days';
      default:
        return 'Daily';
    }
  };

  return (
    <div
      className={`relative rounded-3xl p-5 border transition-all duration-200 overflow-hidden ${
        task.completed
          ? 'bg-slate-900/40 border-slate-800 text-slate-400 opacity-80'
          : !task.active
          ? 'bg-slate-900/30 border-slate-800/80 text-slate-500'
          : 'bg-slate-800/70 hover:bg-slate-800 border-slate-700/80 hover:border-sky-500/40 shadow-lg hover:shadow-sky-500/10'
      }`}
    >
      {/* Top Bar: Kid info + Status + Toggle */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold px-2 py-0.5 rounded-full bg-slate-700/60 text-slate-300 border border-slate-600/50 flex items-center gap-1">
            <span>{kidProfile?.avatar || '🦁'}</span>
            <span>{kidProfile?.name || 'Kid'}</span>
          </span>

          <span className="text-xs px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-1">
            <Repeat className="w-3 h-3" />
            <span>{getRecurrenceLabel()}</span>
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Active toggle */}
          <button
            onClick={() => onToggleActive(task)}
            className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
              task.active ? 'bg-sky-500' : 'bg-slate-700'
            }`}
            title={task.active ? 'Disable reminder' : 'Enable reminder'}
          >
            <span
              className={`absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform ${
                task.active ? 'transform translate-x-4' : ''
              }`}
            />
          </button>
        </div>
      </div>

      {/* Main Content: Icon & Title */}
      <div className="flex items-start gap-3.5 mb-3">
        <div className="w-12 h-12 rounded-2xl bg-slate-900/80 border border-slate-700/80 flex items-center justify-center flex-shrink-0 shadow-inner">
          {getTaskIcon()}
        </div>

        <div className="flex-1 min-w-0">
          <h3
            className={`text-lg font-bold truncate ${
              task.completed ? 'line-through text-slate-400' : 'text-slate-100'
            }`}
          >
            {task.title}
          </h3>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 mt-1">
            <span className="flex items-center gap-1 font-mono text-sky-400 font-semibold bg-sky-500/10 px-2 py-0.5 rounded-md">
              <Clock className="w-3 h-3" />
              <span>{formatScheduledTime(task.scheduledTime)}</span>
            </span>

            <span className="flex items-center gap-1 bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded-md">
              <Repeat className="w-3 h-3" />
              <span>Repeats every {task.nagIntervalMinutes}m</span>
            </span>

            <span className="flex items-center gap-1 bg-yellow-500/10 text-yellow-300 px-2 py-0.5 rounded-md font-semibold">
              <Star className="w-3 h-3 fill-yellow-400" />
              <span>+{task.points || 10} Stars</span>
            </span>
          </div>
        </div>
      </div>

      {/* Voice Quote Preview */}
      <div className="bg-slate-900/70 rounded-xl p-2.5 mb-4 text-xs text-slate-300 border border-slate-800/80 flex items-center justify-between gap-2">
        <div className="truncate italic">
          "{task.voiceMessage}"
        </div>
        <button
          onClick={handleTestVoice}
          className="p-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 transition-all cursor-pointer flex-shrink-0"
          title="Play Voice Reminder"
        >
          <Volume2 className={`w-3.5 h-3.5 ${isPlaying ? 'animate-bounce text-pink-400' : ''}`} />
        </button>
      </div>

      {/* Card Action Buttons */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-700/40">
        <div className="flex items-center gap-1">
          <button
            onClick={() => onEdit(task)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-all cursor-pointer"
            title="Edit Task"
          >
            <Edit3 className="w-4 h-4" />
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-700/50 transition-all cursor-pointer"
            title="Delete Task"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>

        {task.completed ? (
          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1 text-xs font-bold text-emerald-400 bg-emerald-500/15 px-3 py-1.5 rounded-xl border border-emerald-500/30">
              <CheckCircle className="w-4 h-4" />
              <span>Completed!</span>
            </span>
            <button
              onClick={() => onResetTask(task)}
              className="p-1.5 rounded-lg text-slate-400 hover:text-sky-300 hover:bg-slate-700/50 transition-all cursor-pointer"
              title="Reset task for today"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <button
            onClick={() => onFinish(task)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-black shadow-md shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer"
          >
            <CheckCircle className="w-4 h-4" />
            <span>Finish Task</span>
          </button>
        )}
      </div>
    </div>
  );
};

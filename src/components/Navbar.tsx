import React, { useState, useEffect } from 'react';
import { Bot, Star, Flame, Sparkles, MessageCircle, Award, Settings, Plus, Volume2, Pencil } from 'lucide-react';
import { KidProfile } from '../types';
import { audioService } from '../services/audioService';

interface NavbarProps {
  profiles: KidProfile[];
  activeKidId: string;
  onSelectKid: (kidId: string) => void;
  onEditActiveKid?: () => void;
  onOpenNewTask: () => void;
  onOpenChat: () => void;
  onOpenRewards: () => void;
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  profiles,
  activeKidId,
  onSelectKid,
  onEditActiveKid,
  onOpenNewTask,
  onOpenChat,
  onOpenRewards,
  onOpenSettings
}) => {
  const [currentTime, setCurrentTime] = useState<string>('');
  const [audioUnlocked, setAudioUnlocked] = useState<boolean>(true);

  const activeKid = profiles.find((p) => p.id === activeKidId) || profiles[0];

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleUnlockAudio = () => {
    audioService.unlockAudio();
    audioService.playTap();
    setAudioUnlocked(true);
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 shadow-lg px-3 py-2.5 sm:px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-2 sm:gap-4">
        {/* Logo & Bot Mascot */}
        <div className="flex items-center gap-2.5">
          <div className="relative group cursor-pointer" onClick={handleUnlockAudio}>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-tr from-sky-500 via-indigo-600 to-pink-500 p-0.5 shadow-md shadow-sky-500/20 animate-pulse-glow">
              <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center overflow-hidden">
                <img src="./bot-icon.svg" alt="RoboBuddy" className="w-8 h-8 sm:w-9 sm:h-9 object-contain transform group-hover:scale-110 transition-transform" />
              </div>
            </div>
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-slate-900" title="Bot Online"></span>
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-base sm:text-xl font-bold bg-gradient-to-r from-sky-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
                RoboBuddy
              </span>
              <span className="hidden md:inline-flex px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-pink-500/20 text-pink-300 border border-pink-500/30">
                Kids Voice Bot
              </span>
            </div>
            <div className="text-[11px] sm:text-xs text-slate-400 font-medium flex items-center gap-2">
              <span className="text-sky-400 font-mono font-semibold">{currentTime}</span>
              <span className="hidden sm:inline text-slate-600">•</span>
              <span className="hidden sm:inline text-slate-400">Always on time!</span>
            </div>
          </div>
        </div>

        {/* Kid Profile Selector & Quick Stats */}
        <div className="flex items-center gap-2 sm:gap-3">
          {profiles.length > 1 ? (
            <div className="flex items-center bg-slate-800/80 p-1 rounded-2xl border border-slate-700/60">
              {profiles.map((kid) => {
                const isSelected = kid.id === activeKidId;
                return (
                  <button
                    key={kid.id}
                    onClick={() => onSelectKid(kid.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                      isSelected
                        ? 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white shadow-md'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span>{kid.avatar}</span>
                    <span className="hidden xs:inline">{kid.name}</span>
                  </button>
                );
              })}
              {onEditActiveKid && (
                <button
                  type="button"
                  onClick={onEditActiveKid}
                  className="p-1.5 text-slate-400 hover:text-sky-300 rounded-xl hover:bg-slate-700/60 transition-colors ml-0.5 cursor-pointer"
                  title="Edit active child name"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-1.5 bg-slate-800/90 px-3 py-1.5 rounded-2xl border border-slate-700/60 text-xs sm:text-sm font-semibold text-slate-200">
              <span>{activeKid?.avatar}</span>
              <span>{activeKid?.name}</span>
              {onEditActiveKid && (
                <button
                  type="button"
                  onClick={onEditActiveKid}
                  className="p-1 text-slate-400 hover:text-sky-300 rounded-lg hover:bg-slate-750 transition-colors ml-1 cursor-pointer"
                  title="Edit child name"
                >
                  <Pencil className="w-3 h-3" />
                </button>
              )}
            </div>
          )}

          {/* Stars & Streak Pill */}
          <button
            onClick={onOpenRewards}
            className="flex items-center gap-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 px-2.5 sm:px-3 py-1.5 rounded-2xl transition-all cursor-pointer group"
            title="View Rewards & Badges"
          >
            <div className="flex items-center gap-1 text-amber-400 font-bold text-xs sm:text-sm">
              <Star className="w-4 h-4 fill-amber-400 animate-wiggle" />
              <span>{activeKid?.stars || 0}</span>
            </div>
            <div className="h-3 w-px bg-amber-500/30 hidden xs:block" />
            <div className="flex items-center gap-1 text-orange-400 font-bold text-xs sm:text-sm hidden xs:flex" title="Daily Streak">
              <Flame className="w-4 h-4 fill-orange-400" />
              <span>{activeKid?.streak || 0}d</span>
            </div>
          </button>
        </div>

        {/* Action Buttons: Chat, Assign Task, Settings */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Live Gemini Chat Button */}
          <button
            onClick={onOpenChat}
            className="relative flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl text-xs sm:text-sm font-semibold shadow-lg shadow-purple-500/20 transition-all active:scale-95 cursor-pointer"
            title="Chat with RoboBuddy using Gemini AI"
          >
            <MessageCircle className="w-4 h-4" />
            <span className="hidden md:inline">Buddy Chat</span>
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500"></span>
            </span>
          </button>

          {/* New Task Button */}
          <button
            onClick={onOpenNewTask}
            className="flex items-center gap-1.5 bg-gradient-to-r from-sky-500 to-emerald-500 hover:from-sky-400 hover:to-emerald-400 text-white px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl text-xs sm:text-sm font-semibold shadow-lg shadow-emerald-500/20 transition-all active:scale-95 cursor-pointer"
            title="Assign New Task Reminder"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Assign Task</span>
          </button>

          {/* Settings Button */}
          <button
            onClick={onOpenSettings}
            className="p-2 sm:p-2.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-2xl transition-all cursor-pointer border border-slate-700/50"
            title="Bot & Voice Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};

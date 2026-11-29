import React, { useState } from 'react';
import { X, Check, Sparkles, Smile, Palette, User } from 'lucide-react';
import { KidProfile } from '../types';
import { audioService } from '../services/audioService';

interface EditKidModalProps {
  kid: KidProfile;
  onSave: (updatedKid: KidProfile, oldName: string) => void;
  onClose: () => void;
}

const AVATAR_PRESETS = [
  '🦁', '🦄', '🚀', '🦖', '🐱', '🐶',
  '🐼', '🦊', '🦸', '⭐', '🤖', '👑',
  '🐬', '🐯', '⚽', '🎨', '🏎️', '🧙'
];

const COLOR_PRESETS = [
  { name: 'Sky Blue', hex: '#38bdf8', bgClass: 'bg-sky-400' },
  { name: 'Bubblegum Pink', hex: '#f472b6', bgClass: 'bg-pink-400' },
  { name: 'Emerald Green', hex: '#34d399', bgClass: 'bg-emerald-400' },
  { name: 'Sunny Gold', hex: '#fbbf24', bgClass: 'bg-amber-400' },
  { name: 'Cosmic Purple', hex: '#a855f7', bgClass: 'bg-purple-400' },
  { name: 'Coral Flame', hex: '#fb7185', bgClass: 'bg-rose-400' },
  { name: 'Electric Indigo', hex: '#818cf8', bgClass: 'bg-indigo-400' }
];

export const EditKidModal: React.FC<EditKidModalProps> = ({ kid, onSave, onClose }) => {
  const [name, setName] = useState<string>(kid.name);
  const [avatar, setAvatar] = useState<string>(kid.avatar);
  const [color, setColor] = useState<string>(kid.color || '#38bdf8');
  const [error, setError] = useState<string>('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Please enter your child's name!");
      return;
    }
    audioService.playTap();
    onSave(
      {
        ...kid,
        name: trimmed,
        avatar,
        color
      },
      kid.name
    );
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-slate-900 border border-slate-700/80 rounded-3xl p-5 sm:p-7 shadow-2xl overflow-hidden">
        {/* Ambient background glow matching chosen color */}
        <div
          className="absolute -top-12 -right-12 w-40 h-40 rounded-full blur-3xl opacity-20 pointer-events-none transition-all duration-300"
          style={{ backgroundColor: color }}
        />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl shadow-md transition-transform"
              style={{ backgroundColor: `${color}25`, border: `1.5px solid ${color}60` }}
            >
              <span>{avatar}</span>
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-black text-white">Edit Child Profile</h2>
              <p className="text-xs text-slate-400">Update name, avatar emoji, and profile color</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-5 mt-5">
          {/* Live Preview Card */}
          <div className="p-3.5 rounded-2xl bg-slate-800/60 border border-slate-700/60 flex items-center gap-3.5">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shadow-inner flex-shrink-0"
              style={{ backgroundColor: `${color}25`, border: `2px solid ${color}` }}
            >
              {avatar}
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Preview</span>
              <h3 className="text-base sm:text-lg font-bold text-white truncate">
                {name.trim() || 'Enter name below...'}
              </h3>
              <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                <span className="text-amber-400 font-bold font-mono">⭐ {kid.stars} stars</span>
                <span>•</span>
                <span className="text-orange-400 font-bold font-mono">🔥 {kid.streak}d streak</span>
              </p>
            </div>
          </div>

          {/* Child Name Input */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-sky-400" />
              Child's Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Leo, Mia, Oliver, Sophia"
              autoFocus
              className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3.5 py-2.5 text-sm sm:text-base font-semibold text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
            />
            {error && <p className="text-xs text-rose-400 mt-1 font-semibold">{error}</p>}
          </div>

          {/* Avatar Emoji Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 flex items-center gap-1.5">
              <Smile className="w-3.5 h-3.5 text-pink-400" />
              Choose Avatar
            </label>
            <div className="grid grid-cols-6 gap-2">
              {AVATAR_PRESETS.map((emoji) => {
                const isSelected = avatar === emoji;
                return (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => {
                      setAvatar(emoji);
                      audioService.playTap();
                    }}
                    className={`h-11 rounded-xl text-xl flex items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-sky-500/20 border-2 border-sky-400 scale-105 shadow-md shadow-sky-500/20'
                        : 'bg-slate-800/80 border border-slate-700 hover:bg-slate-700/80 hover:scale-105'
                    }`}
                  >
                    {emoji}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Color Theme Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-emerald-400" />
              Profile Color
            </label>
            <div className="flex items-center gap-2.5 flex-wrap">
              {COLOR_PRESETS.map((c) => {
                const isSelected = color.toLowerCase() === c.hex.toLowerCase();
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => setColor(c.hex)}
                    title={c.name}
                    className={`w-8 h-8 rounded-full transition-all cursor-pointer flex items-center justify-center border-2 ${
                      isSelected
                        ? 'border-white scale-110 shadow-lg'
                        : 'border-transparent opacity-80 hover:opacity-100 hover:scale-105'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  >
                    {isSelected && <Check className="w-4 h-4 text-slate-950 stroke-[3]" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-sky-500/20 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Save Name</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

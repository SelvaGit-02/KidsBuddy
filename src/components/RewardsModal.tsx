import React from 'react';
import { X, Star, Flame, Award, CheckCircle, Lock } from 'lucide-react';
import { KidProfile, Badge } from '../types';

interface RewardsModalProps {
  kidProfile?: KidProfile;
  badges: Badge[];
  onClose: () => void;
}

export const RewardsModal: React.FC<RewardsModalProps> = ({
  kidProfile,
  badges,
  onClose
}) => {
  const currentStars = kidProfile?.stars || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-xl bg-slate-900 border border-amber-500/30 rounded-3xl p-5 sm:p-7 shadow-2xl overflow-hidden">
        {/* Glow */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-2xl">
              🏆
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
                <span>{kidProfile?.name || 'Super Kid'}'s Trophy Room</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-400">
                Finish daily tasks on time to unlock badges & power up!
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Score & Streak Stats Banner */}
        <div className="grid grid-cols-2 gap-3 my-5">
          <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center">
              <Star className="w-7 h-7 text-amber-400 fill-amber-400 animate-wiggle" />
            </div>
            <div>
              <span className="text-xs uppercase font-bold text-amber-300 tracking-wider">Total Stars</span>
              <div className="text-2xl sm:text-3xl font-black text-white">{currentStars}</div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-orange-500/20 to-rose-500/10 border border-orange-500/30 rounded-2xl p-4 flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-orange-500/20 flex items-center justify-center">
              <Flame className="w-7 h-7 text-orange-400 fill-orange-400" />
            </div>
            <div>
              <span className="text-xs uppercase font-bold text-orange-300 tracking-wider">Day Streak</span>
              <div className="text-2xl sm:text-3xl font-black text-white">{kidProfile?.streak || 0} Days</div>
            </div>
          </div>
        </div>

        {/* Badges List */}
        <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-sky-400" />
            <span>Badges & Achievements</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {badges.map((badge) => {
              const isUnlocked = badge.unlocked || currentStars >= badge.requiredStars;
              return (
                <div
                  key={badge.id}
                  className={`flex items-start gap-3 p-3 rounded-2xl border transition-all ${
                    isUnlocked
                      ? 'bg-slate-800/90 border-amber-500/40 text-slate-100 shadow-md shadow-amber-500/5'
                      : 'bg-slate-900/60 border-slate-800 text-slate-500 opacity-60'
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0 border ${
                      isUnlocked
                        ? 'bg-amber-500/20 border-amber-500/40'
                        : 'bg-slate-800 border-slate-700'
                    }`}
                  >
                    {badge.icon}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <h4 className="text-sm font-bold text-white truncate">{badge.title}</h4>
                      {isUnlocked ? (
                        <CheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                      ) : (
                        <Lock className="w-3.5 h-3.5 text-slate-500 flex-shrink-0" />
                      )}
                    </div>
                    <p className="text-xs text-slate-400 leading-snug mt-0.5">{badge.description}</p>
                    <div className="text-[11px] font-semibold text-amber-400/90 mt-1 flex items-center gap-1">
                      <Star className="w-3 h-3 fill-amber-400/80" />
                      <span>{badge.requiredStars} Stars required</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer tip */}
        <div className="mt-5 pt-3 border-t border-slate-800 text-center text-xs text-slate-400">
          🌟 Keep completing your daily reminders to unlock all legendary badges!
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Volume2, VolumeX, CheckCircle, Clock, Sparkles, BellRing, Star, RefreshCw } from 'lucide-react';
import { TaskItem, KidProfile } from '../types';
import { audioService } from '../services/audioService';
import { reminderEngine } from '../services/reminderEngine';
import { geminiService } from '../services/geminiService';
import { storageService } from '../services/storageService';

interface ActiveReminderModalProps {
  task: TaskItem;
  kidProfile?: KidProfile;
  onFinished: (task: TaskItem, cheerText?: string) => void;
  onSnooze: () => void;
}

export const ActiveReminderModal: React.FC<ActiveReminderModalProps> = ({
  task,
  kidProfile,
  onFinished,
  onSnooze
}) => {
  const [isFinishing, setIsFinishing] = useState<boolean>(false);
  const [isPlayingAudio, setIsPlayingAudio] = useState<boolean>(false);

  const handleReplayVoice = () => {
    setIsPlayingAudio(true);
    const settings = storageService.getSettings();
    audioService.speak(task.voiceMessage, {
      pitch: settings.voicePitch,
      rate: settings.voiceRate,
      voiceName: settings.voiceName,
      playChimeFirst: settings.soundEffects,
      onEnd: () => setIsPlayingAudio(false)
    });
  };

  const handleFinish = async () => {
    if (isFinishing) return;
    setIsFinishing(true);

    // Stop ongoing speech
    audioService.stopSpeaking();

    // Play victory fanfare sound
    audioService.playSuccess();

    // Fire joyful confetti bursts
    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.6 }
    });

    setTimeout(() => {
      confetti({
        particleCount: 60,
        angle: 60,
        spread: 55,
        origin: { x: 0 }
      });
      confetti({
        particleCount: 60,
        angle: 120,
        spread: 55,
        origin: { x: 1 }
      });
    }, 250);

    // Complete task in reminder engine
    const result = reminderEngine.finishTask(task.id);

    // Generate cheer via Gemini (or fallback cheer)
    const settings = storageService.getSettings();
    const cheer = await geminiService.generateCheer(
      task.title,
      kidProfile?.name || 'Super Kid',
      settings.geminiApiKey
    );

    // Speak cheer out loud
    audioService.speak(cheer, {
      pitch: settings.voicePitch,
      rate: settings.voiceRate,
      voiceName: settings.voiceName,
      playChimeFirst: false
    });

    if (result) {
      onFinished(result.task, cheer);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="relative w-full max-w-lg bg-gradient-to-b from-slate-900 to-slate-950 border-2 border-pink-500/50 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-pink-500/20 text-center overflow-hidden animate-wiggle">
        {/* Glow ambient background circles */}
        <div className="absolute -top-16 -left-16 w-36 h-36 bg-pink-500/20 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -right-16 w-36 h-36 bg-sky-500/20 rounded-full blur-2xl pointer-events-none" />

        {/* Top Nag Alert Pill */}
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-pink-500/20 border border-pink-500/40 text-pink-300 text-xs sm:text-sm font-bold mb-4 animate-bounce-slow">
          <BellRing className="w-4 h-4 text-pink-400 animate-spin" />
          <span>
            {task.nagCount > 1
              ? `Friendly Reminder #${task.nagCount} (Repeats every ${task.nagIntervalMinutes}m)`
              : `Time for your task! (Repeats every ${task.nagIntervalMinutes}m until finished)`}
          </span>
        </div>

        {/* Animated Robot Avatar */}
        <div className="relative mx-auto w-24 h-24 mb-4">
          <div className="w-full h-full rounded-3xl bg-gradient-to-tr from-sky-400 via-purple-500 to-pink-500 p-1 shadow-lg shadow-sky-500/30">
            <div className="w-full h-full bg-slate-900 rounded-[22px] flex items-center justify-center overflow-hidden">
              <img
                src="./bot-icon.svg"
                alt="RoboBuddy"
                className="w-16 h-16 object-contain transform animate-pulse"
              />
            </div>
          </div>
          <div className="absolute -bottom-2 -right-2 bg-amber-400 text-slate-950 text-xs font-black px-2 py-0.5 rounded-full shadow border-2 border-slate-900 flex items-center gap-1">
            <Star className="w-3 h-3 fill-slate-950" />
            <span>+{task.points || 10}</span>
          </div>
        </div>

        {/* Kid & Task Title */}
        <div className="text-sm font-semibold text-sky-400 mb-1 flex items-center justify-center gap-1.5">
          <span>{kidProfile?.avatar || '🦁'}</span>
          <span>For {kidProfile?.name || 'You'}</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-wide mb-3">
          {task.title}
        </h2>

        {/* Spoken Voice Bubble */}
        <div className="relative bg-slate-800/80 border border-slate-700/80 rounded-2xl p-4 mb-6 shadow-inner text-slate-200 text-sm sm:text-base leading-relaxed">
          <div className="flex items-start gap-3 text-left">
            <button
              onClick={handleReplayVoice}
              className="p-2 rounded-xl bg-sky-500/20 text-sky-300 hover:bg-sky-500/30 transition-all cursor-pointer flex-shrink-0"
              title="Hear voice again"
            >
              <Volume2 className={`w-5 h-5 ${isPlayingAudio ? 'animate-bounce text-pink-400' : ''}`} />
            </button>
            <p className="italic">
              "{task.voiceMessage}"
            </p>
          </div>
        </div>

        {/* Big Kid-Friendly FINISH Button */}
        <button
          onClick={handleFinish}
          disabled={isFinishing}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-black text-lg sm:text-2xl tracking-wider shadow-xl shadow-emerald-500/30 hover:shadow-emerald-500/50 transform active:scale-95 transition-all flex items-center justify-center gap-3 cursor-pointer group"
        >
          <CheckCircle className="w-7 h-7 text-slate-950 group-hover:scale-110 transition-transform" />
          <span>I FINISHED THIS TASK!</span>
          <Sparkles className="w-6 h-6 text-yellow-300 animate-spin" />
        </button>

        {/* Secondary options: Snooze or Voice replay */}
        <div className="flex items-center justify-center gap-4 mt-4 pt-2 border-t border-slate-800">
          <button
            onClick={handleReplayVoice}
            className="text-xs sm:text-sm text-slate-400 hover:text-sky-300 flex items-center gap-1.5 py-1.5 px-3 rounded-xl hover:bg-slate-800 transition-all"
          >
            <Volume2 className="w-4 h-4" />
            <span>Hear Voice Again</span>
          </button>

          <span className="text-slate-700">•</span>

          <button
            onClick={onSnooze}
            className="text-xs sm:text-sm text-slate-400 hover:text-amber-300 flex items-center gap-1.5 py-1.5 px-3 rounded-xl hover:bg-slate-800 transition-all"
          >
            <Clock className="w-4 h-4" />
            <span>Snooze 5 Mins</span>
          </button>
        </div>
      </div>
    </div>
  );
};

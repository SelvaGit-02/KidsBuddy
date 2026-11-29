import React, { useState, useEffect } from 'react';
import { 
  X, 
  Settings, 
  Key, 
  Volume2, 
  Sliders, 
  Bell, 
  Smartphone, 
  UserPlus, 
  Check, 
  ExternalLink,
  ShieldCheck,
  Sparkles,
  Users,
  Pencil
} from 'lucide-react';
import { BotSettings, KidProfile } from '../types';
import { audioService } from '../services/audioService';
import { geminiService } from '../services/geminiService';

interface SettingsModalProps {
  settings: BotSettings;
  profiles: KidProfile[];
  onSaveSettings: (settings: BotSettings) => void;
  onSaveProfiles: (profiles: KidProfile[]) => void;
  onClose: () => void;
}

const AVATAR_OPTIONS = ['🦁', '🦄', '🚀', '🦖', '🐱', '🐶', '🐼', '🦊', '🦸', '⭐'];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings: initialSettings,
  profiles: initialProfiles,
  onSaveSettings,
  onSaveProfiles,
  onClose
}) => {
  const [settings, setSettings] = useState<BotSettings>(initialSettings);
  const [profiles, setProfiles] = useState<KidProfile[]>(initialProfiles);
  const [newKidName, setNewKidName] = useState<string>('');
  const [newKidAvatar, setNewKidAvatar] = useState<string>('🦁');
  const [editingKidId, setEditingKidId] = useState<string | null>(null);
  const [editKidName, setEditKidName] = useState<string>('');
  const [editKidAvatar, setEditKidAvatar] = useState<string>('🦁');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [geminiTestStatus, setGeminiTestStatus] = useState<'idle' | 'testing' | 'success' | 'error'>('idle');
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  const [notificationPermission, setNotificationPermission] = useState<string>(
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  useEffect(() => {
    const loadVoices = () => {
      const v = audioService.getAvailableVoices();
      setVoices(v);
    };
    loadVoices();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, []);

  const handleTestVoice = () => {
    audioService.speak(
      "Beep boop! Hello there! This is how RoboBuddy will remind your kids every day! Let's do great things!",
      {
        pitch: settings.voicePitch,
        rate: settings.voiceRate,
        voiceName: settings.voiceName,
        playChimeFirst: settings.soundEffects
      }
    );
  };

  const handleTestGemini = async () => {
    if (!settings.geminiApiKey) {
      alert('Please enter a Gemini API Key first!');
      return;
    }
    setGeminiTestStatus('testing');
    try {
      const reply = await geminiService.chatWithBuddy('Say a quick friendly 1-sentence hello to test the connection.', {
        kidName: 'Friend',
        apiKey: settings.geminiApiKey
      });
      if (reply) {
        setGeminiTestStatus('success');
      } else {
        setGeminiTestStatus('error');
      }
    } catch {
      setGeminiTestStatus('error');
    }
  };

  const handleRequestNotification = async () => {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const perm = await Notification.requestPermission();
      setNotificationPermission(perm);
      if (perm === 'granted') {
        new Notification('RoboBuddy Ready!', {
          body: 'Task voice reminders and alerts are active!',
          icon: './bot-icon.svg'
        });
      }
    }
  };

  const handleAddKid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKidName.trim()) return;

    const newProfile: KidProfile = {
      id: `kid-${Date.now()}`,
      name: newKidName.trim(),
      avatar: newKidAvatar,
      stars: 10,
      streak: 1,
      color: '#38bdf8'
    };

    const updated = [...profiles, newProfile];
    setProfiles(updated);
    setNewKidName('');
  };

  const handleDeleteKid = (id: string) => {
    if (profiles.length <= 1) {
      alert('You must have at least one child profile!');
      return;
    }
    setProfiles(profiles.filter((p) => p.id !== id));
  };

  const handleStartEditKid = (kid: KidProfile) => {
    setEditingKidId(kid.id);
    setEditKidName(kid.name);
    setEditKidAvatar(kid.avatar);
  };

  const handleSaveEditKid = (id: string) => {
    const trimmed = editKidName.trim();
    if (!trimmed) return;
    setProfiles((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name: trimmed, avatar: editKidAvatar } : p))
    );
    setEditingKidId(null);
  };

  const handleSaveAll = () => {
    onSaveSettings(settings);
    onSaveProfiles(profiles);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-700 rounded-3xl p-5 sm:p-7 shadow-2xl my-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-white">Bot & Voice Settings</h2>
              <p className="text-xs text-slate-400">Configure Gemini API, voice tone, tablet screen & profiles</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-6 mt-5 max-h-[75vh] overflow-y-auto pr-1">
          {/* Section 1: Gemini API Configuration */}
          <div className="bg-slate-800/60 rounded-2xl p-4 border border-slate-700/60">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Key className="w-4 h-4 text-purple-400" />
                Gemini API Key (Live AI Interactions)
              </label>
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noreferrer"
                className="text-[11px] text-sky-400 hover:text-sky-300 flex items-center gap-1"
              >
                <span>Get Free Key</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="flex gap-2">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={settings.geminiApiKey}
                onChange={(e) => setSettings({ ...settings, geminiApiKey: e.target.value })}
                placeholder="AIzaSy... (Paste Gemini API key here)"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs sm:text-sm text-white focus:outline-none focus:ring-2 focus:ring-purple-500 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 cursor-pointer"
              >
                {showApiKey ? 'Hide' : 'Show'}
              </button>
              <button
                type="button"
                onClick={handleTestGemini}
                disabled={geminiTestStatus === 'testing'}
                className="px-3.5 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-bold shadow transition-all cursor-pointer disabled:opacity-50"
              >
                {geminiTestStatus === 'testing' ? 'Testing...' : 'Test Key'}
              </button>
            </div>

            {geminiTestStatus === 'success' && (
              <p className="text-xs text-emerald-400 font-semibold mt-2 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" />
                Gemini API Connected Successfully!
              </p>
            )}
            {geminiTestStatus === 'error' && (
              <p className="text-xs text-rose-400 font-semibold mt-2">
                Could not connect. Please check your API key and internet connection.
              </p>
            )}

            <p className="text-[11px] text-slate-400 mt-2 leading-relaxed">
              Powers live character conversation, creative superhero task reminder generation, and victory praises. Works offline with built-in smart responses even without an API key!
            </p>
          </div>

          {/* Section 2: Voice & Audio Tuning */}
          <div className="bg-slate-800/60 rounded-2xl p-4 border border-slate-700/60">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-sky-400" />
              Voice Tone & Speech Synthesis
            </h3>

            {/* Voice dropdown */}
            {voices.length > 0 && (
              <div className="mb-4">
                <label className="block text-xs text-slate-400 mb-1">Select Robot Voice</label>
                <select
                  value={settings.voiceName}
                  onChange={(e) => setSettings({ ...settings, voiceName: e.target.value })}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                >
                  <option value="">Default Friendly Voice</option>
                  {voices.map((v) => (
                    <option key={v.name} value={v.name}>
                      {v.name} ({v.lang})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Pitch & Rate Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Voice Pitch (Playful Tone)</span>
                  <span className="font-mono text-sky-400">{settings.voicePitch.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.7"
                  max="1.7"
                  step="0.05"
                  value={settings.voicePitch}
                  onChange={(e) => setSettings({ ...settings, voicePitch: parseFloat(e.target.value) })}
                  className="w-full accent-sky-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Speech Speed (Pacing for Kids)</span>
                  <span className="font-mono text-sky-400">{settings.voiceRate.toFixed(2)}x</span>
                </div>
                <input
                  type="range"
                  min="0.7"
                  max="1.3"
                  step="0.05"
                  value={settings.voiceRate}
                  onChange={(e) => setSettings({ ...settings, voiceRate: parseFloat(e.target.value) })}
                  className="w-full accent-sky-400"
                />
              </div>
            </div>

            <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-700/60">
              <label className="flex items-center gap-2 cursor-pointer text-xs text-slate-300">
                <input
                  type="checkbox"
                  checked={settings.soundEffects}
                  onChange={(e) => setSettings({ ...settings, soundEffects: e.target.checked })}
                  className="rounded text-sky-500 accent-sky-500"
                />
                <span>Play attention bell chime before speaking</span>
              </label>

              <button
                type="button"
                onClick={handleTestVoice}
                className="px-3 py-1.5 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Test Voice</span>
              </button>
            </div>
          </div>

          {/* Section 3: iPad, Android & Tablet Features */}
          <div className="bg-slate-800/60 rounded-2xl p-4 border border-slate-700/60 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-emerald-400" />
              iPad, Tablet & Mobile Optimizations
            </h3>

            {/* Keep Screen Awake / Stand Mode */}
            <div className="flex items-center justify-between py-2 border-b border-slate-700/40">
              <div>
                <div className="text-xs sm:text-sm font-semibold text-white">Stand Mode (Keep Screen Awake)</div>
                <div className="text-[11px] text-slate-400">
                  Prevents iPad / tablet screen from going to sleep while waiting for reminders
                </div>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={settings.screenWakeLock}
                  onChange={(e) => setSettings({ ...settings, screenWakeLock: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500"></div>
              </label>
            </div>

            <div className="flex items-center justify-between py-2 border-b border-slate-700/40">
              <div>
                <div className="text-xs sm:text-sm font-semibold text-white">Browser Notifications</div>
                <div className="text-[11px] text-slate-400">
                  Allow pop-up alerts on mobile or desktop when reminders trigger
                </div>
              </div>
              <button
                type="button"
                onClick={handleRequestNotification}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  notificationPermission === 'granted'
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border-slate-700'
                }`}
              >
                {notificationPermission === 'granted' ? 'Allowed' : 'Enable'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px] text-slate-400">
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 space-y-1">
                <strong className="text-sky-300 block">🍎 For iPad / iPhone (Safari):</strong>
                <p>1. Open in Safari, tap the <strong>Share</strong> button (square with arrow up ⎘).</p>
                <p>2. Tap <strong>"Add to Home Screen"</strong>.</p>
                <p>3. Make sure the iPad <strong>Mute switch</strong> or Control Center silent bell is off!</p>
              </div>

              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800 space-y-1">
                <strong className="text-emerald-300 block">🤖 For Android Tablets (Chrome):</strong>
                <p>1. Open Chrome and tap the <strong>three dots (⋮)</strong> menu.</p>
                <p>2. Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</p>
                <p>3. Tap <strong>"Wake Up RoboBuddy"</strong> once to enable sound.</p>
              </div>
            </div>
          </div>

          {/* Section 4: Children Profiles */}
          <div className="bg-slate-800/60 rounded-2xl p-4 border border-slate-700/60">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-pink-400" />
              Manage Children Profiles
            </h3>

            {/* List of profiles */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
              {profiles.map((p) => {
                const isEditing = editingKidId === p.id;
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-700/60 text-xs min-h-[46px]"
                  >
                    {isEditing ? (
                      <div className="flex items-center gap-1.5 w-full">
                        <select
                          value={editKidAvatar}
                          onChange={(e) => setEditKidAvatar(e.target.value)}
                          className="bg-slate-950 border border-slate-750 rounded-lg px-1.5 py-1 text-sm cursor-pointer"
                        >
                          {AVATAR_OPTIONS.map((a) => (
                            <option key={a} value={a}>
                              {a}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          value={editKidName}
                          onChange={(e) => setEditKidName(e.target.value)}
                          placeholder="Name"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleSaveEditKid(p.id);
                            } else if (e.key === 'Escape') {
                              setEditingKidId(null);
                            }
                          }}
                          className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-sky-500 font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveEditKid(p.id)}
                          className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 transition-colors cursor-pointer"
                          title="Save child name"
                        >
                          <Check className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingKidId(null)}
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{p.avatar}</span>
                          <span className="font-bold text-white">{p.name}</span>
                          <span className="text-amber-400 font-semibold font-mono">⭐ {p.stars}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEditKid(p)}
                            className="text-slate-400 hover:text-sky-400 p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                            title="Edit child name"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          {profiles.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleDeleteKid(p.id)}
                              className="text-slate-500 hover:text-rose-400 p-1 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                              title="Remove profile"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add new child form */}
            <form onSubmit={handleAddKid} className="flex gap-2 items-center pt-2 border-t border-slate-700/40">
              <select
                value={newKidAvatar}
                onChange={(e) => setNewKidAvatar(e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-xl px-2.5 py-1.5 text-base"
              >
                {AVATAR_OPTIONS.map((a) => (
                  <option key={a} value={a}>
                    {a}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={newKidName}
                onChange={(e) => setNewKidName(e.target.value)}
                placeholder="Child's Name (e.g. Leo, Mia)"
                className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:ring-1 focus:ring-sky-500"
              />

              <button
                type="submit"
                className="px-3 py-1.5 bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1 cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Add</span>
              </button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800 mt-5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSaveAll}
            className="px-6 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 hover:from-sky-400 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold shadow-lg shadow-sky-500/20 active:scale-95 transition-all cursor-pointer"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};

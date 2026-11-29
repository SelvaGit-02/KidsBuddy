import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Send, 
  Mic, 
  MicOff, 
  Volume2, 
  Bot, 
  Sparkles, 
  Trash2, 
  Smile, 
  Zap,
  Globe
} from 'lucide-react';
import { ChatMessage, KidProfile } from '../types';
import { geminiService } from '../services/geminiService';
import { audioService } from '../services/audioService';
import { storageService } from '../services/storageService';

interface GeminiChatModalProps {
  kidProfile?: KidProfile;
  onClose: () => void;
}

const QUICK_PROMPTS = [
  "Why do I need to drink water? 💧",
  "Tell me a funny joke! 😂",
  "Why do teeth get sugar bugs? 🪥",
  "Give me a superpower mission! 🦸",
  "Tell me a 1-minute bedtime story! 📖"
];

export const GeminiChatModal: React.FC<GeminiChatModalProps> = ({
  kidProfile,
  onClose
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const saved = storageService.getChatHistory();
    if (saved.length > 0) return saved;
    return [
      {
        id: 'msg-welcome',
        sender: 'bot',
        text: `Beep Boop! Hello ${kidProfile?.name || 'friend'}! I am RoboBuddy, your super smart robot companion! You can ask me anything about healthy habits, science, fun facts, or ask for a joke! What do you want to explore today? 🚀✨`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });

  const [inputText, setInputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isListening, setIsListening] = useState<boolean>(false);
  const [speechSupported, setSpeechSupported] = useState<boolean>(false);
  const [autoSpeakBot, setAutoSpeakBot] = useState<boolean>(true);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Check speech recognition support
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setInputText(transcript);
          handleSendMessage(transcript);
        }
        setIsListening(false);
      };

      recognition.onerror = () => {
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    storageService.saveChatHistory(messages);
  }, [messages]);

  const toggleMic = () => {
    if (!speechSupported || !recognitionRef.current) {
      alert('Speech recognition is not supported in this browser. You can type your message!');
      return;
    }

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      try {
        recognitionRef.current.start();
        setIsListening(true);
        audioService.playTap();
      } catch (e) {
        console.warn('Speech recognition error:', e);
      }
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || inputText).trim();
    if (!text || isLoading) return;

    audioService.playTap();

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText('');
    setIsLoading(true);

    try {
      const settings = storageService.getSettings();
      const botResponse = await geminiService.chatWithBuddy(text, {
        kidName: kidProfile?.name || 'Kid',
        apiKey: settings.geminiApiKey
      });

      const botMsg: ChatMessage = {
        id: `msg-bot-${Date.now()}`,
        sender: 'bot',
        text: botResponse,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, botMsg]);

      // Speak response out loud if enabled
      if (autoSpeakBot) {
        audioService.speak(botResponse, {
          pitch: settings.voicePitch,
          rate: settings.voiceRate,
          voiceName: settings.voiceName,
          playChimeFirst: false
        });
      }
    } catch {
      const fallbackMsg: ChatMessage = {
        id: `msg-bot-${Date.now()}`,
        sender: 'bot',
        text: "Beep Boop! My antennas got a little static, but remember you are a champion! What else can I help with?",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages((prev) => [...prev, fallbackMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSpeakMessage = (text: string) => {
    const settings = storageService.getSettings();
    audioService.speak(text, {
      pitch: settings.voicePitch,
      rate: settings.voiceRate,
      voiceName: settings.voiceName,
      playChimeFirst: false
    });
  };

  const handleClearHistory = () => {
    if (confirm('Clear chat history?')) {
      const resetMsg: ChatMessage = {
        id: 'msg-welcome',
        sender: 'bot',
        text: `Beep boop! Fresh slate! What would you like to ask RoboBuddy today, ${kidProfile?.name || 'friend'}? 🤖`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages([resetMsg]);
      storageService.saveChatHistory([resetMsg]);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="relative w-full max-w-2xl h-[92vh] sm:h-[85vh] bg-slate-900 border border-purple-500/40 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 bg-slate-800/90 border-b border-slate-700/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-500 to-pink-500 p-0.5 shadow-md">
              <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center">
                <img src="./bot-icon.svg" alt="RoboBuddy" className="w-7 h-7 object-contain" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white">
                  RoboBuddy Live Chat
                </h2>
                <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <Globe className="w-2.5 h-2.5" />
                  Gemini AI
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Talking with <span className="text-sky-300 font-semibold">{kidProfile?.name || 'Kid'}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            {/* Auto speak toggle */}
            <button
              onClick={() => setAutoSpeakBot(!autoSpeakBot)}
              className={`p-2 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all ${
                autoSpeakBot
                  ? 'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                  : 'bg-slate-800 text-slate-500'
              }`}
              title={autoSpeakBot ? 'Voice reading is ON' : 'Voice reading is OFF'}
            >
              <Volume2 className="w-4 h-4" />
              <span className="hidden sm:inline">Voice</span>
            </button>

            {/* Clear chat */}
            <button
              onClick={handleClearHistory}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-all cursor-pointer"
              title="Clear Chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>

            {/* Close */}
            <button
              onClick={() => {
                audioService.stopSpeaking();
                onClose();
              }}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Messages Scroll Area */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {messages.map((msg) => {
            const isBot = msg.sender === 'bot';
            return (
              <div
                key={msg.id}
                className={`flex items-start gap-2.5 ${isBot ? 'justify-start' : 'justify-end'}`}
              >
                {isBot && (
                  <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center flex-shrink-0 mt-1">
                    <img src="./bot-icon.svg" alt="Bot" className="w-5 h-5" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-3.5 shadow-md ${
                    isBot
                      ? 'bg-slate-800/95 border border-slate-700/80 text-slate-100 rounded-tl-sm'
                      : 'bg-gradient-to-r from-sky-500 to-indigo-600 text-white rounded-tr-sm'
                  }`}
                >
                  <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                  <div className="flex items-center justify-between gap-2 mt-1.5 pt-1 border-t border-white/10 text-[10px] opacity-75">
                    <span>{msg.timestamp}</span>
                    {isBot && (
                      <button
                        onClick={() => handleSpeakMessage(msg.text)}
                        className="hover:opacity-100 hover:scale-110 transition-all p-0.5 cursor-pointer"
                        title="Read this out loud"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {!isBot && (
                  <div className="w-8 h-8 rounded-xl bg-sky-500/20 border border-sky-500/40 flex items-center justify-center flex-shrink-0 text-sm mt-1">
                    {kidProfile?.avatar || '🦁'}
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-center gap-2 text-slate-400 text-xs italic pl-10">
              <div className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
              <span>RoboBuddy is thinking super fast with Gemini AI...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestions Chips */}
        <div className="px-4 py-2 bg-slate-900/90 border-t border-slate-800 overflow-x-auto flex items-center gap-2 no-scrollbar">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSendMessage(prompt)}
              className="text-xs bg-slate-800 hover:bg-purple-950/60 hover:border-purple-500/40 text-slate-300 hover:text-purple-200 border border-slate-700/70 rounded-full px-3 py-1 whitespace-nowrap transition-all cursor-pointer flex-shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-3 sm:p-4 bg-slate-800/95 border-t border-slate-700/80">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            {/* Voice input mic button */}
            {speechSupported && (
              <button
                type="button"
                onClick={toggleMic}
                className={`p-3 rounded-2xl transition-all cursor-pointer ${
                  isListening
                    ? 'bg-rose-500 text-white animate-pulse shadow-lg shadow-rose-500/40'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-200'
                }`}
                title={isListening ? 'Listening... click to stop' : 'Tap to speak your question!'}
              >
                {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-sky-400" />}
              </button>
            )}

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={isListening ? "Listening to your voice..." : "Ask RoboBuddy anything..."}
              className="flex-1 bg-slate-900 border border-slate-700 rounded-2xl px-4 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
            />

            <button
              type="submit"
              disabled={!inputText.trim() || isLoading}
              className="p-3 rounded-2xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-lg shadow-purple-500/20 active:scale-95 transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

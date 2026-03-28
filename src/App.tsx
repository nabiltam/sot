import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Mic, MicOff, MessageSquare, Volume2, VolumeX, Sparkles, X, Settings, User, UserCircle } from 'lucide-react';
import { useGeminiLive } from './hooks/useGeminiLive';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const VOICES = [
  { id: 'Zephyr', name: 'زيفر (افتراضي)', gender: 'male' },
  { id: 'Kore', name: 'كوري (أنثى)', gender: 'female' },
  { id: 'Puck', name: 'بوك (ذكر)', gender: 'male' },
];

const DIALECTS = [
  { id: 'standard', name: 'عربي بسيط' },
  { id: 'algerian', name: 'لهجة جزائرية' },
  { id: 'moroccan', name: 'لهجة مغربية' },
  { id: 'maghreb_mix', name: 'مزيج مغاربي' },
];

export default function App() {
  const { isConnected, isConnecting, connect, disconnect, transcript, isInterrupted } = useGeminiLive();
  const [showTranscript, setShowTranscript] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [selectedVoice, setSelectedVoice] = useState(() => {
    return localStorage.getItem('voice-ai-selected-voice') || 'Zephyr';
  });
  const [selectedDialect, setSelectedDialect] = useState(() => {
    return localStorage.getItem('voice-ai-selected-dialect') || 'standard';
  });
  const transcriptEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    localStorage.setItem('voice-ai-selected-voice', selectedVoice);
  }, [selectedVoice]);

  useEffect(() => {
    localStorage.setItem('voice-ai-selected-dialect', selectedDialect);
  }, [selectedDialect]);

  useEffect(() => {
    if (transcriptEndRef.current) {
      transcriptEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [transcript]);

  const toggleConnection = () => {
    if (isConnected) {
      disconnect();
    } else {
      connect(selectedVoice, selectedDialect);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center p-6 overflow-hidden">
      {/* Immersive Background */}
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="atmosphere absolute inset-0" />
      </div>

      {/* Header */}
      <header className="absolute top-0 left-0 w-full p-8 flex justify-between items-center z-20">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-accent flex items-center justify-center shadow-lg shadow-accent/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-serif italic tracking-wide">صوت الذكاء</h1>
            <p className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-sans">Gemini Live AI</p>
          </div>
        </div>
        
        <div className="flex gap-2">
          <button 
            onClick={() => setShowSettings(!showSettings)}
            className="p-3 rounded-full glass hover:bg-white/10 transition-colors"
            title="الإعدادات"
          >
            <Settings className="w-5 h-5 text-white/70" />
          </button>
          <button 
            onClick={() => setShowTranscript(!showTranscript)}
            className="p-3 rounded-full glass hover:bg-white/10 transition-colors"
            title="سجل المحادثة"
          >
            <MessageSquare className="w-5 h-5 text-white/70" />
          </button>
        </div>
      </header>

      {/* Main Interaction Area */}
      <main className="flex flex-col items-center gap-12 z-10 w-full max-w-md">
        <div className="relative">
          {/* Visualizer / Status Ring */}
          <div className={cn(
            "w-64 h-64 rounded-full flex items-center justify-center transition-all duration-700",
            isConnected ? "scale-110" : "scale-100"
          )}>
            <AnimatePresence>
              {isConnected && (
                <>
                  <motion.div 
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1.2, opacity: 0.2 }}
                    exit={{ scale: 0.8, opacity: 0 }}
                    transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                    className="absolute inset-0 rounded-full bg-accent"
                  />
                  <motion.div 
                    initial={{ scale: 0.9, opacity: 0 }}
                    animate={{ scale: 1.4, opacity: 0.1 }}
                    exit={{ scale: 0.9, opacity: 0 }}
                    transition={{ repeat: Infinity, duration: 3, ease: "easeInOut", delay: 0.5 }}
                    className="absolute inset-0 rounded-full bg-accent"
                  />
                </>
              )}
            </AnimatePresence>
            
            <div className={cn(
              "w-48 h-48 rounded-full glass flex items-center justify-center relative z-10 transition-all duration-500",
              isConnected ? "border-accent/40 shadow-[0_0_50px_rgba(255,78,0,0.2)]" : "border-white/10"
            )}>
              <AnimatePresence mode="wait">
                {isConnecting ? (
                  <motion.div
                    key="connecting"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-2"
                  >
                    <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
                    <span className="text-xs text-white/40 uppercase tracking-widest">جاري الاتصال</span>
                  </motion.div>
                ) : isConnected ? (
                  <motion.div
                    key="connected"
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    className="flex flex-col items-center gap-4"
                  >
                    <div className="flex gap-1 items-end h-8">
                      {[...Array(5)].map((_, i) => (
                        <motion.div
                          key={i}
                          animate={{ height: [8, 24, 12, 32, 8] }}
                          transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }}
                          className="w-1.5 bg-accent rounded-full"
                        />
                      ))}
                    </div>
                    <span className="text-xs text-accent uppercase tracking-widest font-bold">متصل الآن</span>
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-2"
                  >
                    <Mic className="w-12 h-12 text-white/20" />
                    <span className="text-xs text-white/30 uppercase tracking-widest">اضغط للبدء</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Control Button */}
        <button
          onClick={toggleConnection}
          disabled={isConnecting}
          className={cn(
            "group relative px-10 py-5 rounded-full font-sans font-semibold tracking-widest uppercase text-sm transition-all duration-500 overflow-hidden",
            isConnected 
              ? "bg-white text-black hover:bg-white/90" 
              : "bg-accent text-white hover:bg-accent/90 shadow-xl shadow-accent/20"
          )}
        >
          <span className="relative z-10 flex items-center gap-3">
            {isConnected ? (
              <>
                <MicOff className="w-5 h-5" />
                إنهاء المحادثة
              </>
            ) : (
              <>
                <Mic className="w-5 h-5" />
                ابدأ التحدث
              </>
            )}
          </span>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
        </button>
      </main>

      {/* Settings Overlay */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 z-40 flex items-center justify-center p-6 bg-black/40 backdrop-blur-sm"
          >
            <motion.div className="glass w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl">
              <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
                <h3 className="font-serif italic text-lg">إعدادات الصوت</h3>
                <button onClick={() => setShowSettings(false)} className="p-2 hover:bg-white/10 rounded-full">
                  <X className="w-5 h-5 text-white/50" />
                </button>
              </div>
              
              <div className="p-6 space-y-6 max-h-[60vh] overflow-y-auto scrollbar-hide">
                <div>
                  <p className="text-xs text-white/40 uppercase tracking-widest mb-3">اختر صوت المساعد</p>
                  <div className="space-y-2">
                    {VOICES.map((voice) => (
                      <button
                        key={voice.id}
                        onClick={() => setSelectedVoice(voice.id)}
                        disabled={isConnected}
                        className={cn(
                          "w-full p-4 rounded-2xl flex items-center justify-between border transition-all duration-300",
                          selectedVoice === voice.id 
                            ? "bg-accent/20 border-accent text-white" 
                            : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10",
                          isConnected && "opacity-50 cursor-not-allowed"
                        )}
                      >
                        <div className="flex items-center gap-3">
                          {voice.gender === 'female' ? <UserCircle className="w-5 h-5" /> : <User className="w-5 h-5" />}
                          <span className="text-sm font-medium">{voice.name}</span>
                        </div>
                        {selectedVoice === voice.id && (
                          <div className="w-2 h-2 rounded-full bg-accent shadow-[0_0_8px_rgba(255,78,0,0.8)]" />
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-white/40 uppercase tracking-widest mb-3">اختر اللهجة</p>
                  <div className="grid grid-cols-2 gap-2">
                    {DIALECTS.map((dialect) => (
                      <button
                        key={dialect.id}
                        onClick={() => setSelectedDialect(dialect.id)}
                        disabled={isConnected}
                        className={cn(
                          "p-3 rounded-xl text-xs font-medium border transition-all duration-300",
                          selectedDialect === dialect.id 
                            ? "bg-accent/20 border-accent text-white" 
                            : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10",
                          isConnected && "opacity-50 cursor-not-allowed"
                        )}
                      >
                        {dialect.name}
                      </button>
                    ))}
                  </div>
                </div>

                {isConnected && (
                  <p className="text-[10px] text-accent/60 text-center italic">
                    يجب إنهاء المحادثة الحالية لتغيير الإعدادات
                  </p>
                )}
              </div>
              
              <div className="p-6 bg-white/5 flex justify-end">
                <button 
                  onClick={() => setShowSettings(false)}
                  className="px-6 py-2 rounded-full bg-white/10 text-white text-xs font-bold uppercase tracking-widest hover:bg-white/20 transition-colors"
                >
                  إغلاق
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Transcript Overlay */}
      <AnimatePresence>
        {showTranscript && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-x-6 bottom-32 top-24 z-30 glass rounded-3xl overflow-hidden flex flex-col max-w-2xl mx-auto"
          >
            <div className="p-6 border-b border-white/10 flex justify-between items-center bg-white/5">
              <h3 className="font-serif italic text-lg">سجل المحادثة</h3>
              <button onClick={() => setShowTranscript(false)} className="p-2 hover:bg-white/10 rounded-full">
                <X className="w-5 h-5 text-white/50" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {transcript.length === 0 ? (
                <div className="h-full flex items-center justify-center text-white/20 italic font-serif">
                  لا توجد رسائل بعد...
                </div>
              ) : (
                transcript.map((item, idx) => (
                  <motion.div
                    initial={{ opacity: 0, x: item.role === 'user' ? 20 : -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={idx}
                    className={cn(
                      "flex flex-col max-w-[85%]",
                      item.role === 'user' ? "ml-auto items-end" : "mr-auto items-start"
                    )}
                  >
                    <span className="text-[10px] uppercase tracking-widest text-white/30 mb-1">
                      {item.role === 'user' ? 'أنت' : 'صوت الذكاء'}
                    </span>
                    <div className={cn(
                      "p-4 rounded-2xl text-sm leading-relaxed",
                      item.role === 'user' 
                        ? "bg-accent/20 text-accent border border-accent/20 rounded-tr-none" 
                        : "bg-white/10 text-white/90 border border-white/10 rounded-tl-none"
                    )}>
                      {item.text}
                    </div>
                  </motion.div>
                ))
              )}
              <div ref={transcriptEndRef} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Status */}
      <footer className="absolute bottom-8 w-full px-8 flex justify-center z-10">
        <div className="flex items-center gap-6 text-[10px] uppercase tracking-[0.3em] text-white/20 font-sans">
          <div className="flex items-center gap-2">
            <div className={cn("w-1.5 h-1.5 rounded-full", isConnected ? "bg-green-500 animate-pulse" : "bg-white/20")} />
            <span>الحالة: {isConnected ? 'متصل' : 'غير متصل'}</span>
          </div>
          <div className="w-px h-3 bg-white/10" />
          <div className="flex items-center gap-2">
            <Volume2 className="w-3 h-3" />
            <span>الصوت: نشط</span>
          </div>
          <div className="w-px h-3 bg-white/10" />
          <div className="flex items-center gap-2">
            <User className="w-3 h-3" />
            <span>{VOICES.find(v => v.id === selectedVoice)?.name} | {DIALECTS.find(d => d.id === selectedDialect)?.name}</span>
          </div>
        </div>
      </footer>
      
      {/* Interruption Indicator */}
      <AnimatePresence>
        {isInterrupted && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none"
          >
            <div className="bg-red-500/20 border border-red-500/50 backdrop-blur-xl px-6 py-3 rounded-full flex items-center gap-3">
              <VolumeX className="w-5 h-5 text-red-500" />
              <span className="text-red-500 text-xs font-bold uppercase tracking-widest">تمت المقاطعة</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Session, MoodLog } from '../types';
import { GlassCard } from './GlassCard';
import { Timer, Heart, ArrowRight, CheckCircle } from 'lucide-react';

interface SessionOverlayProps {
  session: Session;
  onComplete: (log: MoodLog) => void;
  onCancel: () => void;
}

export const SessionOverlay: React.FC<SessionOverlayProps> = ({ session, onComplete, onCancel }) => {
  const [timeLeft, setTimeLeft] = useState(session.duration);
  const [step, setStep] = useState<'before' | 'active' | 'after'>('before');
  const [moodBefore, setMoodBefore] = useState(5);
  const [moodAfter, setMoodAfter] = useState(5);

  useEffect(() => {
    if (step === 'active' && timeLeft > 0) {
      const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
      return () => clearInterval(timer);
    } else if (step === 'active' && timeLeft === 0) {
      setStep('after');
    }
  }, [step, timeLeft]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = s % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xl">
      <AnimatePresence mode="wait">
        {step === 'before' && (
          <motion.div key="before" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
            <GlassCard className="p-10 max-w-md w-full space-y-8">
              <div className="space-y-2">
                <h3 className="text-3xl font-light italic">{session.title}</h3>
                <p className="text-white/50 text-sm">{session.description}</p>
              </div>
              
              <div className="space-y-4">
                <label className="text-xs uppercase tracking-widest text-white/40 font-bold flex items-center gap-2">
                  <Heart size={14} /> How are you feeling now? (1-10)
                </label>
                <input 
                  type="range" min="1" max="10" value={moodBefore} 
                  onChange={(e) => setMoodBefore(parseInt(e.target.value))}
                  className="w-full accent-white"
                />
                <div className="flex justify-between text-[10px] text-white/30">
                  <span>STRESSED</span>
                  <span>PEACEFUL</span>
                </div>
              </div>

              <div className="flex gap-4">
                <button onClick={onCancel} className="flex-1 py-4 rounded-2xl bg-white/5 hover:bg-white/10 transition-colors text-sm font-medium">Cancel</button>
                <button onClick={() => setStep('active')} className="flex-1 py-4 rounded-2xl bg-white text-black hover:scale-105 transition-all text-sm font-bold flex items-center justify-center gap-2">
                  Start Session <ArrowRight size={16} />
                </button>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {step === 'active' && (
          <motion.div key="active" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="text-center space-y-12">
            <div className="space-y-4">
              <div className="text-8xl font-thin tracking-tighter tabular-nums">{formatTime(timeLeft)}</div>
              <div className="text-xs tracking-[0.4em] uppercase text-white/40 font-bold flex items-center justify-center gap-2">
                <Timer size={14} /> Session in Progress
              </div>
            </div>
            
            <div className="flex flex-col items-center gap-4">
              <div className="w-24 h-24 rounded-full border-2 border-white/10 flex items-center justify-center relative">
                <motion.div 
                  animate={{ scale: [1, 1.2, 1] }} 
                  transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute inset-0 rounded-full bg-white/5"
                />
                <span className="text-[10px] uppercase tracking-widest text-white/60">Breathe</span>
              </div>
            </div>

            <button onClick={onCancel} className="text-white/30 hover:text-white transition-colors text-xs uppercase tracking-widest">End Early</button>
          </motion.div>
        )}

        {step === 'after' && (
          <motion.div key="after" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
            <GlassCard className="p-10 max-w-md w-full space-y-8 text-center">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-green-500/20 text-green-500 flex items-center justify-center">
                  <CheckCircle size={32} />
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="text-3xl font-light italic">Session Complete</h3>
                <p className="text-white/50 text-sm">Take a moment to notice how you feel.</p>
              </div>

              <div className="space-y-4 text-left">
                <label className="text-xs uppercase tracking-widest text-white/40 font-bold flex items-center gap-2">
                  <Heart size={14} /> Current feeling (1-10)
                </label>
                <input 
                  type="range" min="1" max="10" value={moodAfter} 
                  onChange={(e) => setMoodAfter(parseInt(e.target.value))}
                  className="w-full accent-white"
                />
              </div>

              <button 
                onClick={() => onComplete({ timestamp: Date.now(), moodBefore, moodAfter, sessionId: session.id })}
                className="w-full py-4 rounded-2xl bg-white text-black hover:scale-105 transition-all text-sm font-bold"
              >
                Save & Close
              </button>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

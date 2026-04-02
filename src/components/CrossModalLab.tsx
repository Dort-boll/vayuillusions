import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GlassCard } from './GlassCard';
import { Volume2, Eye, RefreshCw, Zap, Activity, Brain } from 'lucide-react';
import { AudioSettings, VisualSettings } from '../types';

interface CrossModalLabProps {
  activeTab: string;
  audioSettings: AudioSettings;
  visualSettings: VisualSettings;
  onAudioChange: (settings: Partial<AudioSettings>) => void;
  onVisualChange: (settings: Partial<VisualSettings>) => void;
}

export const CrossModalLab: React.FC<CrossModalLabProps> = ({ 
  activeTab, 
  audioSettings, 
  visualSettings, 
  onAudioChange, 
  onVisualChange 
}) => {
  const [experiment, setExperiment] = useState<'binaural' | 'entrainment' | 'synesthesia'>('binaural');
  const [isActive, setIsActive] = useState(false);
  const [frequency, setFrequency] = useState(40); // Gamma frequency
  
  const toggleExperiment = () => {
    if (isActive) {
      setIsActive(false);
      onAudioChange({ isPlaying: false });
    } else {
      setIsActive(true);
      if (experiment === 'binaural') {
        onAudioChange({ isPlaying: true, binauralFreq: frequency });
      } else if (experiment === 'entrainment') {
        onVisualChange({ speed: frequency / 10 });
      }
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
        {(['binaural', 'entrainment', 'synesthesia'] as const).map(e => (
          <button
            key={e}
            onClick={() => { setExperiment(e); setIsActive(false); }}
            className={`px-6 py-3 rounded-2xl text-[10px] uppercase tracking-widest font-bold border transition-all whitespace-nowrap ${experiment === e ? 'bg-white text-black border-white shadow-[0_0_20px_rgba(255,255,255,0.2)]' : 'bg-white/5 text-white/40 border-white/10 hover:border-white/30'}`}
          >
            {e} Lab
          </button>
        ))}
      </div>

      <GlassCard className="p-8 md:p-12 min-h-[500px] flex flex-col items-center justify-center text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-white/[0.02] to-transparent pointer-events-none" />
        
        <AnimatePresence mode="wait">
          <motion.div 
            key={experiment}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="space-y-12 relative z-10 w-full max-w-2xl"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-3 text-white/30">
                {experiment === 'binaural' && <Volume2 size={24} />}
                {experiment === 'entrainment' && <Zap size={24} />}
                {experiment === 'synesthesia' && <Activity size={24} />}
                <span className="text-[10px] uppercase tracking-[0.4em] font-bold">Neural Protocol</span>
              </div>
              
              <h3 className="text-4xl md:text-5xl font-light italic tracking-tight">
                {experiment === 'binaural' && 'Binaural Integration'}
                {experiment === 'entrainment' && 'Photic Entrainment'}
                {experiment === 'synesthesia' && 'Cross-Modal Synesthesia'}
              </h3>
              
              <p className="text-sm text-white/40 leading-relaxed max-w-lg mx-auto font-light">
                {experiment === 'binaural' && 'Utilising phase-shifted frequencies to induce specific brainwave states through auditory beat perception.'}
                {experiment === 'entrainment' && 'Synchronising neural oscillations with rhythmic visual stimuli to modulate cognitive performance.'}
                {experiment === 'synesthesia' && 'Mapping auditory spectral data to visual geometry to create a unified sensory experience.'}
              </p>
            </div>

            <div className="space-y-8">
              <div className="flex flex-col items-center gap-6">
                <div className="flex items-center gap-8">
                  <div className="flex flex-col items-center">
                    <span className="text-[8px] uppercase tracking-widest text-white/20 mb-2">Target Frequency</span>
                    <div className="text-4xl font-mono tracking-tighter text-white/90">{frequency}Hz</div>
                  </div>
                  <div className="w-px h-12 bg-white/10" />
                  <div className="flex flex-col items-center">
                    <span className="text-[8px] uppercase tracking-widest text-white/20 mb-2">Brain State</span>
                    <div className="text-sm uppercase tracking-widest text-white/60 font-bold">
                      {frequency >= 30 ? 'Gamma' : frequency >= 13 ? 'Beta' : frequency >= 8 ? 'Alpha' : 'Theta'}
                    </div>
                  </div>
                </div>

                <input 
                  type="range"
                  min="1"
                  max="60"
                  value={frequency}
                  onChange={(e) => setFrequency(parseInt(e.target.value))}
                  className="w-full max-w-md accent-white opacity-50 hover:opacity-100 transition-opacity"
                />
              </div>

              <button
                onClick={toggleExperiment}
                className={`group relative px-12 py-5 rounded-2xl text-[10px] font-bold uppercase tracking-[0.3em] transition-all overflow-hidden ${isActive ? 'bg-white/10 text-white border border-white/20' : 'bg-white text-black'}`}
              >
                <div className="relative z-10 flex items-center gap-3">
                  {isActive ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Deactivate Protocol
                    </>
                  ) : (
                    <>
                      <Brain size={16} />
                      Initialise Experiment
                    </>
                  )}
                </div>
                {isActive && (
                  <motion.div 
                    layoutId="active-glow"
                    className="absolute inset-0 bg-white/5 blur-xl"
                  />
                )}
              </button>
            </div>

            {isActive && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center justify-center gap-8 pt-8"
              >
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-[10px] uppercase tracking-widest text-white/40">Neural Sync Active</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                  <span className="text-[10px] uppercase tracking-widest text-white/40">Phase Alignment: 98%</span>
                </div>
              </motion.div>
            )}
          </motion.div>
        </AnimatePresence>
      </GlassCard>
    </div>
  );
};

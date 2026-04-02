import React from 'react';
import { AudioSettings, VisualSettings, BrainState, PRESETS } from '../types';
import { GlassCard } from './GlassCard';
import { Play, Pause, Volume2, Zap } from 'lucide-react';
import { cn } from '../lib/utils';

interface ControlsProps {
  audio: AudioSettings;
  visual: VisualSettings;
  onAudioChange: (settings: Partial<AudioSettings>) => void;
  onVisualChange: (settings: Partial<VisualSettings>) => void;
  onTogglePlay: () => void;
  activeState: BrainState;
  onStateChange: (state: BrainState) => void;
}

export const Controls: React.FC<ControlsProps> = ({
  audio,
  visual,
  onAudioChange,
  onVisualChange,
  onTogglePlay,
  activeState,
  onStateChange
}) => {
  return (
    <div className="w-full flex flex-col gap-4">
      <GlassCard className="p-6 flex flex-col items-stretch gap-6 bg-white/[0.03] border-white/10 backdrop-blur-2xl">
        <div className="flex items-center gap-4">
          <button
            onClick={onTogglePlay}
            className="w-12 h-12 rounded-2xl bg-white text-black flex items-center justify-center hover:scale-105 active:scale-95 transition-all shadow-xl group"
          >
            {audio.isPlaying ? <Pause fill="currentColor" size={20} /> : <Play fill="currentColor" size={20} className="ml-1" />}
          </button>
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-[0.2em] text-white/30 font-bold">Audio Engine</span>
            <span className="text-sm font-light tracking-wide text-white/90">{audio.isPlaying ? 'Active' : 'Standby'}</span>
          </div>
        </div>

        <div className="h-px w-full bg-white/5" />

        <div className="space-y-6">
          {/* Audio Controls */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold flex items-center gap-2">
                <Volume2 size={12} /> Amplitude
              </label>
              <span className="text-[10px] font-mono text-white/60">{Math.round(audio.volume * 100)}%</span>
            </div>
            <div className="relative h-6 flex items-center">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={audio.volume}
                onChange={(e) => onAudioChange({ volume: parseFloat(e.target.value) })}
                className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-white"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <span className="text-[9px] uppercase tracking-[0.1em] text-white/20">Beat Sync</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={audio.beatIntensity}
                  onChange={(e) => onAudioChange({ beatIntensity: parseFloat(e.target.value) })}
                  className="w-full h-1 bg-white/5 rounded-full appearance-none cursor-pointer accent-white/40"
                />
              </div>
              <div className="space-y-2">
                <span className="text-[9px] uppercase tracking-[0.1em] text-white/20">Stereo Width</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={audio.channelSeparation}
                  onChange={(e) => onAudioChange({ channelSeparation: parseFloat(e.target.value) })}
                  className="w-full h-1 bg-white/5 rounded-full appearance-none cursor-pointer accent-white/40"
                />
              </div>
            </div>
          </div>

          {/* Visual Controls */}
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <label className="text-[10px] uppercase tracking-[0.2em] text-white/40 font-bold flex items-center gap-2">
                <Zap size={12} /> Intensity
              </label>
              <span className="text-[10px] font-mono text-white/60">{Math.round(visual.intensity * 100)}%</span>
            </div>
            <div className="relative h-6 flex items-center">
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={visual.intensity}
                onChange={(e) => onVisualChange({ intensity: parseFloat(e.target.value) })}
                className="w-full h-1 bg-white/10 rounded-full appearance-none cursor-pointer accent-white"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <span className="text-[9px] uppercase tracking-[0.1em] text-white/20">Temporal Speed</span>
                <input
                  type="range"
                  min="0"
                  max="2"
                  step="0.01"
                  value={visual.speed}
                  onChange={(e) => onVisualChange({ speed: parseFloat(e.target.value) })}
                  className="w-full h-1 bg-white/5 rounded-full appearance-none cursor-pointer accent-white/40"
                />
              </div>
              <div className="space-y-2">
                <span className="text-[9px] uppercase tracking-[0.1em] text-white/20">Distortion</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={visual.distortion}
                  onChange={(e) => onVisualChange({ distortion: parseFloat(e.target.value) })}
                  className="w-full h-1 bg-white/5 rounded-full appearance-none cursor-pointer accent-white/40"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <button 
              onClick={() => onVisualChange({ intensity: 0.5, speed: 1, distortion: 0.5, kaleidoscope: 0 })}
              className="text-[9px] uppercase tracking-[0.2em] text-white/20 hover:text-white/60 transition-colors"
            >
              Reset Parameters
            </button>
            <div className="flex gap-2">
              <button 
                onClick={() => onAudioChange({ isochronic: !audio.isochronic })}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-[9px] uppercase tracking-[0.1em] font-bold border transition-all",
                  audio.isochronic ? "bg-white/10 text-white border-white/20" : "bg-white/5 text-white/20 border-white/5"
                )}
              >
                Isochronic
              </button>
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  );
};

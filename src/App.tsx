import React, { useState, useEffect, useCallback, Component, ErrorInfo, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { VisualEngine } from './components/VisualEngine';
import { Controls } from './components/Controls';
import { GlassCard } from './components/GlassCard';
import { SessionOverlay } from './components/SessionOverlay';
import { Navigation } from './components/Navigation';
import { CrossModalLab } from './components/CrossModalLab';
import { IllusionLibrary } from './components/IllusionLibrary';
import { useAudio } from './hooks/useAudio';
import { BrainState, VisualSettings, PRESETS, SESSIONS, Session, MoodLog, Tab, IllusionEntry, ILLUSIONS } from './types';
import { Info, X, Brain, Eye, Music, History, Sparkles, Layers, BookOpen, ChevronRight, Maximize2, Minimize2, PanelLeftClose, PanelLeft, Zap, AlertTriangle, RefreshCw } from 'lucide-react';
import { cn } from './lib/utils';

import { GoogleGenAI } from "@google/genai";

// --- Error Boundary Component ---
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  public state: ErrorBoundaryState = {
    hasError: false,
    error: null
  };

  constructor(props: ErrorBoundaryProps) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Vayu Illusions Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center p-8 text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center border border-red-500/20">
            <AlertTriangle size={40} className="text-red-500" />
          </div>
          <div className="space-y-2 max-w-md">
            <h1 className="text-2xl font-light italic">Sensory Overload</h1>
            <p className="text-sm text-white/50">The visual engine encountered an unexpected anomaly. Please refresh the page to recalibrate your perception.</p>
          </div>
          <button 
            onClick={() => window.location.reload()}
            className="px-8 py-3 bg-white text-black rounded-full text-xs font-bold uppercase tracking-widest hover:scale-105 transition-all"
          >
            Recalibrate
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

const VISUAL_MODES = [
  'wave', 'particles', 'symmetry', 'grid', 'motion', 'phi', 'ebbinghaus', 'synesthesia', 'tessellation', 
  'muller-lyer', 'ponzo', 'hering', 'zollner', 'poggendorff', 'jastrow', 'checker-shadow', 'lilac-chaser', 
  'rotating-snakes', 'fraser-spiral', 'troxler', 'necker-cube', 'rubin-vase',
  'cafe-wall', 'mach-bands', 'whites-illusion', 'cornsweet', 'expanding-hole',
  'glissando-illusion', 'speech-to-song', 'penrose-triangle', 'impossible-trident',
  'pinna-brelstaff', 'scintillating-lustre', 'stepping-feet', 'breathing-square', 'lissajous-curves'
] as const;

function AppContent() {
  const { settings: audioSettings, togglePlay, updateSettings: updateAudio, analyser } = useAudio();
  const [visualSettings, setVisualSettings] = useState<VisualSettings>({
    intensity: 0.5,
    speed: 1,
    distortion: 0.5,
    kaleidoscope: 0,
    mode: 'wave',
  });
  const [activeTab, setActiveTab] = useState<Tab>('visual');
  const [activeState, setActiveState] = useState<BrainState>('none');
  const [showHistory, setShowHistory] = useState(false);
  const [activeSession, setActiveSession] = useState<Session | null>(null);
  const [history, setHistory] = useState<MoodLog[]>([]);
  const [isEntering, setIsEntering] = useState(true);
  const [isUiCollapsed, setIsUiCollapsed] = useState(false);
  const [isContentVisible, setIsContentVisible] = useState(true);
  const [neuralAnalysis, setNeuralAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const runNeuralAnalysis = async () => {
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: `Analyze the current neural perception state: 
          Visual Mode: ${visualSettings.mode}
          Intensity: ${visualSettings.intensity}
          Audio Active: ${audioSettings.isPlaying}
          Brain State: ${activeState}
          
          Provide a brief, poetic, and scientific description of how this combination affects human perception. Max 2 sentences.`,
      });
      setNeuralAnalysis(response.text || "Neural patterns stabilized.");
    } catch (error) {
      console.error("Neural analysis failed:", error);
      setNeuralAnalysis("Neural patterns fluctuating beyond measurable parameters.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const updateVisual = useCallback((settings: Partial<VisualSettings>) => {
    setVisualSettings(prev => ({ ...prev, ...settings }));
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem('vayu_history');
    if (saved) setHistory(JSON.parse(saved));
    const timer = setTimeout(() => setIsEntering(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleStateChange = (state: BrainState) => {
    setActiveState(state);
    const preset = PRESETS[state];
    if (preset.audio) updateAudio({ ...preset.audio, isPlaying: true });
    if (preset.visual) setVisualSettings(prev => ({ ...prev, ...preset.visual }));
  };

  const handleSessionComplete = (log: MoodLog) => {
    const newHistory = [log, ...history].slice(0, 20);
    setHistory(newHistory);
    localStorage.setItem('vayu_history', JSON.stringify(newHistory));
    setActiveSession(null);
    updateAudio({ isPlaying: false });
  };

  const handleIllusionSelect = (illusion: IllusionEntry) => {
    if (illusion.defaultSettings) {
      if (illusion.defaultSettings.visual) {
        setVisualSettings(prev => ({ 
          ...prev, 
          ...illusion.defaultSettings!.visual, 
          mode: illusion.visualMode || (illusion.defaultSettings!.visual.mode as any) || prev.mode 
        }));
      } else if (illusion.visualMode) {
        setVisualSettings(prev => ({ ...prev, mode: illusion.visualMode! }));
      }

      if (illusion.defaultSettings.audio) {
        updateAudio({ ...illusion.defaultSettings!.audio, isPlaying: true });
      } else if (illusion.audioSettings) {
        updateAudio({ ...illusion.audioSettings, isPlaying: true });
      }
    } else {
      if (illusion.visualMode) {
        setVisualSettings(prev => ({ ...prev, mode: illusion.visualMode! }));
      }
      if (illusion.audioSettings) {
        updateAudio({ ...illusion.audioSettings, isPlaying: true });
      }
    }

    if (illusion.category === 'audio' && !illusion.visualMode) {
      setActiveTab('audio');
    } else if (illusion.category === 'multisensory') {
      setActiveTab('multisensory');
    } else {
      setActiveTab('visual');
    }
  };

  return (
    <div className="min-h-screen bg-transparent text-white font-sans selection:bg-white/20 selection:text-white overflow-hidden">
      <AnimatePresence>
        {isEntering && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1, ease: "easeInOut" }}
            className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="flex flex-col items-center gap-6"
            >
              <div className="w-24 h-24 rounded-[2rem] bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-3xl shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent opacity-50" />
                <Zap size={48} className="text-white relative z-10 drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]" />
              </div>
              <div className="flex flex-col items-center gap-2">
                <h1 className="text-2xl font-light tracking-[0.4em] uppercase text-white/90">Vayu Illusions</h1>
                <div className="flex items-center gap-3">
                  <div className="h-px w-8 bg-white/20" />
                  <span className="text-[8px] font-mono tracking-[0.5em] uppercase text-white/30">Neural Perception Engine</span>
                  <div className="h-px w-8 bg-white/20" />
                </div>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 0.5 }}
              className="absolute bottom-12 flex flex-col items-center gap-4"
            >
              <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ x: "-100%" }}
                  animate={{ x: "0%" }}
                  transition={{ duration: 1.5, ease: "easeInOut" }}
                  className="w-full h-full bg-white/40"
                />
              </div>
              <span className="text-[8px] font-mono tracking-[0.3em] uppercase text-white/20">Initialising Synapses...</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Background Engine */}
      <VisualEngine 
        settings={visualSettings} 
        analyser={audioSettings.isPlaying ? analyser : null} 
        isFocused={isUiCollapsed}
      />

      {/* Navigation Layer */}
      <Navigation 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        isUiCollapsed={isUiCollapsed}
        onToggleCollapse={() => setIsUiCollapsed(!isUiCollapsed)}
        currentVisualSettings={visualSettings}
        onIllusionSelect={handleIllusionSelect}
      />

      {/* Main Content Layer */}
      <AnimatePresence mode="wait">
        {!isUiCollapsed && (
          <motion.main 
            initial={{ opacity: 0, y: 20, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 pt-24 md:pt-32 pb-48 px-4 md:px-8 max-w-7xl mx-auto pointer-events-none"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pointer-events-auto">
              {/* Left Column: Info & Controls */}
              <div className="lg:col-span-4 space-y-6">
                <section>
                  <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                  >
                    <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-white/40 mb-4 flex justify-between items-center">
                      <span>Current Perception</span>
                      <button 
                        onClick={() => setIsContentVisible(!isContentVisible)}
                        className="p-1 rounded hover:bg-white/5 transition-colors"
                        title={isContentVisible ? "Minimize Content" : "Expand Content"}
                      >
                        {isContentVisible ? <Minimize2 size={12} /> : <Maximize2 size={12} />}
                      </button>
                    </h2>
                    <GlassCard className="p-6 bg-white/[0.03] border-white/10 backdrop-blur-2xl relative group/card">
                      <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover/card:opacity-100 transition-opacity">
                        <button 
                          onClick={() => setIsUiCollapsed(true)}
                          className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/40 hover:text-white transition-all"
                          title="Minimize All"
                        >
                          <Minimize2 size={14} />
                        </button>
                      </div>
                      <div className="space-y-4">
                        <div>
                          <h1 className="text-3xl md:text-4xl font-light tracking-tight mb-2 capitalize">
                            {visualSettings.mode.replace('-', ' ')}
                          </h1>
                          <p className="text-sm text-white/50 leading-relaxed font-light">
                            {ILLUSIONS.find(i => i.visualMode === visualSettings.mode)?.description || 
                             "A complex interplay of light and geometry designed to challenge your sensory processing."}
                          </p>
                        </div>

                        <div className="pt-4 border-t border-white/5 space-y-4">
                          <div className="flex flex-col gap-2">
                            <span className="text-[8px] font-bold uppercase tracking-widest text-white/20">Illusion Selector</span>
                            <div className="relative group/selector">
                              <select 
                                value={visualSettings.mode}
                                onChange={(e) => handleIllusionSelect(ILLUSIONS.find(i => i.visualMode === e.target.value) || ILLUSIONS[0])}
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-xs text-white/70 focus:outline-none focus:border-white/30 transition-all appearance-none cursor-pointer hover:bg-white/10 font-medium tracking-wide"
                              >
                                {ILLUSIONS.filter(i => i.visualMode).map(illusion => (
                                  <option key={illusion.id} value={illusion.visualMode} className="bg-zinc-900 text-white py-2">
                                    {illusion.title}
                                  </option>
                                ))}
                              </select>
                              <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-white/20 group-hover/selector:text-white/40 transition-colors">
                                <ChevronRight size={14} className="rotate-90" />
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2">
                            <button 
                              onClick={runNeuralAnalysis}
                              disabled={isAnalyzing}
                              className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[8px] font-bold uppercase tracking-widest text-white/40 hover:text-white transition-all flex items-center justify-center gap-2 group/btn"
                            >
                              {isAnalyzing ? <RefreshCw size={12} className="animate-spin" /> : <Brain size={12} className="group-hover/btn:scale-110 transition-transform" />}
                              Run Neural Analysis
                            </button>
                            <AnimatePresence>
                              {neuralAnalysis && (
                                <motion.div 
                                  initial={{ opacity: 0, height: 0 }}
                                  animate={{ opacity: 1, height: 'auto' }}
                                  exit={{ opacity: 0, height: 0 }}
                                  className="overflow-hidden"
                                >
                                  <div className="p-4 bg-white/[0.02] border border-white/5 rounded-xl mt-2">
                                    <p className="text-[10px] text-white/40 italic leading-relaxed">
                                      {neuralAnalysis}
                                    </p>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      </div>
                    </GlassCard>
                  </motion.div>
                </section>

                <AnimatePresence>
                  {isContentVisible && (
                    <motion.section
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                      >
                        <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-white/40 mb-4">
                          Parameters
                        </h2>
                        <Controls 
                          visual={visualSettings}
                          audio={audioSettings}
                          onVisualChange={(s) => setVisualSettings(prev => ({ ...prev, ...s }))}
                          onAudioChange={(s) => updateAudio(s)}
                          onTogglePlay={togglePlay}
                          activeState={activeState}
                          onStateChange={handleStateChange}
                        />
                      </motion.div>
                    </motion.section>
                  )}
                </AnimatePresence>
              </div>

              {/* Right Column: Dynamic Content based on Tab */}
              <div className="lg:col-span-8 space-y-6">
                <AnimatePresence mode="wait">
                  {isContentVisible && (
                    <motion.div
                      key="tab-content-container"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className="h-full"
                    >
                      <AnimatePresence mode="wait">
                        {activeTab === 'visual' && (
                          <motion.section
                            key="visual-tab"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                            className="h-full"
                          >
                            <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-white/40 mb-4 flex justify-between items-center">
                              <span>Neural Response</span>
                              <button 
                                onClick={() => setIsContentVisible(false)}
                                className="p-1 rounded hover:bg-white/5 transition-colors"
                                title="Minimize Tab"
                              >
                                <X size={12} />
                              </button>
                            </h2>
                            <GlassCard className="p-6 h-[400px] bg-white/[0.03] border-white/10 backdrop-blur-2xl flex flex-col">
                              <div className="flex items-center justify-between mb-6">
                                <div className="flex items-center gap-3">
                                  <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
                                  <span className="text-sm font-medium tracking-wide">Live Frequency Analysis</span>
                                </div>
                                <div className="text-[10px] font-mono text-white/30 uppercase tracking-widest">
                                  Sampling Rate: 44.1kHz
                                </div>
                              </div>
                              
                              <div className="flex-1 min-h-0">
                                <ResponsiveContainer width="100%" height="100%">
                                  <AreaChart data={history.length > 0 ? history : [{ timestamp: Date.now(), moodBefore: 0.5, moodAfter: 0.5, sessionId: 'initial' }]}>
                                    <defs>
                                      <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#fff" stopOpacity={0.3}/>
                                        <stop offset="95%" stopColor="#fff" stopOpacity={0}/>
                                      </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                                    <XAxis dataKey="timestamp" hide />
                                    <YAxis domain={[0, 1]} hide />
                                    <Tooltip 
                                      contentStyle={{ 
                                        backgroundColor: 'rgba(0,0,0,0.8)', 
                                        border: '1px solid rgba(255,255,255,0.1)',
                                        borderRadius: '12px',
                                        fontSize: '10px',
                                        backdropFilter: 'blur(10px)'
                                      }}
                                      labelStyle={{ display: 'none' }}
                                      itemStyle={{ color: '#fff', textTransform: 'uppercase', letterSpacing: '0.1em' }}
                                    />
                                    <Area 
                                      type="monotone" 
                                      dataKey="moodAfter" 
                                      name="Perception"
                                      stroke="#fff" 
                                      strokeWidth={2}
                                      fillOpacity={1} 
                                      fill="url(#colorValue)" 
                                      animationDuration={1000}
                                    />
                                  </AreaChart>
                                </ResponsiveContainer>
                              </div>
                            </GlassCard>
                          </motion.section>
                        )}

                        {activeTab === 'patterns' && (
                          <motion.section
                            key="patterns-tab"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                          >
                            <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-white/40 mb-4 flex justify-between items-center">
                              <span>Illusion Catalog</span>
                              <button 
                                onClick={() => setIsContentVisible(false)}
                                className="p-1 rounded hover:bg-white/5 transition-colors"
                                title="Minimize Tab"
                              >
                                <X size={12} />
                              </button>
                            </h2>
                            <IllusionLibrary 
                              onSelect={handleIllusionSelect}
                              currentVisualSettings={visualSettings}
                              currentAudioSettings={audioSettings}
                            />
                          </motion.section>
                        )}

                        {(activeTab === 'audio' || activeTab === 'multisensory') && (
                          <motion.section
                            key="lab-tab"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                          >
                            <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-white/40 mb-4 flex justify-between items-center">
                              <span>Cross-Modal Lab</span>
                              <button 
                                onClick={() => setIsContentVisible(false)}
                                className="p-1 rounded hover:bg-white/5 transition-colors"
                                title="Minimize Tab"
                              >
                                <X size={12} />
                              </button>
                            </h2>
                            <CrossModalLab 
                              activeTab={activeTab}
                              audioSettings={audioSettings}
                              visualSettings={visualSettings}
                              onAudioChange={updateAudio}
                              onVisualChange={updateVisual}
                            />
                          </motion.section>
                        )}

                        {activeTab === 'sessions' && (
                          <motion.section
                            key="sessions-tab"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                          >
                            <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-white/40 mb-4 flex justify-between items-center">
                              <span>Neuro-Sessions</span>
                              <button 
                                onClick={() => setIsContentVisible(false)}
                                className="p-1 rounded hover:bg-white/5 transition-colors"
                                title="Minimize Tab"
                              >
                                <X size={12} />
                              </button>
                            </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {SESSIONS.map(session => (
                                <GlassCard key={session.id} className="p-6 group hover:bg-white/5 transition-all">
                                  <div className="flex justify-between items-start mb-4">
                                    <div className="p-2 rounded-lg bg-white/5 text-white/60">
                                      <Sparkles size={20} />
                                    </div>
                                    <span className="text-[10px] font-mono text-white/20">{Math.floor(session.duration / 60)}:00</span>
                                  </div>
                                  <h3 className="text-xl font-light italic mb-2">{session.title}</h3>
                                  <p className="text-xs text-white/40 leading-relaxed mb-6">{session.description}</p>
                                  <button 
                                    onClick={() => setActiveSession(session)}
                                    className="w-full py-3 bg-white text-black rounded-xl text-[10px] font-bold uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all"
                                  >
                                    Begin Session
                                  </button>
                                </GlassCard>
                              ))}
                            </div>
                          </motion.section>
                        )}

                        {activeTab === 'education' && (
                          <motion.section
                            key="education-tab"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -20 }}
                          >
                            <h2 className="text-xs font-semibold tracking-[0.2em] uppercase text-white/40 mb-4 flex justify-between items-center">
                              <span>Neural Education</span>
                              <button 
                                onClick={() => setIsContentVisible(false)}
                                className="p-1 rounded hover:bg-white/5 transition-colors"
                                title="Minimize Tab"
                              >
                                <X size={12} />
                              </button>
                            </h2>
                            <div className="space-y-4">
                              <GlassCard className="p-8 bg-white/[0.03] border-white/10 backdrop-blur-2xl">
                                <h3 className="text-2xl font-light italic mb-4">The Science of Perception</h3>
                                <div className="prose prose-invert prose-sm max-w-none text-white/50 leading-relaxed space-y-4">
                                  <p>
                                    Visual illusions are not just "tricks" for the eyes; they are windows into the complex processing hierarchies of the human brain. By studying how our perception deviates from physical reality, we can map the underlying neural architectures that construct our conscious experience.
                                  </p>
                                  <p>
                                    Vayu Illusions utilizes high-frequency WebGL shaders and binaural synthesis to create precisely controlled sensory environments. These stimuli are designed to trigger specific neural responses, from lateral inhibition in the retina to complex integration in the superior temporal sulcus.
                                  </p>
                                </div>
                              </GlassCard>
                            </div>
                          </motion.section>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.main>
        )}
      </AnimatePresence>

      {/* Footer / Status Bar */}
      {!isUiCollapsed && (
        <motion.footer 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed bottom-0 left-0 right-0 z-20 p-6 pointer-events-none"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between text-[10px] font-mono tracking-[0.3em] uppercase text-white/20">
            <div className="flex items-center gap-6">
              <span>System: Active</span>
              <span>Engine: Vayu v2.0</span>
            </div>
            <div className="flex items-center gap-6">
              <span>Lat: 28.6139° N</span>
              <span>Lon: 77.2090° E</span>
            </div>
          </div>
        </motion.footer>
      )}

      {/* Overlays */}
      <AnimatePresence>
        {isUiCollapsed && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => setIsUiCollapsed(false)}
            className="fixed top-8 right-8 z-50 p-4 bg-white/10 backdrop-blur-3xl border border-white/20 rounded-2xl text-white/50 hover:text-white transition-all shadow-2xl group pointer-events-auto"
          >
            <Maximize2 size={24} className="group-hover:scale-110 transition-transform" />
          </motion.button>
        )}
        {activeSession && (
          <SessionOverlay session={activeSession} onComplete={handleSessionComplete} onCancel={() => { setActiveSession(null); updateAudio({ isPlaying: false }); }} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

import React, { useState, useEffect } from 'react';
import { Tab, IllusionEntry, VisualSettings, ILLUSIONS } from '../types';
import { cn } from '../lib/utils';
import { Eye, Music, Layers, Sparkles, BookOpen, Grid, ChevronUp, ChevronDown, Zap, Menu, X, Minimize2, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface NavigationProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
  isUiCollapsed?: boolean;
  currentVisualSettings: VisualSettings;
  onIllusionSelect: (illusion: IllusionEntry) => void;
}

const TABS: { id: Tab; label: string; icon: any }[] = [
  { id: 'visual', label: 'Visual', icon: Eye },
  { id: 'audio', label: 'Audio', icon: Music },
  { id: 'patterns', label: 'Catalog', icon: Grid },
  { id: 'multisensory', label: 'Multisensory', icon: Layers },
  { id: 'sessions', label: 'Sessions', icon: Sparkles },
  { id: 'education', label: 'Education', icon: BookOpen },
];

export const Navigation: React.FC<NavigationProps & { onToggleCollapse: () => void }> = ({ 
  activeTab, 
  onTabChange, 
  isUiCollapsed = false,
  onToggleCollapse,
  currentVisualSettings,
  onIllusionSelect
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isQuickSwitchOpen, setIsQuickSwitchOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Desktop Navigation
  if (!isMobile) {
    return (
      <div className={cn(
        "fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-8 py-6 transition-all duration-700 ease-in-out",
        isUiCollapsed ? "opacity-0 -translate-y-full pointer-events-none" : "opacity-100 translate-y-0"
      )}>
        {/* Logo Section */}
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4 group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center backdrop-blur-xl group-hover:bg-white/10 group-hover:border-white/20 transition-all duration-500 shadow-2xl">
            <Zap size={20} className="text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
          </div>
          <div className="flex flex-col">
            <span className="text-sm font-light tracking-[0.3em] uppercase text-white/90">Vayu Illusions</span>
            <span className="text-[8px] font-mono tracking-[0.5em] uppercase text-white/30">Neural Perception Engine</span>
          </div>
        </motion.div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1.5 p-1.5 bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-full shadow-2xl">
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => onTabChange(id)}
                className={cn(
                  "relative px-6 py-2.5 rounded-full flex items-center gap-3 transition-all duration-500 group overflow-hidden",
                  isActive ? "text-white" : "text-white/40 hover:text-white/70"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-tab-desktop"
                    className="absolute inset-0 bg-white/10 border border-white/20 shadow-[0_0_20px_rgba(255,255,255,0.1)]"
                    transition={{ type: "spring", stiffness: 400, damping: 30 }}
                  />
                )}
                <Icon size={14} className={cn("relative z-10 transition-transform duration-500", isActive && "scale-110")} />
                <span className="relative z-10 text-[10px] font-bold tracking-[0.15em] uppercase">{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Actions Section */}
        <div className="flex items-center gap-4">
          {/* Quick Switch Button */}
          <div className="relative">
            <button 
              onClick={() => setIsQuickSwitchOpen(!isQuickSwitchOpen)}
              className="flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-white/[0.03] hover:bg-white/10 border border-white/10 transition-all group backdrop-blur-3xl shadow-xl"
            >
              <div className="w-1.5 h-1.5 rounded-full bg-white/40 group-hover:bg-white transition-colors" />
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-white/40 group-hover:text-white">Quick Switch</span>
              <ChevronRight size={14} className={cn("text-white/20 transition-transform duration-500", isQuickSwitchOpen ? "rotate-90" : "")} />
            </button>

            <AnimatePresence>
              {isQuickSwitchOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  className="absolute top-full mt-4 right-0 w-64 p-2 bg-black/80 backdrop-blur-3xl border border-white/10 rounded-2xl shadow-2xl z-50 overflow-hidden"
                >
                  <div className="max-h-80 overflow-y-auto custom-scrollbar p-1 space-y-1">
                    {ILLUSIONS.filter(i => i.visualMode).map((illusion) => (
                      <button
                        key={illusion.id}
                        onClick={() => {
                          onIllusionSelect(illusion);
                          setIsQuickSwitchOpen(false);
                        }}
                        className={cn(
                          "w-full text-left px-4 py-3 rounded-xl text-[10px] uppercase tracking-widest transition-all flex items-center justify-between group/item",
                          currentVisualSettings.mode === illusion.visualMode 
                            ? "bg-white/10 text-white" 
                            : "text-white/40 hover:bg-white/5 hover:text-white"
                        )}
                      >
                        <span className="font-bold">{illusion.title}</span>
                        {currentVisualSettings.mode === illusion.visualMode && (
                          <div className="w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
                        )}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button 
            onClick={onToggleCollapse}
            className="p-3 bg-white/[0.03] backdrop-blur-3xl border border-white/10 rounded-2xl text-white/40 hover:text-white hover:bg-white/10 transition-all duration-500 shadow-xl group flex items-center gap-2"
            title="Collapse Interface"
          >
            <Minimize2 size={18} className="group-hover:scale-110 transition-transform duration-500" />
            <span className="text-[8px] font-bold uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Minimize</span>
          </button>
        </div>
      </div>
    );
  }

  // Mobile Navigation (iOS Style)
  return (
    <div className={cn(
      "fixed top-0 left-0 right-0 z-50 transition-all duration-700 ease-in-out",
      isUiCollapsed ? "opacity-0 -translate-y-full pointer-events-none" : "opacity-100 translate-y-0"
    )}>
      <div className="flex items-center justify-between p-4 bg-black/40 backdrop-blur-3xl border-b border-white/5 mx-4 mt-4 rounded-2xl shadow-2xl">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center border border-white/10 backdrop-blur-xl shadow-inner">
            <Zap size={20} className="text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
          </div>
          <div className="flex flex-col">
            <span className="font-light tracking-[0.2em] text-xs uppercase text-white/90">Vayu Illusions</span>
            <span className="text-[7px] font-mono tracking-[0.3em] uppercase text-white/30">Neural Perception</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onToggleCollapse}
            className="p-2.5 bg-white/5 rounded-xl border border-white/10 text-white/40 active:scale-90 transition-transform"
          >
            <Minimize2 size={18} />
          </button>
          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={cn(
              "p-2.5 rounded-xl border transition-all duration-500 active:scale-90",
              isMobileMenuOpen ? "bg-white text-black border-white" : "bg-white/5 text-white border-white/10"
            )}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="absolute top-full left-0 right-0 mx-4 mt-2 bg-black/60 backdrop-blur-3xl border border-white/10 p-4 rounded-3xl shadow-2xl overflow-hidden"
          >
            <div className="grid grid-cols-2 gap-3">
              {TABS.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    onClick={() => {
                      onTabChange(id);
                      setIsMobileMenuOpen(false);
                    }}
                    className={cn(
                      "relative p-5 rounded-2xl flex flex-col items-center gap-3 transition-all duration-500 border overflow-hidden group",
                      isActive 
                        ? "text-white bg-white/10 border-white/20 shadow-xl" 
                        : "text-white/40 bg-white/[0.02] border-transparent hover:bg-white/5"
                    )}
                  >
                    {isActive && (
                      <motion.div
                        layoutId="active-tab-mobile"
                        className="absolute inset-0 bg-white/5"
                      />
                    )}
                    <Icon size={22} className={cn("relative z-10 transition-transform duration-500", isActive && "scale-110 text-white")} />
                    <span className="relative z-10 text-[9px] font-bold tracking-widest uppercase">{label}</span>
                  </button>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

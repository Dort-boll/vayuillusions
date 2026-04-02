import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ILLUSIONS, IllusionEntry, VisualSettings, AudioSettings } from '../types';
import { GlassCard } from './GlassCard';
import { Eye, Volume2, Info, Play, ChevronRight, Search, Filter } from 'lucide-react';

interface IllusionLibraryProps {
  onSelect: (illusion: IllusionEntry) => void;
  currentVisualSettings: VisualSettings;
  currentAudioSettings: AudioSettings;
}

export const IllusionLibrary: React.FC<IllusionLibraryProps> = ({ onSelect, currentVisualSettings, currentAudioSettings }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const categories = ['all', 'geometric', 'color', 'motion', 'ambiguous', 'pattern', 'audio', 'multisensory'];

  const filteredIllusions = ILLUSIONS.filter(illusion => {
    const matchesSearch = illusion.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         illusion.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || illusion.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-8 pb-20">
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/20" size={18} />
          <input
            type="text"
            placeholder="Search illusions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white/5 border border-white/10 rounded-full py-3 pl-12 pr-6 text-sm focus:outline-none focus:border-white/30 transition-all"
          />
        </div>
        
        <div className="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 no-scrollbar">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-full text-[10px] uppercase tracking-widest font-bold border transition-all whitespace-nowrap ${selectedCategory === cat ? 'bg-white text-black border-white' : 'bg-white/5 text-white/40 border-white/10 hover:border-white/30'}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence mode="popLayout" initial={false}>
          {filteredIllusions.map((illusion, index) => (
            <motion.div
              key={illusion.id}
              layout
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ 
                duration: 0.4, 
                delay: index * 0.05,
                ease: [0.23, 1, 0.32, 1]
              }}
            >
              <GlassCard className="group relative overflow-hidden h-full flex flex-col">
                <div className="p-6 space-y-4 flex-grow">
                  <div className="flex justify-between items-start">
                    <div className="p-2 rounded-lg bg-white/5 text-white/60">
                      {illusion.category === 'audio' ? <Volume2 size={20} /> : <Eye size={20} />}
                    </div>
                    <span className="text-[10px] uppercase tracking-tighter font-bold text-white/20 bg-white/5 px-2 py-1 rounded">
                      {illusion.category}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-xl font-light italic tracking-tight mb-2">{illusion.title}</h3>
                    <p className="text-sm text-white/50 leading-relaxed line-clamp-2">
                      {illusion.description}
                    </p>
                  </div>

                  <AnimatePresence>
                    {expandedId === illusion.id && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="pt-4 border-t border-white/5 mt-4 space-y-4">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest font-bold text-white/30">
                              <Info size={12} /> The Science
                            </div>
                            <p className="text-xs text-white/40 leading-relaxed italic">
                              {illusion.science}
                            </p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="p-4 bg-white/5 flex gap-2">
                  <button
                    onClick={() => onSelect(illusion)}
                    className="flex-grow flex items-center justify-center gap-2 py-3 bg-white text-black rounded-xl text-[10px] font-bold uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all"
                  >
                    <Play size={14} fill="currentColor" /> Activate Experience
                  </button>
                  <button
                    onClick={() => setExpandedId(expandedId === illusion.id ? null : illusion.id)}
                    className={`p-3 rounded-xl border transition-all ${expandedId === illusion.id ? 'bg-white/20 border-white/40' : 'bg-white/5 border-white/10 hover:border-white/30'}`}
                  >
                    <ChevronRight size={16} className={`transition-transform duration-300 ${expandedId === illusion.id ? 'rotate-90' : ''}`} />
                  </button>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {filteredIllusions.length === 0 && (
        <div className="text-center py-20">
          <p className="text-white/20 text-sm italic">No illusions found matching your criteria.</p>
        </div>
      )}
    </div>
  );
};

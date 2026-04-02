export type Tab = 'visual' | 'audio' | 'multisensory' | 'patterns' | 'education' | 'sessions';
export type BrainState = 'relax' | 'focus' | 'creative' | 'calm' | 'sleep' | 'none';

export type VisualMode = 
  | 'wave' | 'particles' | 'symmetry' | 'grid' | 'motion' | 'phi' | 'ebbinghaus' | 'synesthesia' | 'tessellation'
  | 'muller-lyer' | 'ponzo' | 'hering' | 'zollner' | 'poggendorff' | 'jastrow' | 'checker-shadow' | 'lilac-chaser'
  | 'rotating-snakes' | 'fraser-spiral' | 'troxler' | 'necker-cube' | 'rubin-vase'
  | 'cafe-wall' | 'mach-bands' | 'whites-illusion' | 'cornsweet' | 'expanding-hole'
  | 'glissando-illusion' | 'speech-to-song' | 'penrose-triangle' | 'impossible-trident'
  | 'pinna-brelstaff' | 'scintillating-lustre' | 'stepping-feet' | 'breathing-square'
  | 'lissajous-curves';

export interface AudioSettings {
  baseFreq: number;
  beatFreq: number;
  binauralFreq?: number;
  volume: number;
  isPlaying: boolean;
  isochronic: boolean;
  ambientType: 'none' | 'white' | 'pink' | 'brown';
  ambientVolume: number;
  shepardTone: boolean;
  beatIntensity: number;
  channelSeparation: number;
  tritoneParadox?: boolean;
  octaveIllusion?: boolean;
}

export interface VisualSettings {
  intensity: number;
  speed: number;
  distortion: number;
  kaleidoscope: number;
  mode: VisualMode;
}

export interface IllusionEntry {
  id: string;
  title: string;
  category: 'geometric' | 'color' | 'motion' | 'ambiguous' | 'pattern' | 'audio' | 'multisensory';
  description: string;
  science: string;
  visualMode?: VisualMode;
  audioSettings?: Partial<AudioSettings>;
  defaultSettings?: {
    visual?: Partial<VisualSettings>;
    audio?: Partial<AudioSettings>;
  };
}

export const ILLUSIONS: IllusionEntry[] = [
  // Visual - Geometric
  {
    id: 'muller-lyer',
    title: 'Müller-Lyer',
    category: 'geometric',
    description: 'Two lines of equal length appear different due to arrowheads.',
    science: 'The brain interprets the arrows as depth cues, perceiving the inward-pointing arrows as closer and thus shorter.',
    visualMode: 'muller-lyer',
    defaultSettings: {
      visual: { intensity: 0.8, speed: 0, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'ebbinghaus',
    title: 'Ebbinghaus',
    category: 'geometric',
    description: 'The perceived size of a circle depends on the size of surrounding circles.',
    science: 'Contextual size contrast affects the primary visual cortex, distorting absolute size perception.',
    visualMode: 'ebbinghaus',
    defaultSettings: {
      visual: { intensity: 0.7, speed: 0.5, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'ponzo',
    title: 'Ponzo Illusion',
    category: 'geometric',
    description: 'Converging lines make the upper of two equal horizontal bars look longer.',
    science: 'Linear perspective cues trick the brain into applying size constancy to a 2D image.',
    visualMode: 'ponzo',
    defaultSettings: {
      visual: { intensity: 0.8, speed: 0, distortion: 0, kaleidoscope: 0 }
    }
  },
  // Visual - Motion
  {
    id: 'rotating-snakes',
    title: 'Rotating Snakes',
    category: 'motion',
    description: 'Static circular patterns appear to rotate when eyes move across them.',
    science: 'Asymmetric luminance steps trigger motion detectors in the peripheral vision.',
    visualMode: 'rotating-snakes',
    defaultSettings: {
      visual: { intensity: 0.9, speed: 1.0, distortion: 0.5, kaleidoscope: 0 }
    }
  },
  {
    id: 'reverse-phi',
    title: 'Reverse Phi',
    category: 'motion',
    description: 'Contrast reversal during displacement creates motion in the opposite direction.',
    science: 'Motion detectors respond to the correlation of luminance changes over time.',
    visualMode: 'phi',
    defaultSettings: {
      visual: { intensity: 1.0, speed: 2.0, distortion: 0, kaleidoscope: 0 }
    }
  },
  // Visual - Color/Contrast
  {
    id: 'lilac-chaser',
    title: 'Lilac Chaser',
    category: 'color',
    description: 'Staring at the center causes disappearing dots and a green afterimage.',
    science: 'Retinal adaptation (Troxler fading) and opponent-process color theory create the illusion.',
    visualMode: 'lilac-chaser',
    defaultSettings: {
      visual: { intensity: 1.0, speed: 1.5, distortion: 0, kaleidoscope: 0 }
    }
  },
  // Audio
  {
    id: 'shepard-tone',
    title: "Shepard's Tone",
    category: 'audio',
    description: 'A sound that seems to endlessly rise or fall in pitch.',
    science: 'Overlapping octaves with varying volumes create a circular pitch perception.',
    audioSettings: { shepardTone: true },
    defaultSettings: {
      audio: { volume: 0.6, shepardTone: true }
    }
  },
  {
    id: 'binaural-beats',
    title: 'Binaural Beats',
    category: 'audio',
    description: 'Perceived frequency from two slightly different tones in each ear.',
    science: 'The brain creates a third frequency to reconcile the phase difference between ears.',
    audioSettings: { baseFreq: 200, beatFreq: 10, isPlaying: true },
    defaultSettings: {
      audio: { baseFreq: 200, beatFreq: 10, volume: 0.5, isPlaying: true }
    }
  },
  // Multisensory
  {
    id: 'mcgurk',
    title: 'McGurk Effect',
    category: 'multisensory',
    description: 'Visual speech cues override auditory signals.',
    science: 'The superior temporal sulcus integrates conflicting visual and auditory data into a single perception.',
    defaultSettings: {
      visual: { mode: 'synesthesia', intensity: 0.5 },
      audio: { volume: 0.4 }
    }
  },
  {
    id: 'hering',
    title: 'Hering Illusion',
    category: 'geometric',
    description: 'Straight lines appear bowed when placed over radial patterns.',
    science: 'The brain overestimates angles at intersections, leading to a distorted perception of straightness.',
    visualMode: 'hering',
    defaultSettings: {
      visual: { intensity: 0.8, speed: 0, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'zollner',
    title: 'Zöllner Illusion',
    category: 'geometric',
    description: 'Parallel lines appear to tilt due to short diagonal cross-hatches.',
    science: 'The brain perceives the cross-hatches as depth cues, distorting the orientation of the main lines.',
    visualMode: 'zollner',
    defaultSettings: {
      visual: { intensity: 0.7, speed: 0, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'poggendorff',
    title: 'Poggendorff Illusion',
    category: 'geometric',
    description: 'A diagonal line interrupted by a rectangle appears misaligned.',
    science: 'The brain misinterprets the angles between the line and the rectangle edges.',
    visualMode: 'poggendorff',
    defaultSettings: {
      visual: { intensity: 0.8, speed: 0, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'troxler',
    title: 'Troxler Fading',
    category: 'color',
    description: 'Peripheral images disappear when staring at a central point.',
    science: 'Neural adaptation causes neurons to stop responding to unchanging stimuli in the peripheral vision.',
    visualMode: 'troxler',
    defaultSettings: {
      visual: { intensity: 0.6, speed: 0.2, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'fraser-spiral',
    title: 'Fraser Spiral',
    category: 'geometric',
    description: 'Concentric circles appear to form a spiral.',
    science: 'The orientation of small segments tricks the brain into perceiving a continuous spiral path.',
    visualMode: 'fraser-spiral',
    defaultSettings: {
      visual: { intensity: 0.9, speed: 0.5, distortion: 0.2, kaleidoscope: 0 }
    }
  },
  {
    id: 'necker-cube',
    title: 'Necker Cube',
    category: 'ambiguous',
    description: 'A wireframe cube that flips its orientation in your mind.',
    science: 'The brain constantly re-evaluates ambiguous 3D data, switching between two equally valid interpretations.',
    visualMode: 'necker-cube',
    defaultSettings: {
      visual: { intensity: 0.8, speed: 0.3, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'rubin-vase',
    title: 'Rubin Vase',
    category: 'ambiguous',
    description: 'A figure-ground illusion that flips between a vase and two faces.',
    science: 'The brain can only focus on one object as the "figure" at a time, alternating between the two.',
    visualMode: 'rubin-vase',
    defaultSettings: {
      visual: { intensity: 1.0, speed: 0.5, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'tritone-paradox',
    title: 'Tritone Paradox',
    category: 'audio',
    description: 'A pair of tones that some hear as rising and others as falling.',
    science: 'Perception depends on the listener\'s linguistic background and internal pitch template.',
    audioSettings: { tritoneParadox: true },
    defaultSettings: {
      audio: { volume: 0.5, tritoneParadox: true, baseFreq: 440 }
    }
  },
  {
    id: 'cafe-wall',
    title: 'Café Wall Illusion',
    category: 'geometric',
    description: 'Parallel straight dividing lines between staggered rows with alternating black and white tiles appear to be sloped.',
    science: 'The brain interprets the high-contrast staggered pattern as a tilt, a result of how neurons in the visual cortex process edges and borders.',
    visualMode: 'cafe-wall',
    defaultSettings: {
      visual: { intensity: 0.8, speed: 0, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'mach-bands',
    title: 'Mach Bands',
    category: 'color',
    description: 'An exaggerated contrast between edges of slightly different shades of gray.',
    science: 'Caused by lateral inhibition in the retina, where excited neurons inhibit their neighbors, sharpening edge detection.',
    visualMode: 'mach-bands',
    defaultSettings: {
      visual: { intensity: 0.7, speed: 0, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'whites-illusion',
    title: "White's Illusion",
    category: 'color',
    description: 'The brightness of gray bars depends on whether they are placed on black or white stripes.',
    science: 'This challenges simple lateral inhibition theories, suggesting higher-level cortical processing of belongingness and grouping.',
    visualMode: 'whites-illusion',
    defaultSettings: {
      visual: { intensity: 0.8, speed: 0, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'cornsweet',
    title: 'Cornsweet Effect',
    category: 'color',
    description: 'A gradient at an edge makes two identical areas look different in brightness.',
    science: 'The brain uses edge information to infer the brightness of entire surfaces, a process called filling-in.',
    visualMode: 'cornsweet',
    defaultSettings: {
      visual: { intensity: 0.9, speed: 0, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'expanding-hole',
    title: 'Expanding Hole',
    category: 'motion',
    description: 'A static central dark region appears to expand, tricking the brain into preparing for a move into a dark space.',
    science: 'Retinal processing and neural adaptation trigger a motion percept as the brain anticipates a change in light levels.',
    visualMode: 'expanding-hole',
    defaultSettings: {
      visual: { intensity: 1.0, speed: 0.8, distortion: 0.3, kaleidoscope: 0 }
    }
  },
  {
    id: 'glissando-illusion',
    title: 'Glissando Illusion',
    category: 'audio',
    description: 'A synthesized tone that seems to endlessly glide in pitch.',
    science: 'Similar to the Shepard tone, it uses spectral envelopes to maintain a perceived direction of pitch change.',
    audioSettings: { shepardTone: true, beatIntensity: 0.5 },
    defaultSettings: {
      audio: { volume: 0.5, shepardTone: true, beatIntensity: 0.5 }
    }
  },
  {
    id: 'speech-to-song',
    title: 'Speech-to-Song',
    category: 'audio',
    description: 'A spoken phrase that, when repeated, begins to sound like it is being sung.',
    science: 'Repetition shifts the brain\'s focus from semantic content to the melodic and rhythmic properties of the sound.',
    audioSettings: { isochronic: true, beatFreq: 4 },
    defaultSettings: {
      audio: { volume: 0.6, isochronic: true, beatFreq: 4 }
    }
  },
  {
    id: 'octave-illusion',
    title: 'Octave Illusion',
    category: 'audio',
    description: 'A sequence of tones that sounds like a single tone jumping octaves.',
    science: 'The brain reconciles conflicting pitch and location data differently for each ear.',
    audioSettings: { octaveIllusion: true },
    defaultSettings: {
      audio: { volume: 0.5, octaveIllusion: true, baseFreq: 400 }
    }
  },
  {
    id: 'penrose-triangle',
    title: 'Penrose Triangle',
    category: 'ambiguous',
    description: 'An impossible object that appears to be a solid triangle but cannot exist in 3D.',
    science: 'The brain interprets 2D lines as 3D edges, but the global geometry is contradictory.',
    visualMode: 'penrose-triangle',
    defaultSettings: {
      visual: { intensity: 0.8, speed: 0.5, distortion: 0.2, kaleidoscope: 0 }
    }
  },
  {
    id: 'impossible-trident',
    title: 'Impossible Trident',
    category: 'ambiguous',
    description: 'A three-pronged object that seems to have two prongs at the other end.',
    science: 'Local depth cues are consistent, but they lead to a globally impossible structure.',
    visualMode: 'impossible-trident',
    defaultSettings: {
      visual: { intensity: 0.8, speed: 0.3, distortion: 0.1, kaleidoscope: 0 }
    }
  },
  {
    id: 'pinna-brelstaff',
    title: 'Pinna-Brelstaff',
    category: 'motion',
    description: 'Concentric rings that appear to rotate when moving closer or further.',
    science: 'The orientation of micro-elements triggers motion detectors during optic flow.',
    visualMode: 'pinna-brelstaff',
    defaultSettings: {
      visual: { intensity: 0.9, speed: 0.5, distortion: 0.3, kaleidoscope: 0 }
    }
  },
  {
    id: 'scintillating-lustre',
    title: 'Scintillating Lustre',
    category: 'pattern',
    description: 'A grid that appears to have dark spots at the intersections that vanish when looked at directly.',
    science: 'Lateral inhibition and cortical processing create phantom spots in the periphery.',
    visualMode: 'scintillating-lustre',
    defaultSettings: {
      visual: { intensity: 0.7, speed: 0.4, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'stepping-feet',
    title: 'Stepping Feet',
    category: 'motion',
    description: 'Two "feet" moving at the same speed appear to move at different speeds over stripes.',
    science: 'Contrast affects the perception of speed; low contrast makes motion appear slower.',
    visualMode: 'stepping-feet',
    defaultSettings: {
      visual: { intensity: 0.8, speed: 1.0, distortion: 0, kaleidoscope: 0 }
    }
  },
  {
    id: 'breathing-square',
    title: 'Breathing Square',
    category: 'motion',
    description: 'A rotating square that appears to pulsate or "breathe" against a grid.',
    science: 'The interaction between the rotating edges and the background grid distorts size perception.',
    visualMode: 'breathing-square',
    defaultSettings: {
      visual: { intensity: 0.9, speed: 0.6, distortion: 0.2, kaleidoscope: 0 }
    }
  },
  {
    id: 'lissajous-curves',
    title: 'Lissajous Curves',
    category: 'multisensory',
    description: 'Complex harmonic motion visualized as intersecting curves, reacting to audio frequencies.',
    science: 'Lissajous curves represent the graph of a system of parametric equations which describe complex harmonic motion.',
    visualMode: 'lissajous-curves',
    defaultSettings: {
      visual: { intensity: 1.0, speed: 1.0, distortion: 0.5, kaleidoscope: 0 },
      audio: { isPlaying: true, baseFreq: 220, beatFreq: 5 }
    }
  }
];

export interface Session {
  id: string;
  title: string;
  duration: number; // in seconds
  state: BrainState;
  description: string;
}

export interface MoodLog {
  timestamp: number;
  moodBefore: number;
  moodAfter: number;
  sessionId: string;
}

export const SESSIONS: Session[] = [
  {
    id: 'relax-flow',
    title: 'Relaxation Flow',
    duration: 600,
    state: 'relax',
    description: 'Alpha waves (10Hz) to soften stress and encourage relaxed alertness.'
  },
  {
    id: 'focus-boost',
    title: 'Focus Boost',
    duration: 480,
    state: 'focus',
    description: 'Beta waves (15Hz) for active concentration and cognitive tasks.'
  },
  {
    id: 'deep-sleep',
    title: 'Sleep Ease',
    duration: 900,
    state: 'sleep',
    description: 'Delta waves (2Hz) to guide the mind toward deep, restful states.'
  },
  {
    id: 'creative-spark',
    title: 'Creative Spark',
    duration: 600,
    state: 'creative',
    description: 'Theta waves (6Hz) to encourage divergent thinking and creative flow.'
  },
  {
    id: 'zen-calm',
    title: 'Zen Calm',
    duration: 300,
    state: 'calm',
    description: 'Low alpha waves (8Hz) for a quick mental reset and emotional grounding.'
  }
];

export const PRESETS: Record<BrainState, { audio: Partial<AudioSettings>; visual: Partial<VisualSettings> }> = {
  relax: {
    audio: { baseFreq: 200, beatFreq: 10, isochronic: false, ambientType: 'pink', ambientVolume: 0.2, beatIntensity: 0.8, channelSeparation: 1.0 },
    visual: { intensity: 0.3, speed: 0.5, distortion: 0.2, kaleidoscope: 4, mode: 'wave' }
  },
  focus: {
    audio: { baseFreq: 440, beatFreq: 15, isochronic: true, ambientType: 'none', ambientVolume: 0, beatIntensity: 1.0, channelSeparation: 1.0 },
    visual: { intensity: 0.1, speed: 0.2, distortion: 0.1, kaleidoscope: 0, mode: 'symmetry' }
  },
  creative: {
    audio: { baseFreq: 300, beatFreq: 6, isochronic: false, ambientType: 'brown', ambientVolume: 0.3, beatIntensity: 1.0, channelSeparation: 0.8 },
    visual: { intensity: 0.6, speed: 1.2, distortion: 0.5, kaleidoscope: 8, mode: 'wave' }
  },
  calm: {
    audio: { baseFreq: 150, beatFreq: 3, isochronic: false, ambientType: 'white', ambientVolume: 0.1, beatIntensity: 0.6, channelSeparation: 1.0 },
    visual: { intensity: 0.2, speed: 0.3, distortion: 0.1, kaleidoscope: 2, mode: 'wave' }
  },
  sleep: {
    audio: { baseFreq: 100, beatFreq: 2, isochronic: false, ambientType: 'brown', ambientVolume: 0.4, beatIntensity: 0.4, channelSeparation: 0.5 },
    visual: { intensity: 0.1, speed: 0.1, distortion: 0.05, kaleidoscope: 0, mode: 'wave' }
  },
  none: {
    audio: { isPlaying: false, beatIntensity: 1.0, channelSeparation: 1.0 },
    visual: { intensity: 0.5, speed: 1, distortion: 0.5, kaleidoscope: 0, mode: 'wave' }
  }
};

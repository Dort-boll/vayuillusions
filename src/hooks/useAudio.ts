import { useState, useEffect, useRef, useCallback } from 'react';
import { AudioSettings } from '../types';

export function useAudio() {
  const [settings, setSettings] = useState<AudioSettings>({
    baseFreq: 200,
    beatFreq: 10,
    volume: 0.5,
    isPlaying: false,
    isochronic: false,
    ambientType: 'none',
    ambientVolume: 0.2,
    shepardTone: false,
    beatIntensity: 1.0,
    channelSeparation: 1.0,
    tritoneParadox: false,
    octaveIllusion: false,
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const leftOscRef = useRef<OscillatorNode | null>(null);
  const rightOscRef = useRef<OscillatorNode | null>(null);
  const leftPannerRef = useRef<StereoPannerNode | null>(null);
  const rightPannerRef = useRef<StereoPannerNode | null>(null);
  const mainGainRef = useRef<GainNode | null>(null);
  const isochronicGainRef = useRef<GainNode | null>(null);
  const ambientGainRef = useRef<GainNode | null>(null);
  const ambientSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  
  // Shepard Tone Refs
  const shepardOscsRef = useRef<OscillatorNode[]>([]);
  const shepardGainsRef = useRef<GainNode[]>([]);

  const createNoiseBuffer = (type: 'white' | 'pink' | 'brown') => {
    if (!audioCtxRef.current) return null;
    const bufferSize = 2 * audioCtxRef.current.sampleRate;
    const buffer = audioCtxRef.current.createBuffer(1, bufferSize, audioCtxRef.current.sampleRate);
    const output = buffer.getChannelData(0);
    
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      if (type === 'white') {
        output[i] = Math.random() * 2 - 1;
      } else if (type === 'pink') {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5;
      } else if (type === 'brown') {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + (0.02 * white)) / 1.02;
        lastOut = output[i];
        output[i] *= 3.5;
      }
    }
    return buffer;
  };

  const initAudio = useCallback(() => {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      
      analyserRef.current = audioCtxRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      
      mainGainRef.current = audioCtxRef.current.createGain();
      mainGainRef.current.connect(analyserRef.current);
      analyserRef.current.connect(audioCtxRef.current.destination);
      
      isochronicGainRef.current = audioCtxRef.current.createGain();
      isochronicGainRef.current.connect(mainGainRef.current);

      ambientGainRef.current = audioCtxRef.current.createGain();
      ambientGainRef.current.connect(mainGainRef.current);

      // Left Channel
      leftOscRef.current = audioCtxRef.current.createOscillator();
      leftPannerRef.current = audioCtxRef.current.createStereoPanner();
      leftPannerRef.current.pan.value = -1;
      leftOscRef.current.connect(leftPannerRef.current);
      leftPannerRef.current.connect(isochronicGainRef.current);

      // Right Channel
      rightOscRef.current = audioCtxRef.current.createOscillator();
      rightPannerRef.current = audioCtxRef.current.createStereoPanner();
      rightPannerRef.current.pan.value = 1;
      rightOscRef.current.connect(rightPannerRef.current);
      rightPannerRef.current.connect(isochronicGainRef.current);

      leftOscRef.current.start();
      rightOscRef.current.start();
    }
  }, []);

  const updateShepardTone = useCallback(() => {
    if (!audioCtxRef.current || !settings.shepardTone || !settings.isPlaying) {
      shepardOscsRef.current.forEach(o => o.stop());
      shepardOscsRef.current = [];
      shepardGainsRef.current = [];
      return;
    }

    if (shepardOscsRef.current.length === 0) {
      const numOctaves = 6;
      for (let i = 0; i < numOctaves; i++) {
        const osc = audioCtxRef.current.createOscillator();
        const gain = audioCtxRef.current.createGain();
        osc.connect(gain);
        gain.connect(mainGainRef.current!);
        osc.start();
        shepardOscsRef.current.push(osc);
        shepardGainsRef.current.push(gain);
      }
    }

    const now = audioCtxRef.current.currentTime;
    const duration = 10; // 10 seconds per octave cycle
    const baseFreq = 40;

    shepardOscsRef.current.forEach((osc, i) => {
      const gain = shepardGainsRef.current[i];
      const isTritone = settings.tritoneParadox && i >= shepardOscsRef.current.length / 2;
      const offset = ((i % (shepardOscsRef.current.length / (settings.tritoneParadox ? 2 : 1))) / (shepardOscsRef.current.length / (settings.tritoneParadox ? 2 : 1))) * duration;
      const tritoneShift = isTritone ? Math.pow(2, 6/12) : 1;
      
      // Frequency ramp
      osc.frequency.cancelScheduledValues(now);
      const freqAt = (t: number) => baseFreq * tritoneShift * Math.pow(2, ((t + offset) % duration) / duration * 6);
      osc.frequency.setValueAtTime(freqAt(now), now);
      
      // Volume ramp (bell curve)
      gain.gain.cancelScheduledValues(now);
      const volumeAt = (t: number) => {
        const progress = ((t + offset) % duration) / duration;
        return Math.sin(progress * Math.PI) * 0.2;
      };
      gain.gain.setValueAtTime(volumeAt(now), now);
    });
  }, [settings.shepardTone, settings.tritoneParadox, settings.isPlaying]);

  useEffect(() => {
    let interval: any;
    if (audioCtxRef.current && settings.isPlaying && settings.octaveIllusion) {
      interval = setInterval(() => {
        const now = audioCtxRef.current!.currentTime;
        const isHigh = Math.floor(now * 2) % 2 === 0;
        leftOscRef.current!.frequency.setTargetAtTime(isHigh ? 800 : 400, now, 0.05);
        rightOscRef.current!.frequency.setTargetAtTime(isHigh ? 400 : 800, now, 0.05);
      }, 500);
    }
    return () => clearInterval(interval);
  }, [settings.octaveIllusion, settings.isPlaying]);

  useEffect(() => {
    if (audioCtxRef.current && settings.isPlaying) {
      if (audioCtxRef.current.state === 'suspended') audioCtxRef.current.resume();

      if (!settings.shepardTone && !settings.octaveIllusion) {
        leftOscRef.current!.frequency.setTargetAtTime(settings.baseFreq, audioCtxRef.current.currentTime, 0.1);
        rightOscRef.current!.frequency.setTargetAtTime(settings.baseFreq + settings.beatFreq, audioCtxRef.current.currentTime, 0.1);
        isochronicGainRef.current!.gain.setTargetAtTime(settings.beatIntensity, audioCtxRef.current.currentTime, 0.1);
        leftPannerRef.current!.pan.setTargetAtTime(-settings.channelSeparation, audioCtxRef.current.currentTime, 0.1);
        rightPannerRef.current!.pan.setTargetAtTime(settings.channelSeparation, audioCtxRef.current.currentTime, 0.1);
      } else if (settings.shepardTone) {
        leftOscRef.current!.frequency.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.1);
        rightOscRef.current!.frequency.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.1);
      }

      mainGainRef.current!.gain.setTargetAtTime(settings.volume, audioCtxRef.current.currentTime, 0.1);

      if (settings.isochronic && !settings.shepardTone) {
        const pulseRate = settings.beatFreq;
        isochronicGainRef.current!.gain.cancelScheduledValues(audioCtxRef.current.currentTime);
        const now = audioCtxRef.current.currentTime;
        for (let i = 0; i < 10; i++) {
          const time = now + (i / pulseRate);
          isochronicGainRef.current!.gain.setValueAtTime(1, time);
          isochronicGainRef.current!.gain.setValueAtTime(0, time + (0.5 / pulseRate));
        }
      }

      if (settings.ambientType !== 'none') {
        if (ambientSourceRef.current) ambientSourceRef.current.stop();
        const buffer = createNoiseBuffer(settings.ambientType as any);
        if (buffer) {
          ambientSourceRef.current = audioCtxRef.current.createBufferSource();
          ambientSourceRef.current.buffer = buffer;
          ambientSourceRef.current.loop = true;
          ambientSourceRef.current.connect(ambientGainRef.current!);
          ambientSourceRef.current.start();
          ambientGainRef.current!.gain.setTargetAtTime(settings.ambientVolume, audioCtxRef.current.currentTime, 0.1);
        }
      } else {
        ambientGainRef.current!.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.1);
      }

      updateShepardTone();
    } else if (mainGainRef.current) {
      mainGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current?.currentTime || 0, 0.1);
      shepardOscsRef.current.forEach(o => o.stop());
      shepardOscsRef.current = [];
    }
  }, [settings, updateShepardTone]);

  const togglePlay = () => {
    if (!audioCtxRef.current) initAudio();
    setSettings(prev => ({ ...prev, isPlaying: !prev.isPlaying }));
  };

  const updateSettings = (newSettings: Partial<AudioSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  return { settings, togglePlay, updateSettings, analyser: analyserRef.current };
}

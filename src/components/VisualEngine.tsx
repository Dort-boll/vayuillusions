import React, { useRef, useEffect } from 'react';
import * as THREE from 'three';
import { VisualSettings } from '../types';

interface VisualEngineProps {
  settings: VisualSettings;
  analyser?: AnalyserNode | null;
  isFocused?: boolean;
}

export const VisualEngine: React.FC<VisualEngineProps> = ({ settings, analyser, isFocused }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const materialRef = useRef<THREE.ShaderMaterial | null>(null);
  const settingsRef = useRef(settings);
  const isFocusedRef = useRef(isFocused);
  const dataArrayRef = useRef<Uint8Array | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mouseRef = useRef(new THREE.Vector2(0.5, 0.5));
  const targetMouseRef = useRef(new THREE.Vector2(0.5, 0.5));
  const focusRef = useRef(0);
  const intensityRef = useRef(settings.intensity);

  useEffect(() => {
    settingsRef.current = settings;
    isFocusedRef.current = isFocused;
  }, [settings, isFocused]);

  useEffect(() => {
    analyserRef.current = analyser || null;
    if (analyser && !dataArrayRef.current) {
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    }
  }, [analyser]);

  useEffect(() => {
    if (!containerRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 10);
    camera.position.z = 1;

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true
    });
    
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    containerRef.current.appendChild(renderer.domElement);

    const vertexShader = `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        // Ensure full screen coverage and centering
        gl_Position = vec4(position, 1.0);
      }
    `;

    const fragmentShader = `
      precision highp float;
      uniform float uTime;
      uniform float uIntensity;
      uniform float uDistortion;
      uniform float uKaleidoscope;
      uniform float uSpeed;
      uniform int uMode;
      uniform int uPrevMode;
      uniform float uTransition;
      uniform float uAudio;
      uniform float uFocus;
      uniform float uNeuralPulse;
      uniform vec2 uResolution;
      uniform vec2 uMouse;
      varying vec2 vUv;

      #define PI 3.14159265359

      vec3 hsv2rgb(vec3 c) {
        vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
        vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
        return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
      }

      vec3 getModeColor(int mode, vec2 uv, float time, float intensity) {
        if (mode < 0) return vec3(0.0);
        float d = length(uv);
        vec3 color = vec3(0.0);
        
        if (mode == 0) { // Wave Mode
          float wave = sin(d * 20.0 - time * 4.0) + sin(uv.x * 15.0 + time * 2.0);
          color = hsv2rgb(vec3(d * 0.5 + time * 0.1, 0.8, 1.0)) * abs(wave) * intensity;
        } else if (mode == 1) { // Neural Network
          for(int i = 0; i < 8; i++) {
            float fi = float(i);
            vec2 p = uv + 0.5 * vec2(sin(time * 0.5 + fi), cos(time * 0.3 + fi * 1.5));
            color += (0.01 / length(p)) * intensity * hsv2rgb(vec3(fi / 8.0 + time * 0.1, 0.7, 1.0));
          }
        } else if (mode == 3) { // Scintillating Grid
          vec2 g = fract(uv * 10.0) - 0.5;
          color = vec3(smoothstep(0.4, 0.45, length(g)) * 0.8 * intensity);
          float spots = smoothstep(0.1, 0.05, length(fract(uv * 10.0 + 0.5) - 0.5));
          color -= spots * 0.7 * intensity * (0.5 + 0.5 * sin(time * 8.0));
        } else if (mode == 4) { // Rotating Rings
          float r = length(uv);
          float a = atan(uv.y, uv.x);
          float ring = sin(r * 50.0 - time * 3.0 + sin(a * 12.0));
          color = hsv2rgb(vec3(r * 0.2 + time * 0.1, 0.6, 1.0)) * smoothstep(-0.2, 0.2, ring) * intensity;
        } else if (mode == 9) { // Muller-Lyer
          float line = smoothstep(0.005, 0.0, abs(uv.y) - 0.002) * smoothstep(0.4, 0.39, abs(uv.x));
          float arrow1 = smoothstep(0.005, 0.0, abs(uv.y - abs(uv.x + 0.3)) - 0.002) * step(abs(uv.x + 0.3), 0.1);
          float arrow2 = smoothstep(0.005, 0.0, abs(uv.y + abs(uv.x - 0.3)) - 0.002) * step(abs(uv.x - 0.3), 0.1);
          color = vec3(line + arrow1 + arrow2) * intensity;
        } else if (mode == 10) { // Ponzo
          float line1 = smoothstep(0.005, 0.0, abs(uv.y - 0.2)) * smoothstep(0.2, 0.19, abs(uv.x));
          float line2 = smoothstep(0.005, 0.0, abs(uv.y + 0.2)) * smoothstep(0.2, 0.19, abs(uv.x));
          float track1 = smoothstep(0.005, 0.0, abs(uv.x - (uv.y + 0.5) * 0.5));
          float track2 = smoothstep(0.005, 0.0, abs(uv.x + (uv.y + 0.5) * 0.5));
          color = vec3(line1 + line2 + track1 + track2) * intensity;
        } else if (mode == 11) { // Hering
          float a = atan(uv.y, uv.x);
          float radial = smoothstep(0.002, 0.0, abs(sin(a * 40.0)) * 0.05);
          float line1 = smoothstep(0.003, 0.0, abs(uv.x - 0.15));
          float line2 = smoothstep(0.003, 0.0, abs(uv.x + 0.15));
          color = vec3(radial * 0.4 + line1 + line2) * intensity;
        } else if (mode == 12) { // Zollner
          vec2 g = uv * 15.0;
          float line = smoothstep(0.03, 0.0, abs(fract(g.x) - 0.5));
          float angle = PI * 0.25;
          if (mod(floor(g.x), 2.0) == 0.0) angle = -PI * 0.25;
          vec2 rv = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * g;
          float hatch = smoothstep(0.05, 0.0, abs(fract(rv.y * 4.0) - 0.5)) * step(abs(fract(g.x) - 0.5), 0.2);
          color = vec3(line + hatch) * intensity;
        } else if (mode == 13) { // Poggendorff
          float rect = step(abs(uv.x), 0.1);
          float line = smoothstep(0.005, 0.0, abs(uv.y - uv.x * 0.5));
          color = vec3(line * (1.0 - rect) + rect * 0.2) * intensity;
        } else if (mode == 14) { // Jastrow
          float r = length(uv + vec2(0.0, 0.5));
          float a = atan(uv.y + 0.5, uv.x);
          float shape1 = step(0.4, r) * step(r, 0.6) * step(abs(a - PI/2.0), 0.5);
          float shape2 = step(0.7, r) * step(r, 0.9) * step(abs(a - PI/2.0), 0.5);
          color = vec3(shape1 + shape2) * intensity;
        } else if (mode == 15) { // Checker Shadow
          vec2 g = floor(uv * 8.0);
          float check = mod(g.x + g.y, 2.0);
          float shadow = smoothstep(0.5, -0.5, uv.x + uv.y);
          color = vec3(check * 0.8 * shadow + (1.0 - check) * 0.2 * shadow) * intensity;
        } else if (mode == 16) { // Lilac Chaser
          float dots = 0.0;
          for(int i = 0; i < 12; i++) {
            float fi = float(i);
            float angle = fi * PI * 2.0 / 12.0;
            vec2 p = vec2(cos(angle), sin(angle)) * 0.3;
            float isActive = step(0.05, abs(mod(time * 2.0, 12.0) - fi));
            dots += smoothstep(0.05, 0.04, length(uv - p)) * isActive;
          }
          color = vec3(dots, 0.0, dots) * intensity;
        } else if (mode == 17) { // Rotating Snakes
          vec2 grid = uv * 4.0;
          vec2 gridId = floor(grid + 0.5);
          vec2 gridUv = fract(grid + 0.5) - 0.5;
          float r = length(gridUv);
          float a = atan(gridUv.y, gridUv.x);
          float dir = mod(gridId.x + gridId.y, 2.0) * 2.0 - 1.0;
          float s = fract(a / (2.0 * PI) + time * 2.0 * dir * 0.05);
          vec3 snakeColor = (s < 0.25) ? vec3(0.0, 0.3, 0.8) : (s < 0.5) ? vec3(1.0) : (s < 0.75) ? vec3(0.9, 0.8, 0.0) : vec3(0.0);
          color = snakeColor * intensity * smoothstep(0.48, 0.46, r);
        } else if (mode == 19) { // Troxler
          color = hsv2rgb(vec3(time * 0.05, 0.3, 0.8)) * smoothstep(0.5, 0.0, d + sin(time) * 0.1) * intensity;
        } else if (mode == 34) { // Breathing Square
          float angle = time * 0.5;
          mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
          vec2 rv = rot * uv;
          float square = smoothstep(0.2, 0.19, max(abs(rv.x), abs(rv.y)));
          color = vec3(square * intensity + abs(sin(uv.x * 20.0)) * 0.1);
        } else {
          float v = sin(uv.x * 10.0 + time) + sin(uv.y * 10.0 + time);
          color = hsv2rgb(vec3(v * 0.1 + time * 0.1, 0.8, 1.0)) * intensity;
        }
        return color;
      }

      void main() {
        // Correct aspect ratio and centering for full screen coverage
        vec2 uv = vUv - 0.5;
        float aspect = uResolution.x / uResolution.y;
        
        // Square coordinate system that covers the screen
        if (aspect > 1.0) {
            uv.x *= aspect;
        } else {
            uv.y /= aspect;
        }
        
        // Subtle zoom when focused
        uv *= (1.0 - uFocus * 0.15);
        
        float time = uTime * max(uSpeed, 0.1);
        float intensity = max(uIntensity, 0.05) * (1.0 + uFocus * 0.5);
        
        // Parallax
        uv += (uMouse - 0.5) * 0.05 * uDistortion;
        
        // Kaleidoscope
        if (uKaleidoscope > 1.0) {
          float a = atan(uv.y, uv.x);
          float r = length(uv);
          float segment = 2.0 * PI / floor(uKaleidoscope);
          a = mod(a, segment);
          if (a > segment * 0.5) a = segment - a;
          uv = vec2(cos(a), sin(a)) * r;
        }

        // Mode Transition
        vec3 colorA = getModeColor(uPrevMode, uv, time, intensity);
        vec3 colorB = getModeColor(uMode, uv, time, intensity);
        vec3 color = mix(colorA, colorB, smoothstep(0.0, 1.0, uTransition));
        
        // Post-processing
        float ca = 0.003 * (1.0 + uAudio * 2.0);
        vec3 finalColor;
        finalColor.r = mix(colorA.r, colorB.r, smoothstep(0.0, 1.0, uTransition + ca));
        finalColor.g = mix(colorA.g, colorB.g, smoothstep(0.0, 1.0, uTransition));
        finalColor.b = mix(colorA.b, colorB.b, smoothstep(0.0, 1.0, uTransition - ca));
        
        color = mix(vec3(dot(finalColor, vec3(0.299, 0.587, 0.114))), finalColor, 1.3);
        color *= (0.95 + uNeuralPulse * 0.05); // Subtle neural pulse
        color *= smoothstep(1.5, 0.5, length(vUv - 0.5)); // Vignette
        
        // Noise
        float noise = fract(sin(dot(vUv, vec2(12.9898, 78.233) + time)) * 43758.5453);
        color += (noise - 0.5) * 0.03;
        
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const material = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uIntensity: { value: settingsRef.current.intensity },
        uDistortion: { value: settingsRef.current.distortion },
        uKaleidoscope: { value: settingsRef.current.kaleidoscope },
        uSpeed: { value: settingsRef.current.speed },
        uAudio: { value: 0 },
        uMode: { value: 0 },
        uPrevMode: { value: 0 },
        uTransition: { value: 1.0 },
        uFocus: { value: 0 },
        uNeuralPulse: { value: 0 },
        uResolution: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      },
      vertexShader,
      fragmentShader,
      transparent: false,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    rendererRef.current = renderer;
    materialRef.current = material;

    if (analyser) {
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    }

    let animationId: number;
    const animate = (time: number) => {
      if (!materialRef.current || !rendererRef.current) return;
      
      // Smooth mouse lerping
      mouseRef.current.lerp(targetMouseRef.current, 0.05);
      materialRef.current.uniforms.uMouse.value.copy(mouseRef.current);
      
      // Smooth focus and intensity lerping
      focusRef.current += ( (isFocusedRef.current ? 1.0 : 0.0) - focusRef.current ) * 0.05;
      intensityRef.current += ( settingsRef.current.intensity - intensityRef.current ) * 0.05;
      
      materialRef.current.uniforms.uFocus.value = focusRef.current;
      materialRef.current.uniforms.uIntensity.value = intensityRef.current;
      materialRef.current.uniforms.uNeuralPulse.value = 0.5 + 0.5 * Math.sin(time * 0.0005); // Deep, slow pulse
      
      materialRef.current.uniforms.uTime.value = time * 0.001 * settingsRef.current.speed;
      
      // Smooth transition increment
      if (materialRef.current.uniforms.uTransition.value < 1.0) {
        materialRef.current.uniforms.uTransition.value += 0.02;
      }
      if (analyserRef.current && dataArrayRef.current) {
        analyserRef.current.getByteFrequencyData(dataArrayRef.current);
        let sum = 0;
        for (let i = 0; i < dataArrayRef.current.length; i++) {
          sum += dataArrayRef.current[i];
        }
        materialRef.current.uniforms.uAudio.value = sum / (dataArrayRef.current.length * 255);
      }

      rendererRef.current.render(scene, camera);
      animationId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      if (!rendererRef.current || !materialRef.current || !containerRef.current) return;
      const width = window.innerWidth;
      const height = window.innerHeight;
      rendererRef.current.setSize(width, height);
      materialRef.current.uniforms.uResolution.value.set(width, height);
    };

    const updateMouse = (x: number, y: number) => {
      if (!containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      targetMouseRef.current.set(
        (x - rect.left) / rect.width,
        1.0 - ((y - rect.top) / rect.height)
      );
    };

    const handleMouseMove = (e: MouseEvent) => updateMouse(e.clientX, e.clientY);
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        updateMouse(e.touches[0].clientX, e.touches[0].clientY);
      }
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    handleResize(); // Initialize correct size
    animationId = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      cancelAnimationFrame(animationId);
      renderer.dispose();
      geometry.dispose();
      material.dispose();
      if (containerRef.current && renderer.domElement.parentNode === containerRef.current) {
        containerRef.current.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    if (materialRef.current) {
      materialRef.current.uniforms.uDistortion.value = settings.distortion;
      materialRef.current.uniforms.uKaleidoscope.value = settings.kaleidoscope;
      materialRef.current.uniforms.uSpeed.value = settings.speed;
      
      const modes = [
        'wave', 'particles', 'symmetry', 'grid', 'motion', 'phi', 'ebbinghaus', 'synesthesia', 'tessellation',
        'muller-lyer', 'ponzo', 'hering', 'zollner', 'poggendorff', 'jastrow', 'checker-shadow', 'lilac-chaser',
        'rotating-snakes', 'fraser-spiral', 'troxler', 'necker-cube', 'rubin-vase',
        'cafe-wall', 'mach-bands', 'whites-illusion', 'cornsweet', 'expanding-hole',
        'glissando-illusion', 'speech-to-song', 'penrose-triangle', 'impossible-trident',
        'pinna-brelstaff', 'scintillating-lustre', 'stepping-feet', 'breathing-square'
      ];
      
      const newMode = modes.indexOf(settings.mode);
      if (newMode !== materialRef.current.uniforms.uMode.value) {
        materialRef.current.uniforms.uPrevMode.value = materialRef.current.uniforms.uMode.value;
        materialRef.current.uniforms.uMode.value = newMode;
        materialRef.current.uniforms.uTransition.value = 0.0;
      }
    }
  }, [settings]);

  return <div ref={containerRef} className="fixed inset-0 z-0 bg-black" />;
};

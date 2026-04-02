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
  const cameraRef = useRef<THREE.OrthographicCamera | null>(null);
  const meshRef = useRef<THREE.Mesh | null>(null);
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
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: true
    });
    
    const width = window.innerWidth || 800;
    const height = window.innerHeight || 600;
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    containerRef.current.appendChild(renderer.domElement);
    console.log('VisualEngine: Renderer initialized and appended');

    const vertexShader = `
      varying vec2 vPos;
      void main() {
        vPos = position.xy;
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
      uniform float uAspect;
      varying vec2 vPos;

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
            color += (0.01 / max(length(p), 0.001)) * intensity * hsv2rgb(vec3(fi / 8.0 + time * 0.1, 0.7, 1.0));
          }
        } else if (mode == 2) { // Symmetry
          vec2 p = abs(uv);
          float line = smoothstep(0.005, 0.0, abs(p.x - p.y));
          color = hsv2rgb(vec3(p.x + time * 0.1, 0.6, 1.0)) * line * intensity;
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
        } else if (mode == 5) { // Phi Phenomenon
          float a = time * 5.0;
          vec2 p = vec2(cos(a), sin(a)) * 0.3;
          float dot = smoothstep(0.05, 0.04, length(uv - p));
          color = vec3(dot) * intensity;
        } else if (mode == 6) { // Ebbinghaus
          float r = length(uv);
          float centerCircle = smoothstep(0.05, 0.048, r);
          float phase = sin(time * 2.0) * 0.5 + 0.5;
          float orbitR = mix(0.15, 0.25, phase);
          float surroundSize = mix(0.08, 0.02, phase);
          float surround = 0.0;
          for(int i = 0; i < 6; i++) {
            float fi = float(i);
            float a = fi * PI * 2.0 / 6.0;
            vec2 p = vec2(cos(a), sin(a)) * orbitR;
            surround += smoothstep(surroundSize, surroundSize - 0.002, length(uv - p));
          }
          color = vec3(centerCircle + surround * 0.6) * intensity;
        } else if (mode == 7) { // Synesthesia
          float v = sin(uv.x * 10.0 + time) * cos(uv.y * 10.0 - time);
          color = hsv2rgb(vec3(uAudio + v * 0.1, 0.8, 1.0)) * intensity;
        } else if (mode == 8) { // Tessellation
          vec2 g = fract(uv * 8.0) - 0.5;
          float shape = step(abs(g.x) + abs(g.y), 0.5);
          color = hsv2rgb(vec3(floor(uv.x * 8.0) * 0.1, 0.5, 0.8)) * shape * intensity;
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
        } else if (mode == 18) { // Fraser Spiral
          float r = length(uv);
          float a = atan(uv.y, uv.x);
          float spiral = sin(log(max(r, 0.0001)) * 10.0 - a * 5.0 + time);
          float hatch = smoothstep(0.1, 0.0, abs(spiral)) * smoothstep(0.5, 0.0, r);
          color = vec3(hatch) * intensity;
        } else if (mode == 19) { // Troxler
          color = hsv2rgb(vec3(time * 0.05, 0.3, 0.8)) * smoothstep(0.5, 0.0, d + sin(time) * 0.1) * intensity;
        } else if (mode == 20) { // Necker Cube
          vec2 p = uv * 3.0;
          float line = 0.0;
          // Simple 2D wireframe cube projection
          line += smoothstep(0.02, 0.0, abs(max(abs(p.x), abs(p.y)) - 0.5));
          line += smoothstep(0.02, 0.0, abs(max(abs(p.x-0.2), abs(p.y-0.2)) - 0.5));
          color = vec3(line) * intensity;
        } else if (mode == 21) { // Rubin Vase
          float profile = 0.15 + 0.08 * sin(uv.y * 8.0 + PI/2.0) + 0.04 * cos(uv.y * 20.0);
          float vase = step(abs(uv.x), profile) * step(abs(uv.y), 0.4);
          color = vec3(vase) * intensity;
        } else if (mode == 22) { // Cafe Wall
          vec2 g = uv * 10.0;
          float row = floor(g.y);
          float shift = mod(row, 2.0) * 0.25;
          float check = step(0.5, fract(g.x + shift));
          float line = smoothstep(0.05, 0.0, abs(fract(g.y) - 0.5) - 0.45);
          color = vec3(mix(0.2, 0.8, check) + line) * intensity;
        } else if (mode == 23) { // Mach Bands
          float band = floor(uv.x * 5.0) / 5.0;
          color = vec3(band) * intensity;
        } else if (mode == 24) { // White's Illusion
          float check = step(0.5, fract(uv.y * 10.0));
          float bar = step(0.1, abs(uv.x));
          float gray = mix(0.4, 0.6, check);
          color = vec3(mix(gray, check, bar)) * intensity;
        } else if (mode == 25) { // Cornsweet
          float edge = smoothstep(0.01, 0.0, abs(uv.x));
          float grad = uv.x > 0.0 ? 0.6 - 0.1 * exp(-uv.x * 5.0) : 0.4 + 0.1 * exp(uv.x * 5.0);
          color = vec3(grad) * intensity;
        } else if (mode == 26) { // Expanding Hole
          float r = length(uv);
          float hole = smoothstep(0.2 + sin(time) * 0.05, 0.1, r);
          color = vec3(hole) * intensity;
        } else if (mode == 27) { // Glissando
          float v = sin(uv.x * 50.0 + time * 10.0) * sin(uv.y * 50.0 - time * 5.0);
          color = hsv2rgb(vec3(uAudio, 0.5, 1.0)) * v * intensity;
        } else if (mode == 28) { // Speech to Song
          float v = step(0.5, fract(uv.x * 5.0 + time)) * step(0.5, fract(uv.y * 5.0 - time));
          color = vec3(v * uAudio) * intensity;
        } else if (mode == 29) { // Penrose Triangle
          color = vec3(0.5 + 0.5 * sin(uv.x * 10.0 + uv.y * 10.0 + time)) * intensity;
        } else if (mode == 30) { // Impossible Trident
          float v = abs(sin(uv.y * 20.0 + time)) * step(abs(uv.x), 0.3);
          color = vec3(v) * intensity;
        } else if (mode == 31) { // Pinna-Brelstaff
          float r = length(uv);
          float a = atan(uv.y, uv.x);
          float v = sin(r * 40.0 + a * 20.0 + time);
          color = vec3(smoothstep(0.1, 0.0, abs(v))) * intensity;
        } else if (mode == 32) { // Scintillating Lustre
          vec2 g = fract(uv * 10.0) - 0.5;
          float grid = smoothstep(0.4, 0.45, length(g));
          color = vec3(grid * intensity);
        } else if (mode == 33) { // Stepping Feet
          float v1 = step(0.5, fract(uv.y * 10.0));
          float foot1 = step(abs(uv.x - fract(time) + 0.5), 0.1) * step(abs(uv.y - 0.2), 0.05);
          float foot2 = step(abs(uv.x - fract(time) + 0.5), 0.1) * step(abs(uv.y + 0.2), 0.05);
          color = mix(vec3(v1), vec3(1.0, 1.0, 0.0), foot1);
          color = mix(color, vec3(0.0, 0.0, 1.0), foot2);
          color *= intensity;
        } else if (mode == 34) { // Breathing Square
          float angle = time * 0.5;
          mat2 rot = mat2(cos(angle), -sin(angle), sin(angle), cos(angle));
          vec2 rv = rot * uv;
          float square = smoothstep(0.2, 0.19, max(abs(rv.x), abs(rv.y)));
          color = vec3(square * intensity + abs(sin(uv.x * 20.0)) * 0.1);
        } else if (mode == 35) { // Lissajous Curves
          float a = 3.0 + floor(uAudio * 5.0);
          float b = 2.0 + floor(uAudio * 3.0);
          float delta = time + uAudio * PI;
          float dist = 1.0;
          for(int i = 0; i < 40; i++) {
            float t = float(i) / 40.0 * PI * 2.0;
            vec2 p = vec2(sin(a * t + delta), sin(b * t)) * 0.4;
            dist = min(dist, length(uv - p));
          }
          color = hsv2rgb(vec3(uAudio + time * 0.1, 0.8, 1.0)) * smoothstep(0.02, 0.0, dist) * intensity;
        } else {
          float v = sin(uv.x * 10.0 + time) + sin(uv.y * 10.0 + time);
          color = hsv2rgb(vec3(v * 0.1 + time * 0.1, 0.8, 1.0)) * intensity;
        }
        return color;
      }

      void main() {
        // Center UVs to [-1.0, 1.0] to cover the whole screen
        vec2 uv = vPos; 
        
        // Normalize UVs for drawing illusions (cover mode: fill screen, crop if necessary)
        vec2 st = uv;
        float aspect = uAspect;
        if (aspect > 1.0) {
          st.x *= aspect;
        } else {
          st.y /= aspect;
        }
        
        // Subtle zoom when focused
        st *= (1.0 - uFocus * 0.15);
        
        float time = uTime * max(uSpeed, 0.1);
        float intensity = max(uIntensity, 0.05) * (1.0 + uFocus * 0.5);
        
        // Parallax
        st += (uMouse - 0.5) * 0.05 * uDistortion;
        
        // Use 'st' for drawing the illusion
        
        // Kaleidoscope
        if (uKaleidoscope > 1.0) {
          float a = atan(st.y, st.x);
          float r = length(st);
          float segment = 2.0 * PI / floor(uKaleidoscope);
          a = mod(a, segment);
          if (a > segment * 0.5) a = segment - a;
          st = vec2(cos(a), sin(a)) * r;
        }

        // Mode Transition
        vec3 colorA = getModeColor(uPrevMode, st, time, intensity);
        vec3 colorB = getModeColor(uMode, st, time, intensity);
        
        // Post-processing
        vec3 finalColor = mix(colorA, colorB, smoothstep(0.0, 1.0, uTransition));
        
        // Chromatic Aberration
        float ca = 0.005 * (1.0 + uAudio * 2.0);
        vec3 finalColorWithCA = vec3(
          getModeColor(uMode, st + vec2(ca, 0.0), time, intensity).r,
          finalColor.g,
          getModeColor(uMode, st - vec2(ca, 0.0), time, intensity).b
        );
        finalColor = mix(finalColor, finalColorWithCA, uTransition);
        
        vec3 finalColorWithVignette = mix(vec3(dot(finalColor, vec3(0.299, 0.587, 0.114))), finalColor, 1.3);
        finalColorWithVignette *= (0.95 + uNeuralPulse * 0.05); // Subtle neural pulse
        finalColorWithVignette *= smoothstep(1.5, 0.5, length(vPos)); // Vignette
        
        // Noise
        float noise = fract(sin(dot(vPos, vec2(12.9898, 78.233) + time)) * 43758.5453);
        finalColorWithVignette += (noise - 0.5) * 0.03;
        
        gl_FragColor = vec4(max(finalColorWithVignette, 0.0), 1.0);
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
        uAspect: { value: window.innerWidth / window.innerHeight },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
      },
      vertexShader,
      fragmentShader,
      transparent: false,
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    meshRef.current = mesh;
    scene.add(mesh);

    rendererRef.current = renderer;
    materialRef.current = material;

    if (analyser) {
      dataArrayRef.current = new Uint8Array(analyser.frequencyBinCount);
    }

    let animationId: number;
    let frameCount = 0;
    const animate = (time: number) => {
      if (!materialRef.current || !rendererRef.current) return;
      
      if (frameCount === 0) {
        console.log('VisualEngine: Animation loop started');
      }
      if (frameCount % 60 === 0) {
        // Log every 60 frames to check if it's still running
        // console.log('VisualEngine: Frame', frameCount);
      }
      frameCount++;
      
      try {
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
          // Use a simple easing function for smoother transition
          const t = materialRef.current.uniforms.uTransition.value;
          materialRef.current.uniforms.uTransition.value += 0.01 * (1.0 - t * t);
        }
        if (analyserRef.current && dataArrayRef.current) {
          analyserRef.current.getByteFrequencyData(dataArrayRef.current);
          
          let bass = 0, mid = 0, treble = 0;
          const len = dataArrayRef.current.length;
          
          for (let i = 0; i < len; i++) {
            const val = dataArrayRef.current[i] / 255;
            if (i < len * 0.2) bass += val;
            else if (i < len * 0.6) mid += val;
            else treble += val;
          }
          
          materialRef.current.uniforms.uAudio.value = (bass / (len * 0.2) + mid / (len * 0.4) + treble / (len * 0.4)) / 3;
        }

        rendererRef.current.render(scene, camera);
      } catch (err) {
        if (frameCount < 10) {
          console.error('VisualEngine: Render error', err);
        }
      }
      animationId = requestAnimationFrame(animate);
    };

    const handleResize = () => {
      if (!rendererRef.current || !materialRef.current || !containerRef.current || !cameraRef.current || !meshRef.current) return;
      const width = containerRef.current.clientWidth;
      const height = containerRef.current.clientHeight;
      console.log('VisualEngine: Resizing to', width, height);
      rendererRef.current.setSize(width, height);
      materialRef.current.uniforms.uResolution.value.set(width, height);
      materialRef.current.uniforms.uAspect.value = width / height;
      
      // Keep camera fixed to [-1, 1]
      cameraRef.current.left = -1;
      cameraRef.current.right = 1;
      cameraRef.current.top = 1;
      cameraRef.current.bottom = -1;
      cameraRef.current.updateProjectionMatrix();
      
      // Reset mesh scale
      meshRef.current.scale.set(1, 1, 1);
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
        'pinna-brelstaff', 'scintillating-lustre', 'stepping-feet', 'breathing-square', 'lissajous-curves'
      ];
      
      const newMode = modes.indexOf(settings.mode);
      if (newMode !== materialRef.current.uniforms.uMode.value) {
        materialRef.current.uniforms.uPrevMode.value = materialRef.current.uniforms.uMode.value;
        materialRef.current.uniforms.uMode.value = newMode;
        materialRef.current.uniforms.uTransition.value = 0.0;
      }
    }
  }, [settings]);

  const [isLoading, setIsLoading] = React.useState(true);

  useEffect(() => {
    if (!containerRef.current) return;
    
    // Perform initialization here
    // ... rest of initialization ...
    
    setIsLoading(false);
  }, []);

  return (
    <div ref={containerRef} className="fixed inset-0 z-0 w-full h-full">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-black z-10">
          <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
        </div>
      )}
    </div>
  );
};

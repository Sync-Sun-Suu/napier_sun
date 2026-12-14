import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Compass, Eye, Navigation, Sparkles, Wind } from 'lucide-react';
import { COLOR_PALETTES, NapierClockState } from '../types/studio';
import { soundEngine } from '../utils/audio';

interface AuroraSanctuaryCanvasProps {
  state: NapierClockState;
  resetSignal: number;
  uiHidden: boolean;
  onToggleUiHidden: () => void;
  onChangeState: (updater: (prev: NapierClockState) => NapierClockState) => void;
  canvasRefOut: React.MutableRefObject<HTMLCanvasElement | null>;
}

interface TimeDisplay {
  hours: string;
  minutes: string;
  seconds: string;
  dateText: string;
  dayText: string;
  secondsRatio: number;
}

interface JewelSnowCrystal {
  group: THREE.Group;
  gemMesh: THREE.Mesh;
  starLines: THREE.LineSegments;
  baseX: number;
  baseY: number;
  baseZ: number;
  fallSpeed: number;
  swayFreq: number;
  swayPhase: number;
  rotSpeedX: number;
  rotSpeedY: number;
  rotSpeedZ: number;
  baseScale: number;
  meltProgress: number; // 0 = normal, > 0 = glowing & melting into light
  prismHueOffset: number;
}

interface MeltingBurst {
  group: THREE.Group;
  outerRing: THREE.Mesh;
  innerRing: THREE.Mesh;
  lakeRing: THREE.Mesh;
  crystalMesh: THREE.LineSegments;
  gemCore: THREE.Mesh;
  dropletPoints: THREE.Points;
  dropletVelocities: Float32Array;
  age: number;
  maxAge: number;
  active: boolean;
}

interface AuroraRibbonData {
  mesh: THREE.Mesh;
  mirrorMesh: THREE.Mesh;
  material: THREE.ShaderMaterial;
  mirrorMaterial: THREE.ShaderMaterial;
  baseZ: number;
  phaseOffset: number;
  freqScale: number;
  ampScale: number;
}

const WEEKDAYS_EN = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];

function readCurrentTime(): TimeDisplay {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  const s = String(now.getSeconds()).padStart(2, '0');
  const ms = now.getMilliseconds();
  return {
    hours: h,
    minutes: m,
    seconds: s,
    dateText: `${now.getFullYear()}.${String(now.getMonth() + 1).padStart(2, '0')}.${String(
      now.getDate()
    ).padStart(2, '0')}`,
    dayText: WEEKDAYS_EN[now.getDay()],
    secondsRatio: (now.getSeconds() + ms / 1000) / 60,
  };
}

/**
 * Builds an intricate jewel-cut hexagonal snowflake geometry
 */
function buildJewelSnowGeometry(): THREE.BufferGeometry {
  const vertices: number[] = [];
  const arms = 6;
  for (let i = 0; i < arms; i++) {
    const angle = (i / arms) * Math.PI * 2;
    const cosA = Math.cos(angle);
    const sinA = Math.sin(angle);
    // Main crystalline spire
    vertices.push(0, 0, 0, cosA * 0.62, sinA * 0.62, 0);

    // Fractal diamond-cut twigs at r = 0.25, 0.40, 0.52
    for (const branchR of [0.24, 0.39, 0.51]) {
      const bx = cosA * branchR;
      const by = sinA * branchR;
      const twigLen = branchR === 0.24 ? 0.17 : branchR === 0.39 ? 0.14 : 0.09;
      for (const side of [-1, 1]) {
        const twigAngle = angle + side * (Math.PI / 3);
        const tx = bx + Math.cos(twigAngle) * twigLen;
        const ty = by + Math.sin(twigAngle) * twigLen;
        vertices.push(bx, by, 0, tx, ty, 0);
      }
    }
  }
  // Inner double hexagonal jewel facets
  for (const ringR of [0.16, 0.31]) {
    for (let i = 0; i < arms; i++) {
      const a1 = (i / arms) * Math.PI * 2;
      const a2 = ((i + 1) / arms) * Math.PI * 2;
      vertices.push(
        Math.cos(a1) * ringR,
        Math.sin(a1) * ringR,
        0,
        Math.cos(a2) * ringR,
        Math.sin(a2) * ringR,
        0
      );
    }
  }
  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  return geom;
}

/**
 * Creates a soft radial glow texture for sparkling diamond-dust & moonlight glints
 */
function createJewelGlowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
    grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
    grad.addColorStop(0.25, 'rgba(224, 242, 254, 0.85)');
    grad.addColorStop(0.55, 'rgba(165, 243, 252, 0.32)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    // Subtle 4-point diamond star cross
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillRect(31, 6, 2, 52);
    ctx.fillRect(6, 31, 52, 2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Silky, ultra-smooth GPU Fragment/Vertex Shader for the 3D Aurora Curtains
 * Eliminates polygon faceting ("カクカク") by computing continuous per-pixel silk rays & smooth spline waves
 */
function createSilkyAuroraShader(
  primaryColor: THREE.Color,
  secondaryColor: THREE.Color,
  accentColor: THREE.Color,
  phaseOffset: number,
  freqScale: number,
  ampScale: number,
  isMirror: boolean
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uWind: { value: 0.5 },
      uWaveAmp: { value: 0.82 },
      uHeartbeat: { value: 0.2 },
      uPitchNorm: { value: 0.5 },
      uTouchX: { value: 0 },
      uTouchAge: { value: 10 },
      uPhase: { value: phaseOffset },
      uFreq: { value: freqScale },
      uAmp: { value: ampScale },
      uIsMirror: { value: isMirror ? 1.0 : 0.0 },
      uColorPrimary: { value: primaryColor.clone() },
      uColorSecondary: { value: secondaryColor.clone() },
      uColorAccent: { value: accentColor.clone() },
    },
    vertexShader: `
      uniform float uTime;
      uniform float uWind;
      uniform float uWaveAmp;
      uniform float uHeartbeat;
      uniform float uTouchX;
      uniform float uTouchAge;
      uniform float uPhase;
      uniform float uFreq;
      uniform float uAmp;

      varying vec2 vUv;
      varying float vWorldX;
      varying float vTouchGlow;

      void main() {
        vUv = uv;
        vec3 pos = position;

        // vNorm: 0 at top crown, 1 at bottom glowing fringe
        float vNorm = 1.0 - uv.y;

        // Smooth multi-harmonic sine ribbon curve (no sharp creases)
        float w1 = sin(pos.x * uFreq + uTime * (0.52 + uWind * 0.35) + uPhase) * uAmp;
        float w2 = cos(pos.x * uFreq * 1.359 - uTime * 0.41 + vNorm * 1.35 + uPhase) * (uAmp * 0.52);
        float w3 = sin(pos.x * uFreq * 0.45 + uTime * 0.2718 + uPhase * 1.7) * (uAmp * 0.75);

        // Smooth touch ripple when user strokes or taps the aurora
        float distX = abs(pos.x - uTouchX);
        float touchEnv = exp(-distX * 0.11 - uTouchAge * 1.15) * step(uTouchAge, 3.0);
        float touchWave = sin(distX * 0.55 - uTouchAge * 5.2) * touchEnv * 2.4;
        vTouchGlow = touchEnv;

        float sway = (0.32 + smoothstep(0.0, 1.0, vNorm) * 0.78) * uWaveAmp;
        pos.z += (w1 + w2 + w3 + touchWave) * sway;

        // Gentle wave-like heartbeat lift across the curtain
        float heartLift = sin((uv.x - 0.5) * 6.2831 + uTime * 2.1) * uHeartbeat * 0.55 * uWaveAmp;
        pos.y += heartLift;

        vWorldX = pos.x;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uHeartbeat;
      uniform float uPitchNorm;
      uniform float uPhase;
      uniform float uIsMirror;
      uniform vec3 uColorPrimary;
      uniform vec3 uColorSecondary;
      uniform vec3 uColorAccent;

      varying vec2 vUv;
      varying float vWorldX;
      varying float vTouchGlow;

      void main() {
        // vNorm: 0 at top crown, 1 at bottom bright fringe
        float vNorm = 1.0 - vUv.y;

        // Silky vertical luminance bell curve (soft feathered top & bottom, zero hard edges)
        float bottomSoftFade = smoothstep(1.0, 0.80, vNorm);
        float topSoftFade = smoothstep(0.0, 0.58, vNorm);
        float coreRibbon = exp(-pow((vNorm - 0.72) * 2.6, 2.0));
        float verticalProfile = (coreRibbon * 0.85 + topSoftFade * 0.25) * bottomSoftFade;

        // Smooth horizontal edge feathering
        float uCentered = (vUv.x - 0.5) * 2.0;
        float horizontalFade = smoothstep(1.0, 0.28, abs(uCentered));

        // Continuous per-pixel vertical aurora light pillars (silky curtains)
        float pillar1 = 0.5 + 0.5 * sin(vWorldX * 0.62 + uTime * (1.05 + uPitchNorm * 0.7) + uPhase);
        float pillar2 = 0.5 + 0.5 * cos(vWorldX * 1.45 - uTime * 0.78 + uPhase * 2.1);
        float pillar3 = 0.5 + 0.5 * sin(vWorldX * 2.65 + uTime * 1.35 + vNorm * 1.8);
        float silkRays = 0.52 + 0.28 * pillar1 + 0.13 * pillar2 + 0.07 * pillar3;

        // Luminous 3-color gradient: emerald bottom fringe -> cyan mid -> rose-violet crown
        vec3 colBottom = mix(uColorSecondary, uColorPrimary, smoothstep(0.45, 0.88, vNorm));
        vec3 colFull = mix(uColorAccent, colBottom, smoothstep(0.08, 0.65, vNorm));

        // Add moonlight & touch crystal sparkle
        vec3 touchSparkle = vec3(0.88, 0.97, 1.0) * (vTouchGlow * 0.65);
        vec3 finalColor = colFull + touchSparkle;

        float mirrorScale = mix(1.0, 0.42, uIsMirror);
        float alpha = verticalProfile * horizontalFade * silkRays * (0.58 + uHeartbeat * 0.42 + vTouchGlow * 0.35) * mirrorScale;

        gl_FragColor = vec4(finalColor * alpha * 1.45, alpha);
      }
    `,
  });
}

/**
 * Shader for the Frozen Lake Center Mirror Moon Reflection (rippling moonlight pool right in the center of the green ice grid)
 */
function createLakeMoonReflectionShader(
  primaryColor: THREE.Color,
  secondaryColor: THREE.Color
): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uLunarHalo: { value: 0.88 },
      uHeartbeat: { value: 0.2 },
      uColorPrimary: { value: primaryColor.clone() },
      uColorSecondary: { value: secondaryColor.clone() },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uLunarHalo;
      uniform float uHeartbeat;
      uniform vec3 uColorPrimary;
      uniform vec3 uColorSecondary;
      varying vec2 vUv;

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;

        // Gentle water/ice surface wave distortion so the reflected moon shimmers & sways
        float rippleX = sin(p.y * 18.0 + uTime * 2.4) * 0.028 + cos(p.y * 32.0 - uTime * 1.7) * 0.014;
        float rippleY = cos(p.x * 16.0 + uTime * 1.9) * 0.022;
        vec2 wp = p + vec2(rippleX, rippleY);

        float dist = length(wp);

        // Bright full moon disk reflected right in the center of the lake
        float moonCore = smoothstep(0.24, 0.06, dist);
        // Concentric shimmering lunar rings on the water
        float concentric = 0.5 + 0.5 * sin(dist * 26.0 - uTime * 2.718);
        float halo1 = exp(-dist * 3.1) * (0.65 + 0.35 * concentric);
        // Shimmering moonlight path stretching across the lake center
        float moonPath = exp(-abs(wp.x) * 5.2) * exp(-abs(wp.y) * 1.65) * (0.6 + 0.4 * sin(p.y * 28.0 - uTime * 3.1));

        vec3 pearlWhite = vec3(0.97, 0.99, 1.0);
        vec3 col = mix(uColorSecondary, uColorPrimary, 0.45) * (halo1 * 0.75 + moonPath * 0.65)
                 + pearlWhite * (moonCore * 1.25 + moonPath * 0.42);

        float edgeFade = smoothstep(1.0, 0.2, dist);
        float alpha = (moonCore * 0.92 + halo1 * 0.58 + moonPath * 0.48) * edgeFade * (0.65 + uLunarHalo * 0.45 + uHeartbeat * 0.25);

        gl_FragColor = vec4(col, alpha);
      }
    `,
  });
}

export const AuroraSanctuaryCanvas: React.FC<AuroraSanctuaryCanvasProps> = ({
  state,
  resetSignal,
  uiHidden,
  onToggleUiHidden,
  onChangeState,
  canvasRefOut,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<NapierClockState>(state);
  const lastMinuteRef = useRef<number>(new Date().getMinutes());
  const [timeDisplay, setTimeDisplay] = useState<TimeDisplay>(readCurrentTime);
  const [waveTelemetry, setWaveTelemetry] = useState<{
    freq: string;
    wind: string;
    moon: string;
  }>({
    freq: '2.718 Hz',
    wind: '1/f Breeze',
    moon: 'Lunar 88%',
  });

  const flightInputRef = useRef({
    forward: 0,
    strafe: 0,
    vertical: 0,
  });

  useEffect(() => {
    stateRef.current = state;
    soundEngine.setAuroraSound(state.soundEnabled && state.auroraSound);
    soundEngine.setGalaxySound(false);
    soundEngine.setAbyssalSound(false);
    soundEngine.setBonfireSound(false);
    soundEngine.setAuroraHarpMelody(state.auroraHarpMelody);
    soundEngine.setAuroraWindBreeze(state.auroraWindBreeze);
    soundEngine.setReverbDepth(state.reverbDepth);
    soundEngine.setDeepDrone(state.soundEnabled && state.harmonicDrone);
  }, [state]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimeDisplay(readCurrentTime());
      const d = new Date();
      if (d.getSeconds() === 0 && d.getMinutes() !== lastMinuteRef.current) {
        lastMinuteRef.current = d.getMinutes();
        if (stateRef.current.soundEnabled && stateRef.current.autoChime) {
          soundEngine.playClockBell(true, false);
        }
      }
    }, 60);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: stateRef.current.qualityLevel !== 'low',
        powerPreference: 'high-performance',
        preserveDrawingBuffer: true,
      });
    } catch {
      return;
    }

    const dpr =
      stateRef.current.qualityLevel === 'high'
        ? Math.min(window.devicePixelRatio || 1, 2)
        : stateRef.current.qualityLevel === 'medium'
        ? Math.min(window.devicePixelRatio || 1, 1.5)
        : 1;
    renderer.setPixelRatio(dpr);
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);
    canvasRefOut.current = renderer.domElement;

    const scene = new THREE.Scene();
    const initialPal =
      COLOR_PALETTES.find((p) => p.id === stateRef.current.paletteId) ||
      COLOR_PALETTES[0];
    scene.background = new THREE.Color(initialPal.canvasBg);
    scene.fog = new THREE.FogExp2(initialPal.canvasBg, 0.012);

    const camera = new THREE.PerspectiveCamera(
      56,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      260
    );
    camera.position.set(0, 3.6, 21.5);

    const jewelGlowTex = createJewelGlowTexture();

    // Polar Lighting (bright overhead moonlight to make the jewel snow crystals sparkle!)
    const ambientLight = new THREE.AmbientLight(0x334155, 1.8);
    scene.add(ambientLight);

    const overheadMoonLight = new THREE.PointLight(0xf0f9ff, 4.2, 130);
    overheadMoonLight.position.set(0, 20, -4);
    scene.add(overheadMoonLight);

    const lakeBounceLight = new THREE.PointLight(initialPal.primary, 2.8, 65);
    lakeBounceLight.position.set(0, -1.2, 0);
    scene.add(lakeBounceLight);

    // 1. Polar Starfield Dome
    const starCount = 1100;
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      const u = Math.random();
      const v = Math.random();
      const theta = u * Math.PI * 2;
      const phi = Math.acos(2 * v - 1) * 0.48;
      const rad = 75 + Math.random() * 35;
      starPositions[i * 3] = rad * Math.sin(phi) * Math.cos(theta);
      starPositions[i * 3 + 1] = Math.abs(rad * Math.cos(phi)) + 1.5;
      starPositions[i * 3 + 2] = rad * Math.sin(phi) * Math.sin(theta) - 10;

      const c = 0.75 + Math.random() * 0.25;
      starColors[i * 3] = c * 0.92;
      starColors[i * 3 + 1] = c * 0.97;
      starColors[i * 3 + 2] = c;
    }
    const starGeom = new THREE.BufferGeometry();
    starGeom.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
    starGeom.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
    const starMat = new THREE.PointsMaterial({
      size: 0.45,
      map: jewelGlowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const starDome = new THREE.Points(starGeom, starMat);
    scene.add(starDome);

    // 2. Full Polar Moon in the Zenith & Shimmering Mirror Moon in the Center of the Frozen Lake!
    const lunarGroup = new THREE.Group();
    scene.add(lunarGroup);

    const moonGeom = new THREE.SphereGeometry(2.35, 32, 32);
    const moonMat = new THREE.MeshBasicMaterial({
      color: 0xf8fafc,
    });
    const moonMesh = new THREE.Mesh(moonGeom, moonMat);
    // High in the sky directly over the center of the lake
    moonMesh.position.set(0, 15.2, -16);
    lunarGroup.add(moonMesh);

    const haloRings: THREE.Mesh[] = [];
    for (let rIdx = 0; rIdx < 3; rIdx++) {
      const innerR = 2.5 + rIdx * 1.4;
      const outerR = innerR + 0.9 + rIdx * 0.45;
      const ringGeom = new THREE.RingGeometry(innerR, outerR, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: rIdx === 0 ? 0xe0f2fe : rIdx === 1 ? initialPal.secondary : initialPal.accent,
        transparent: true,
        opacity: 0.28 / (rIdx + 1),
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const ringMesh = new THREE.Mesh(ringGeom, ringMat);
      ringMesh.position.copy(moonMesh.position);
      lunarGroup.add(ringMesh);
      haloRings.push(ringMesh);
    }

    // Vertical Moonbeam Column connecting the overhead moon to the lake center reflection
    const moonBeamGeom = new THREE.CylinderGeometry(1.8, 4.8, 17.5, 32, 1, true);
    const moonBeamMat = new THREE.MeshBasicMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.065,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const moonBeamMesh = new THREE.Mesh(moonBeamGeom, moonBeamMat);
    moonBeamMesh.position.set(0, 6.2, -4);
    lunarGroup.add(moonBeamMesh);

    // 3. Frozen Mirror Lake & Center Rippling Moon Reflection
    const lakeGeom = new THREE.PlaneGeometry(140, 140, 32, 32);
    const lakeMat = new THREE.MeshStandardMaterial({
      color: 0x041224,
      roughness: 0.11,
      metalness: 0.86,
      transparent: true,
      opacity: 0.84,
    });
    const lakeMesh = new THREE.Mesh(lakeGeom, lakeMat);
    lakeMesh.rotation.x = -Math.PI / 2;
    lakeMesh.position.y = -2.0;
    scene.add(lakeMesh);

    // Subtle geometric green/cyan ice crystal lattice lines on the frozen lake surface
    const iceGridHelper = new THREE.PolarGridHelper(
      46,
      12,
      10,
      64,
      0x38bdf8,
      0x34d399
    );
    iceGridHelper.position.set(0, -1.98, 0);
    const gridMat = iceGridHelper.material as THREE.Material;
    gridMat.transparent = true;
    gridMat.opacity = 0.16;
    scene.add(iceGridHelper);

    // Shimmering reflected Moon right at the center (0, -1.96, 0) of the green lake lines!
    const centerMoonReflGeom = new THREE.PlaneGeometry(18, 18, 1, 1);
    const centerMoonReflShader = createLakeMoonReflectionShader(
      new THREE.Color(initialPal.primary),
      new THREE.Color(initialPal.secondary)
    );
    const centerMoonReflMesh = new THREE.Mesh(
      centerMoonReflGeom,
      centerMoonReflShader
    );
    centerMoonReflMesh.rotation.x = -Math.PI / 2;
    centerMoonReflMesh.position.set(0, -1.95, 0);
    scene.add(centerMoonReflMesh);

    // Distant snow-covered crystalline mountain silhouettes around horizon
    const mountainGroup = new THREE.Group();
    scene.add(mountainGroup);
    const mtnMat = new THREE.MeshStandardMaterial({
      color: 0x0b1d36,
      roughness: 0.5,
      metalness: 0.4,
      flatShading: true,
    });
    for (let i = 0; i < 18; i++) {
      const ang = (i / 18) * Math.PI * 2;
      const dist = 46 + (i % 3) * 6;
      const height = 4.2 + Math.sin(i * 2.718) * 2.2 + (i % 2) * 1.6;
      const radius = 5.5 + (i % 4) * 1.6;
      const coneGeom = new THREE.ConeGeometry(radius, height, 5);
      const mtn = new THREE.Mesh(coneGeom, mtnMat);
      mtn.position.set(
        Math.cos(ang) * dist,
        -2.0 + height * 0.5,
        Math.sin(ang) * dist - 6
      );
      mtn.rotation.y = i * 0.7;
      mountainGroup.add(mtn);
    }

    // 4. Silky-Smooth 3D Aurora Curtains (Swaying directly above the Moon Reflection in the Lake!)
    const auroraGroup = new THREE.Group();
    scene.add(auroraGroup);
    const maxRibbons = 6;
    const auroraRibbons: AuroraRibbonData[] = [];

    const colP = new THREE.Color(initialPal.primary);
    const colS = new THREE.Color(initialPal.secondary);
    const colA = new THREE.Color(initialPal.accent);

    for (let r = 0; r < maxRibbons; r++) {
      // High horizontal subdivision (160) + GPU Fragment Shader = zero polygon jaggies!
      const widthSpan = 54 + r * 3.5;
      const heightSpan = 10.2 + (r % 2) * 1.8;
      const phaseOffset = r * 1.359;
      const freqScale = 0.085 + r * 0.012;
      const ampScale = 2.1 + (r % 3) * 0.55;
      // Positioned right above the lake center moon reflection (-9 to +4)
      const baseZ = -4.5 + (r - 2.5) * 3.4;

      const skyGeom = new THREE.PlaneGeometry(widthSpan, heightSpan, 160, 28);
      const skyMat = createSilkyAuroraShader(
        colP,
        colS,
        colA,
        phaseOffset,
        freqScale,
        ampScale,
        false
      );
      const skyMesh = new THREE.Mesh(skyGeom, skyMat);
      skyMesh.position.set(0, 6.6 + (r % 2) * 1.2, baseZ);
      auroraGroup.add(skyMesh);

      // Silky Mirror Aurora reflected in the frozen lake below the moon reflection
      const mirrorGeom = new THREE.PlaneGeometry(widthSpan, heightSpan, 120, 20);
      const mirrorMat = createSilkyAuroraShader(
        colP,
        colS,
        colA,
        phaseOffset,
        freqScale,
        ampScale,
        true
      );
      const mirrorMesh = new THREE.Mesh(mirrorGeom, mirrorMat);
      mirrorMesh.position.set(0, -5.8 - (r % 2) * 0.7, baseZ);
      mirrorMesh.scale.y = -0.68;
      auroraGroup.add(mirrorMesh);

      auroraRibbons.push({
        mesh: skyMesh,
        mirrorMesh,
        material: skyMat,
        mirrorMaterial: mirrorMat,
        baseZ,
        phaseOffset,
        freqScale,
        ampScale,
      });
    }

    // 5. Sparkling Jewel Snow Crystals (Faceted 3D Gem Core + 6-Point Star Filigree that sing in the moonlight!)
    const crystalGroup = new THREE.Group();
    scene.add(crystalGroup);
    const sharedJewelStarGeom = buildJewelSnowGeometry();
    const sharedGemCoreGeom = new THREE.OctahedronGeometry(0.19, 0);

    const maxJewelCrystals = 72;
    const jewelCrystals: JewelSnowCrystal[] = [];

    for (let i = 0; i < maxJewelCrystals; i++) {
      const g = new THREE.Group();

      // Faceted jewel prism core that catches the moonlight like a diamond/aquamarine gem
      const gemMat = new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        emissive: i % 3 === 0 ? 0x38bdf8 : i % 3 === 1 ? 0x34d399 : 0xc084fc,
        emissiveIntensity: 0.45,
        roughness: 0.05,
        metalness: 0.25,
        transmission: 0.85,
        transparent: true,
        opacity: 0.92,
      });
      const gemMesh = new THREE.Mesh(sharedGemCoreGeom, gemMat);
      g.add(gemMesh);

      // Intricate 6-point jewel snowflake filigree around the gem core
      const lineMat = new THREE.LineBasicMaterial({
        color: 0xf0f9ff,
        transparent: true,
        opacity: 0.88,
        blending: THREE.AdditiveBlending,
      });
      const starLines = new THREE.LineSegments(sharedJewelStarGeom, lineMat);
      g.add(starLines);

      const bx = (Math.random() - 0.5) * 40;
      const by = -1.2 + Math.random() * 17;
      const bz = -16 + Math.random() * 30;
      const sf = 0.52 + Math.random() * 0.88;
      g.position.set(bx, by, bz);
      g.scale.setScalar(sf);
      crystalGroup.add(g);

      jewelCrystals.push({
        group: g,
        gemMesh,
        starLines,
        baseX: bx,
        baseY: by,
        baseZ: bz,
        fallSpeed: 0.22 + Math.random() * 0.34,
        swayFreq: 0.45 + Math.random() * 0.65,
        swayPhase: Math.random() * Math.PI * 2,
        rotSpeedX: (Math.random() - 0.5) * 0.85,
        rotSpeedY: (Math.random() - 0.5) * 1.15,
        rotSpeedZ: (Math.random() - 0.5) * 0.75,
        baseScale: sf,
        meltProgress: 0,
        prismHueOffset: (i / maxJewelCrystals) * Math.PI * 2,
      });
    }

    // Sparkling Diamond-Dust Jewel Snow Particles (up to 720)
    const maxDiamondDust = 720;
    const dustPositions = new Float32Array(maxDiamondDust * 3);
    const dustColors = new Float32Array(maxDiamondDust * 3);
    const dustVelocities = new Float32Array(maxDiamondDust * 2);
    for (let i = 0; i < maxDiamondDust; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 52;
      dustPositions[i * 3 + 1] = -1.5 + Math.random() * 20;
      dustPositions[i * 3 + 2] = -22 + Math.random() * 40;
      dustVelocities[i * 2] = 0.22 + Math.random() * 0.4;
      dustVelocities[i * 2 + 1] = Math.random() * Math.PI * 2;

      // Jewel-toned diamond dust (diamond white, aquamarine, emerald, rose-lilac)
      const tint = i % 4;
      if (tint === 0) {
        dustColors[i * 3] = 1.0;
        dustColors[i * 3 + 1] = 1.0;
        dustColors[i * 3 + 2] = 1.0;
      } else if (tint === 1) {
        dustColors[i * 3] = 0.65;
        dustColors[i * 3 + 1] = 0.95;
        dustColors[i * 3 + 2] = 1.0;
      } else if (tint === 2) {
        dustColors[i * 3] = 0.65;
        dustColors[i * 3 + 1] = 1.0;
        dustColors[i * 3 + 2] = 0.85;
      } else {
        dustColors[i * 3] = 0.95;
        dustColors[i * 3 + 1] = 0.8;
        dustColors[i * 3 + 2] = 1.0;
      }
    }
    const dustGeom = new THREE.BufferGeometry();
    dustGeom.setAttribute('position', new THREE.BufferAttribute(dustPositions, 3));
    dustGeom.setAttribute('color', new THREE.BufferAttribute(dustColors, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.58,
      map: jewelGlowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const diamondDustPoints = new THREE.Points(dustGeom, dustMat);
    scene.add(diamondDustPoints);

    // 6. Interactive Tap Effect Pool: "Luminous Halo Ring + Melting Jewel Crystal Burst"
    // ("タップした時に光の輪っかと結晶が溶けると綺麗かも")
    const maxBursts = 8;
    const dropletsPerBurst = 28;
    const meltingBursts: MeltingBurst[] = [];

    for (let b = 0; b < maxBursts; b++) {
      const bGroup = new THREE.Group();
      bGroup.visible = false;
      scene.add(bGroup);

      const outerRingGeom = new THREE.RingGeometry(0.42, 0.54, 64);
      const outerRingMat = new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const outerRing = new THREE.Mesh(outerRingGeom, outerRingMat);
      bGroup.add(outerRing);

      const innerRingGeom = new THREE.RingGeometry(0.22, 0.3, 64);
      const innerRingMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const innerRing = new THREE.Mesh(innerRingGeom, innerRingMat);
      bGroup.add(innerRing);

      // Matching ripple ring on the frozen lake surface directly below the tap!
      const lakeRingGeom = new THREE.RingGeometry(0.35, 0.48, 64);
      const lakeRingMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const lakeRing = new THREE.Mesh(lakeRingGeom, lakeRingMat);
      lakeRing.rotation.x = -Math.PI / 2;
      scene.add(lakeRing);
      lakeRing.visible = false;

      // Blooming & melting jewel snow crystal at tap point
      const crystalMat = new THREE.LineBasicMaterial({
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      });
      const crystalMesh = new THREE.LineSegments(sharedJewelStarGeom, crystalMat);
      crystalMesh.scale.setScalar(2.4);
      bGroup.add(crystalMesh);

      const gemCoreMat = new THREE.MeshBasicMaterial({
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      });
      const gemCore = new THREE.Mesh(sharedGemCoreGeom, gemCoreMat);
      gemCore.scale.setScalar(2.2);
      bGroup.add(gemCore);

      // Melting light droplets that cascade & dissolve into the moonlight
      const dropPos = new Float32Array(dropletsPerBurst * 3);
      const dropVel = new Float32Array(dropletsPerBurst * 3);
      const dropGeom = new THREE.BufferGeometry();
      dropGeom.setAttribute('position', new THREE.BufferAttribute(dropPos, 3));
      const dropMat = new THREE.PointsMaterial({
        size: 0.55,
        map: jewelGlowTex,
        color: 0xe0f2fe,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const dropletPoints = new THREE.Points(dropGeom, dropMat);
      bGroup.add(dropletPoints);

      meltingBursts.push({
        group: bGroup,
        outerRing,
        innerRing,
        lakeRing,
        crystalMesh,
        gemCore,
        dropletPoints,
        dropletVelocities: dropVel,
        age: 10,
        maxAge: 2.1,
        active: false,
      });
    }

    let nextBurstIdx = 0;

    const spawnMeltingCrystalBurst = (worldPos: THREE.Vector3) => {
      const burst = meltingBursts[nextBurstIdx];
      nextBurstIdx = (nextBurstIdx + 1) % maxBursts;

      burst.group.position.copy(worldPos);
      burst.group.visible = true;
      burst.lakeRing.position.set(worldPos.x, -1.94, worldPos.z);
      burst.lakeRing.visible = true;
      burst.age = 0;
      burst.active = true;

      // Reset melting light droplets around the hexagonal crystal arms
      const posAttr = burst.dropletPoints.geometry.attributes
        .position as THREE.BufferAttribute;
      for (let i = 0; i < dropletsPerBurst; i++) {
        const ang = (i / dropletsPerBurst) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
        const startR = 0.25 + (i % 6) * 0.22;
        posAttr.setXYZ(i, Math.cos(ang) * startR, Math.sin(ang) * startR, 0);

        const speed = 0.7 + Math.random() * 1.4;
        burst.dropletVelocities[i * 3] = Math.cos(ang) * speed;
        burst.dropletVelocities[i * 3 + 1] = Math.sin(ang) * speed - 0.35; // gentle melting drop
        burst.dropletVelocities[i * 3 + 2] = (Math.random() - 0.5) * 0.7;
      }
      posAttr.needsUpdate = true;

      // Also cause nearby drifting jewel snow crystals to glow & gently melt in sympathy!
      for (let i = 0; i < jewelCrystals.length; i++) {
        const c = jewelCrystals[i];
        const dist = c.group.position.distanceTo(worldPos);
        if (dist < 6.5) {
          c.meltProgress = Math.max(c.meltProgress, 0.01);
        }
      }
    };

    // Camera & Pointer Interaction State
    let camYaw = 0;
    let camPitch = 0.12;
    let isDragging = false;
    let prevPtrX = 0;
    let prevPtrY = 0;
    let windGustImpulse = 0;
    let touchWaveX = 0;
    let touchRippleAge = 10;
    let lastStrokeBurstMs = 0;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(0, 0);
    const interactionPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 3.5);
    const intersectTarget = new THREE.Vector3();

    const handlePointerDown = (e: PointerEvent) => {
      isDragging = true;
      prevPtrX = e.clientX;
      prevPtrY = e.clientY;
      soundEngine.unlockAudio();

      const rect = renderer.domElement.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
      pointerNdc.set(nx * 2 - 1, -(ny * 2 - 1));

      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(interactionPlane, intersectTarget)) {
        touchWaveX = intersectTarget.x;
        touchRippleAge = 0;
        spawnMeltingCrystalBurst(intersectTarget);
      }
      windGustImpulse = Math.min(1.8, windGustImpulse + 0.85);
      soundEngine.playAuroraGlassHarp(nx, ny, stateRef.current.soundEnabled, 75);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height);

      if (!isDragging) return;
      const dx = e.clientX - prevPtrX;
      const dy = e.clientY - prevPtrY;
      prevPtrX = e.clientX;
      prevPtrY = e.clientY;

      camYaw -= dx * 0.004;
      camPitch = Math.max(-0.28, Math.min(0.68, camPitch + dy * 0.003));

      pointerNdc.set(nx * 2 - 1, -(ny * 2 - 1));
      raycaster.setFromCamera(pointerNdc, camera);
      if (raycaster.ray.intersectPlane(interactionPlane, intersectTarget)) {
        touchWaveX = intersectTarget.x;
        touchRippleAge = 0;

        const nowMs = performance.now();
        if (Math.hypot(dx, dy) > 8 && nowMs - lastStrokeBurstMs > 180) {
          lastStrokeBurstMs = nowMs;
          spawnMeltingCrystalBurst(intersectTarget);
        }
      }

      windGustImpulse = Math.min(2.2, windGustImpulse + Math.hypot(dx, dy) * 0.012);
      if (Math.hypot(dx, dy) > 4) {
        soundEngine.playAuroraGlassHarp(nx, ny, stateRef.current.soundEnabled, 105);
      }
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      camera.position.z = Math.max(8, Math.min(38, camera.position.z + e.deltaY * 0.015));
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'w' || e.key === 'ArrowUp') flightInputRef.current.forward = 1;
      if (e.key === 's' || e.key === 'ArrowDown') flightInputRef.current.forward = -1;
      if (e.key === 'a' || e.key === 'ArrowLeft') flightInputRef.current.strafe = -1;
      if (e.key === 'd' || e.key === 'ArrowRight') flightInputRef.current.strafe = 1;
      if (e.key === ' ') flightInputRef.current.vertical = 1;
      if (e.key === 'Shift') flightInputRef.current.vertical = -1;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'w' || e.key === 'ArrowUp' || e.key === 's' || e.key === 'ArrowDown') {
        flightInputRef.current.forward = 0;
      }
      if (e.key === 'a' || e.key === 'ArrowLeft' || e.key === 'd' || e.key === 'ArrowRight') {
        flightInputRef.current.strafe = 0;
      }
      if (e.key === ' ' || e.key === 'Shift') {
        flightInputRef.current.vertical = 0;
      }
    };

    const domElem = renderer.domElement;
    domElem.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    domElem.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const handleResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / Math.max(1, container.clientHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    const colPrimary = new THREE.Color();
    const colSecondary = new THREE.Color();
    const colAccent = new THREE.Color();

    let animId = 0;
    let clockTime = 0;
    let lastFrameMs = performance.now();
    let telemetryTick = 0;

    const animate = (nowMs: number) => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (nowMs - lastFrameMs) * 0.001);
      lastFrameMs = nowMs;

      const st = stateRef.current;
      if (st.isPlaying) {
        clockTime += dt;
      }

      const pal =
        COLOR_PALETTES.find((p) => p.id === st.paletteId) || COLOR_PALETTES[0];
      colPrimary.set(pal.primary);
      colSecondary.set(pal.secondary);
      colAccent.set(pal.accent);

      // Smoothly update background & fog
      (scene.background as THREE.Color).lerp(new THREE.Color(pal.canvasBg), 0.05);
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(new THREE.Color(pal.canvasBg), 0.05);
      }
      lakeBounceLight.color.copy(colPrimary);

      // Real-time Wave-Like Heartbeat Pulse from the Glass Harp Sound Engine
      const harpPulse = soundEngine.getAuroraMelodyPulse();
      const naturalHeartbeat =
        Math.pow(Math.sin((clockTime * Math.PI) / Math.E), 2) * 0.32;
      const totalHeartbeat = Math.min(
        1.3,
        naturalHeartbeat + harpPulse.intensity * 0.95
      );

      windGustImpulse *= 0.94;
      touchRippleAge += dt * 1.4;
      const windStrength =
        0.35 + (st.auroraWindBreeze ?? 0.28) * 0.95 + windGustImpulse * 0.45;
      const waveAmpSetting = st.auroraWavePulse ?? 0.82;
      const activeRibbons = st.auroraRibbons ?? 4;

      // 1. Update Silky GPU Aurora Shader Curtains & Lake Reflections
      for (let r = 0; r < maxRibbons; r++) {
        const rib = auroraRibbons[r];
        const visible = r < activeRibbons;
        rib.mesh.visible = visible;
        rib.mirrorMesh.visible = visible;
        if (!visible) continue;

        for (const mat of [rib.material, rib.mirrorMaterial]) {
          mat.uniforms.uTime.value = clockTime;
          mat.uniforms.uWind.value = windStrength;
          mat.uniforms.uWaveAmp.value = waveAmpSetting;
          mat.uniforms.uHeartbeat.value = totalHeartbeat;
          mat.uniforms.uPitchNorm.value = harpPulse.pitchNorm;
          mat.uniforms.uTouchX.value = touchWaveX;
          mat.uniforms.uTouchAge.value = touchRippleAge;
          (mat.uniforms.uColorPrimary.value as THREE.Color).copy(colPrimary);
          (mat.uniforms.uColorSecondary.value as THREE.Color).copy(colSecondary);
          (mat.uniforms.uColorAccent.value as THREE.Color).copy(colAccent);
        }
      }

      // 2. Update Overhead Moon Halo & Center Lake Rippling Moon Reflection
      const lunarGlow = st.auroraLunarHalo ?? 0.88;
      moonMesh.scale.setScalar(0.88 + lunarGlow * 0.32 + totalHeartbeat * 0.06);
      overheadMoonLight.intensity = 2.6 + lunarGlow * 2.5 + totalHeartbeat * 0.9;
      moonBeamMat.opacity = (0.03 + lunarGlow * 0.055) * (0.85 + totalHeartbeat * 0.35);

      for (let i = 0; i < haloRings.length; i++) {
        const ring = haloRings[i];
        const ringMat = ring.material as THREE.MeshBasicMaterial;
        ringMat.opacity =
          (0.15 + lunarGlow * 0.28 + totalHeartbeat * 0.14) / (i + 1);
        const pulseScale =
          1.0 +
          Math.sin(clockTime * (1.2 + i * 0.4) + i) * 0.04 +
          totalHeartbeat * 0.08;
        ring.scale.setScalar(pulseScale);
        ring.lookAt(camera.position);
      }

      centerMoonReflShader.uniforms.uTime.value = clockTime;
      centerMoonReflShader.uniforms.uLunarHalo.value = lunarGlow;
      centerMoonReflShader.uniforms.uHeartbeat.value = totalHeartbeat;
      (centerMoonReflShader.uniforms.uColorPrimary.value as THREE.Color).copy(colPrimary);
      (centerMoonReflShader.uniforms.uColorSecondary.value as THREE.Color).copy(colSecondary);

      // 3. Update Sparkling Jewel Snow Crystals (catching moonlight & singing with the melody!)
      const targetCrystals = st.auroraCrystalCount ?? 360;
      const activeJewelCount = Math.min(
        maxJewelCrystals,
        Math.round((targetCrystals / 720) * maxJewelCrystals)
      );

      for (let i = 0; i < maxJewelCrystals; i++) {
        const c = jewelCrystals[i];
        c.group.visible = i < activeJewelCount;
        if (!c.group.visible) continue;

        c.baseY -= c.fallSpeed * dt * (0.7 + (st.antiGravityLift ?? 0.4) * 0.5);
        c.baseX +=
          Math.sin(clockTime * c.swayFreq + c.swayPhase) *
          dt *
          (0.65 + windStrength * 1.35);

        if (c.baseY < -1.8) {
          c.baseY = 17.0;
          c.baseX = (Math.random() - 0.5) * 40;
          c.meltProgress = 0;
        }
        if (c.baseX > 22) c.baseX = -22;
        if (c.baseX < -22) c.baseX = 22;

        c.group.position.set(c.baseX, c.baseY, c.baseZ);
        c.group.rotation.x += c.rotSpeedX * dt;
        c.group.rotation.y += c.rotSpeedY * dt;
        c.group.rotation.z += c.rotSpeedZ * dt;

        // Moonlight glint & prism jewel color shift as crystal rotates
        const glint = Math.pow(
          0.5 + 0.5 * Math.sin(clockTime * 3.2 + c.prismHueOffset),
          3
        );
        const gemMat = c.gemMesh.material as THREE.MeshPhysicalMaterial;
        const lineMat = c.starLines.material as THREE.LineBasicMaterial;

        // Sympathetic melting animation when tapped nearby!
        if (c.meltProgress > 0) {
          c.meltProgress += dt * 0.85;
          if (c.meltProgress >= 1.0) {
            // Reborn in the upper moonlight sky after melting into light
            c.meltProgress = 0;
            c.baseY = 15.5 + Math.random() * 2.5;
          } else {
            const meltGlow = Math.sin(c.meltProgress * Math.PI);
            const dissolveFade = 1.0 - c.meltProgress * 0.85;
            c.group.scale.setScalar(
              c.baseScale * (1.0 + meltGlow * 0.95) * dissolveFade
            );
            gemMat.emissiveIntensity = 0.7 + meltGlow * 2.2;
            lineMat.opacity = 0.95 * dissolveFade;
            continue;
          }
        }

        const melodySparkle =
          c.baseScale *
          (1.0 +
            totalHeartbeat * 0.25 * Math.sin(i + clockTime * 2.718) +
            glint * 0.18);
        c.group.scale.setScalar(melodySparkle);
        gemMat.emissiveIntensity = 0.38 + glint * 0.75 + totalHeartbeat * 0.55;
        lineMat.opacity = 0.68 + glint * 0.32;
      }

      // 4. Update Sparkling Diamond-Dust Jewel Particles
      const dustPosAttr = dustGeom.attributes.position as THREE.BufferAttribute;
      dustGeom.setDrawRange(0, Math.min(maxDiamondDust, targetCrystals));
      dustMat.size = 0.52 + totalHeartbeat * 0.18;
      for (let i = 0; i < Math.min(maxDiamondDust, targetCrystals); i++) {
        let px = dustPosAttr.getX(i);
        let py = dustPosAttr.getY(i);
        const pz = dustPosAttr.getZ(i);
        const speed = dustVelocities[i * 2];
        const phase = dustVelocities[i * 2 + 1];

        py -= speed * dt;
        px += Math.sin(clockTime * 0.8 + phase) * dt * (0.4 + windStrength * 1.15);

        if (py < -1.85) {
          py = 18.0;
          px = (Math.random() - 0.5) * 50;
        }
        if (px > 26) px = -26;
        if (px < -26) px = 26;
        dustPosAttr.setXYZ(i, px, py, pz);
      }
      dustPosAttr.needsUpdate = true;

      // 5. Update Tap Effect: Luminous Halo Rings + Melting Crystal Bursts
      for (let b = 0; b < maxBursts; b++) {
        const burst = meltingBursts[b];
        if (!burst.active) continue;

        burst.age += dt;
        const p = burst.age / burst.maxAge;
        if (p >= 1.0) {
          burst.active = false;
          burst.group.visible = false;
          burst.lakeRing.visible = false;
          continue;
        }

        const eDecay = Math.exp(-p * Math.E);
        burst.group.lookAt(camera.position);

        // Expanding outer & inner luminous halo rings
        burst.outerRing.scale.setScalar(1.0 + p * 8.5);
        const outerMat = burst.outerRing.material as THREE.MeshBasicMaterial;
        outerMat.opacity = eDecay * 0.82;
        outerMat.color.copy(colSecondary).lerp(new THREE.Color(0xffffff), 0.55);

        burst.innerRing.scale.setScalar(1.0 + p * 5.2);
        const innerMat = burst.innerRing.material as THREE.MeshBasicMaterial;
        innerMat.opacity = eDecay * 0.75;
        innerMat.color.copy(colPrimary);

        // Lake reflection ripple ring expanding across the frozen lake
        burst.lakeRing.scale.setScalar(1.0 + p * 7.5);
        const lakeMatRing = burst.lakeRing.material as THREE.MeshBasicMaterial;
        lakeMatRing.opacity = eDecay * 0.58;
        lakeMatRing.color.copy(colPrimary);

        // Blooming & melting hexagonal jewel crystal (swells open then melts into droplets)
        const crystalScale =
          p < 0.25
            ? 1.2 + (p / 0.25) * 2.2
            : 3.4 * Math.max(0.05, 1.0 - (p - 0.25) * 1.15);
        burst.crystalMesh.scale.setScalar(crystalScale);
        burst.crystalMesh.rotation.z += dt * 0.9;
        const cMat = burst.crystalMesh.material as THREE.LineBasicMaterial;
        cMat.opacity = Math.max(0, (1.0 - p * 1.2) * 0.95);

        burst.gemCore.scale.setScalar(crystalScale * 0.75);
        burst.gemCore.rotation.y += dt * 2.2;
        const gMat = burst.gemCore.material as THREE.MeshBasicMaterial;
        gMat.opacity = Math.max(0, (1.0 - p * 1.3) * 0.9);

        // Cascading melted light droplets
        const dropAttr = burst.dropletPoints.geometry.attributes
          .position as THREE.BufferAttribute;
        for (let i = 0; i < dropletsPerBurst; i++) {
          const vx = burst.dropletVelocities[i * 3];
          const vy = burst.dropletVelocities[i * 3 + 1];
          const vz = burst.dropletVelocities[i * 3 + 2];

          const dx = dropAttr.getX(i) + vx * dt;
          const dy = dropAttr.getY(i) + (vy - p * 0.85) * dt; // gently drips down as it melts
          const dz = dropAttr.getZ(i) + vz * dt;
          dropAttr.setXYZ(i, dx, dy, dz);
        }
        dropAttr.needsUpdate = true;
        const dropMat = burst.dropletPoints.material as THREE.PointsMaterial;
        dropMat.opacity = eDecay * 0.95;
      }

      // 6. Camera Navigation (Cruise vs Free Flight)
      // In Cruise mode, frame the center of the lake where the Moon Reflection & Aurora sway together!
      if (st.cameraMode === 'cruise') {
        const cruiseAng = clockTime * 0.075 + camYaw;
        const targetX = Math.sin(cruiseAng) * 7.8;
        const targetZ = 18.8 + Math.cos(cruiseAng * 0.7) * 3.6;
        const targetY = 3.2 + Math.sin(clockTime * 0.22) * 0.95 + camPitch * 4.5;
        camera.position.x += (targetX - camera.position.x) * 0.04;
        camera.position.y += (targetY - camera.position.y) * 0.04;
        camera.position.z += (targetZ - camera.position.z) * 0.04;
        camera.lookAt(0, 2.4 + camPitch * 3.0, -3.5);
      } else {
        const moveSpeed = 11.0 * dt;
        const forwardVec = new THREE.Vector3(
          -Math.sin(camYaw),
          0,
          -Math.cos(camYaw)
        ).normalize();
        const rightVec = new THREE.Vector3(
          Math.cos(camYaw),
          0,
          -Math.sin(camYaw)
        ).normalize();

        camera.position.addScaledVector(
          forwardVec,
          flightInputRef.current.forward * moveSpeed
        );
        camera.position.addScaledVector(
          rightVec,
          flightInputRef.current.strafe * moveSpeed
        );
        camera.position.y = Math.max(
          -1.2,
          Math.min(22, camera.position.y + flightInputRef.current.vertical * moveSpeed)
        );

        const lookTarget = new THREE.Vector3(
          camera.position.x - Math.sin(camYaw) * 12,
          camera.position.y + camPitch * 8 + 1.5,
          camera.position.z - Math.cos(camYaw) * 12
        );
        camera.lookAt(lookTarget);
      }

      // Update live mathematical HUD telemetry every ~18 frames
      telemetryTick++;
      if (telemetryTick % 18 === 0) {
        setWaveTelemetry({
          freq: `e-Pulse ${(1 + totalHeartbeat * 1.718).toFixed(3)}`,
          wind: `Wind ${Math.round((st.auroraWindBreeze ?? 0.28) * 100)}%`,
          moon: `Moon ${Math.round(lunarGlow * 100)}%`,
        });
      }

      renderer.render(scene, camera);
    };

    animId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animId);
      domElem.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      domElem.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      jewelGlowTex.dispose();
      renderer.dispose();
    };
  }, [resetSignal, canvasRefOut]);

  const activePalette =
    COLOR_PALETTES.find((p) => p.id === state.paletteId) || COLOR_PALETTES[0];

  const fontClass =
    state.clockFont === 'serif'
      ? 'font-serif tracking-wider'
      : state.clockFont === 'mono'
      ? 'font-mono tracking-tight'
      : 'font-display tracking-tight';

  const positionClass =
    state.clockPosition === 'top'
      ? 'items-start pt-20 justify-center'
      : state.clockPosition === 'corner'
      ? 'items-end justify-end pb-24 pr-8'
      : 'items-center justify-center';

  const timerMinutes = String(Math.floor(state.timerRemainingSec / 60)).padStart(2, '0');
  const timerSeconds = String(state.timerRemainingSec % 60).padStart(2, '0');

  const ringRadius = 138;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = ringCircumference * (1 - timeDisplay.secondsRatio);
  const dotAngle = timeDisplay.secondsRatio * Math.PI * 2 - Math.PI / 2;
  const dotX = 160 + Math.cos(dotAngle) * ringRadius;
  const dotY = 160 + Math.sin(dotAngle) * ringRadius;

  return (
    <div
      className="relative w-full h-full select-none overflow-hidden"
      onDoubleClick={onToggleUiHidden}
    >
      {/* 3D WebGL Aurora Sanctuary Stage */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* 2.718 Clock Dial Overlay */}
      {state.showClockOverlay && (
        <div
          className={`pointer-events-none fixed inset-0 z-10 flex ${positionClass} p-6`}
        >
          <div
            className="relative flex flex-col items-center justify-center rounded-full transition-all duration-300"
            style={{
              width: state.showAnalogRing ? '320px' : 'auto',
              height: state.showAnalogRing ? '320px' : 'auto',
              padding: state.showAnalogRing ? '0' : '1.75rem 2.5rem',
              borderRadius: state.showAnalogRing ? '9999px' : '1.75rem',
              backgroundColor:
                state.glassFrost > 0.01
                  ? `rgba(4, 14, 26, ${state.glassFrost * 0.72})`
                  : 'transparent',
              backdropFilter:
                state.glassFrost > 0.01
                  ? `blur(${Math.round(state.glassFrost * 22)}px)`
                  : 'none',
              border:
                state.glassFrost > 0.02
                  ? `1px solid rgba(52, 211, 153, ${state.glassFrost * 0.35})`
                  : 'none',
              boxShadow:
                state.glassFrost > 0.02
                  ? `0 20px 60px rgba(0, 0, 0, ${state.glassFrost * 0.6})`
                  : 'none',
            }}
          >
            {/* 60-Second Orbital Ring + 2.718 Breathing Halo */}
            {state.showAnalogRing && (
              <svg
                className="absolute inset-0 w-full h-full -rotate-0"
                viewBox="0 0 320 320"
              >
                <circle
                  cx="160"
                  cy="160"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255, 255, 255, 0.1)"
                  strokeWidth="1.25"
                />
                <circle
                  cx="160"
                  cy="160"
                  r={ringRadius}
                  fill="none"
                  stroke={activePalette.primary}
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  strokeDashoffset={strokeDashoffset}
                  transform="rotate(-90 160 160)"
                  style={{ opacity: 0.78 }}
                />
                <circle
                  cx={dotX}
                  cy={dotY}
                  r="4.2"
                  fill={activePalette.accent}
                />
              </svg>
            )}

            {/* Date & Day Header */}
            <div className="text-[11px] font-mono tracking-[0.26em] text-emerald-200/80 uppercase mb-1">
              {timeDisplay.dateText} · {timeDisplay.dayText}
            </div>

            {/* Main Time Display */}
            <div className={`flex items-baseline text-white ${fontClass}`}>
              <span
                className="text-6xl sm:text-7xl font-light tracking-tight"
                style={{
                  textShadow: `0 0 32px ${activePalette.primary}55`,
                }}
              >
                {timeDisplay.hours}:{timeDisplay.minutes}
              </span>
              <span className="text-xl sm:text-2xl font-light text-emerald-200/75 ml-1.5 tabular-nums">
                :{timeDisplay.seconds}
              </span>
            </div>

            {/* Mathematical Formula & Aurora Telemetry Subtitle */}
            <div className="mt-2 flex flex-col items-center gap-0.5">
              {state.timerActive ? (
                <div className="px-2.5 py-0.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 text-xs font-mono text-emerald-200">
                  2.718 TIMER · {timerMinutes}:{timerSeconds}
                </div>
              ) : (
                <div className="text-[11px] font-mono tracking-wider text-slate-300/80">
                  e ≈ 2.718 · Curtains={state.auroraRibbons ?? 4} · JewelSnow=
                  {state.auroraCrystalCount ?? 360}
                </div>
              )}
              <div className="text-[10px] font-mono text-emerald-300/75 tracking-wider">
                {waveTelemetry.freq} · {waveTelemetry.wind} · {waveTelemetry.moon}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Floating Camera & Interactive Guide Pill (Top-Left when UI visible) */}
      {!uiHidden && (
        <div className="fixed top-14 left-4 z-20 flex flex-wrap items-center gap-1.5 pointer-events-auto">
          <button
            type="button"
            onClick={() =>
              onChangeState((p) => ({
                ...p,
                cameraMode: p.cameraMode === 'cruise' ? 'free' : 'cruise',
              }))
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/75 border border-emerald-400/35 text-xs font-medium text-emerald-200 hover:bg-slate-900 backdrop-blur-md shadow-lg cursor-pointer"
          >
            {state.cameraMode === 'cruise' ? (
              <>
                <Compass className="w-3.5 h-3.5 text-emerald-300" />
                <span>月光湖面クルーズ中（タップで自由飛行へ）</span>
              </>
            ) : (
              <>
                <Navigation className="w-3.5 h-3.5 text-cyan-300" />
                <span>自由飛行モード（ドラッグで視点・WASD移動）</span>
              </>
            )}
          </button>

          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950/65 border border-white/10 text-[11px] text-slate-300 backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
            <span>タップすると光の輪っかと宝石の雪結晶がふわっと溶けてガラスのメロディが響きます</span>
          </div>
        </div>
      )}

      {/* On-Screen Touch Flight Pad when in 'free' camera mode */}
      {!uiHidden && state.cameraMode === 'free' && (
        <div className="fixed bottom-20 left-5 z-20 flex items-center gap-2 p-2 rounded-2xl bg-slate-950/75 border border-emerald-400/30 backdrop-blur-md shadow-xl pointer-events-auto">
          <div className="grid grid-cols-3 gap-1">
            <div />
            <button
              type="button"
              onPointerDown={() => {
                flightInputRef.current.forward = 1;
              }}
              onPointerUp={() => {
                flightInputRef.current.forward = 0;
              }}
              onPointerLeave={() => {
                flightInputRef.current.forward = 0;
              }}
              className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-slate-800 text-emerald-200 flex items-center justify-center text-xs font-bold border border-slate-700 cursor-pointer"
            >
              ▲
            </button>
            <div />
            <button
              type="button"
              onPointerDown={() => {
                flightInputRef.current.strafe = -1;
              }}
              onPointerUp={() => {
                flightInputRef.current.strafe = 0;
              }}
              onPointerLeave={() => {
                flightInputRef.current.strafe = 0;
              }}
              className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-slate-800 text-emerald-200 flex items-center justify-center text-xs font-bold border border-slate-700 cursor-pointer"
            >
              ◀
            </button>
            <button
              type="button"
              onPointerDown={() => {
                flightInputRef.current.forward = -1;
              }}
              onPointerUp={() => {
                flightInputRef.current.forward = 0;
              }}
              onPointerLeave={() => {
                flightInputRef.current.forward = 0;
              }}
              className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-slate-800 text-emerald-200 flex items-center justify-center text-xs font-bold border border-slate-700 cursor-pointer"
            >
              ▼
            </button>
            <button
              type="button"
              onPointerDown={() => {
                flightInputRef.current.strafe = 1;
              }}
              onPointerUp={() => {
                flightInputRef.current.strafe = 0;
              }}
              onPointerLeave={() => {
                flightInputRef.current.strafe = 0;
              }}
              className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-slate-800 text-emerald-200 flex items-center justify-center text-xs font-bold border border-slate-700 cursor-pointer"
            >
              ▶
            </button>
          </div>
          <div className="flex flex-col gap-1 border-l border-slate-800 pl-2">
            <button
              type="button"
              onPointerDown={() => {
                flightInputRef.current.vertical = 1;
              }}
              onPointerUp={() => {
                flightInputRef.current.vertical = 0;
              }}
              onPointerLeave={() => {
                flightInputRef.current.vertical = 0;
              }}
              className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-[11px] text-cyan-200 border border-slate-700 cursor-pointer"
            >
              上昇
            </button>
            <button
              type="button"
              onPointerDown={() => {
                flightInputRef.current.vertical = -1;
              }}
              onPointerUp={() => {
                flightInputRef.current.vertical = 0;
              }}
              onPointerLeave={() => {
                flightInputRef.current.vertical = 0;
              }}
              className="px-2 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-[11px] text-cyan-200 border border-slate-700 cursor-pointer"
            >
              下降
            </button>
          </div>
        </div>
      )}

      {/* Subtle Restore UI button when in pure ambient mode */}
      {uiHidden && (
        <button
          type="button"
          onClick={onToggleUiHidden}
          className="fixed bottom-4 right-4 z-30 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/40 hover:bg-slate-900/80 border border-white/10 text-[11px] text-slate-300/70 hover:text-white backdrop-blur-md transition-all cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5" />
          <span>メニュー表示</span>
        </button>
      )}
    </div>
  );
};

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Compass, Sparkles } from 'lucide-react';
import { COLOR_PALETTES, NapierClockState } from '../types/studio';
import { soundEngine } from '../utils/audio';

interface BlackHoleSingularityCanvasProps {
  state: NapierClockState;
  resetSignal?: number;
  uiHidden?: boolean;
  onToggleUiHidden?: () => void;
  onChangeState?: React.Dispatch<React.SetStateAction<NapierClockState>>;
  canvasRefOut: React.RefObject<HTMLCanvasElement | null>;
}

interface GravitationalWaveBurst {
  group: THREE.Group;
  innerRing: THREE.Mesh;
  outerRing: THREE.Mesh;
  innerMat: THREE.MeshBasicMaterial;
  outerMat: THREE.MeshBasicMaterial;
  quanta: THREE.Mesh[];
  quantaVels: THREE.Vector3[];
  quantaMat: THREE.MeshBasicMaterial;
  age: number;
  maxAge: number;
  maxRadius: number;
}

const E_CONST = Math.E;
const R_SCHWARZSCHILD = 5.436; // 2 * 2.718 (Schwarzschild Event Horizon radius R_s = 2GM/c^2)
const R_PHOTON_SPHERE = R_SCHWARZSCHILD * 1.5; // R_ph = 1.5 R_s
const R_ISCO = R_SCHWARZSCHILD * 2.15; // Visual Innermost Stable Circular Orbit

export const BlackHoleSingularityCanvas: React.FC<BlackHoleSingularityCanvasProps> = ({
  state,
  canvasRefOut,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<NapierClockState>(state);
  const [cameraMode, setCameraMode] = useState<'cruise' | 'free'>(state.cameraMode);
  const cameraModeRef = useRef<'cruise' | 'free'>(state.cameraMode);

  const yawRef = useRef<number>(0);
  const pitchRef = useRef<number>(-0.18);
  const camPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 9.5, 48));
  const keysRef = useRef<{ [key: string]: boolean }>({});
  const virtualMoveRef = useRef<{ forward: number; right: number; up: number }>({
    forward: 0,
    right: 0,
    up: 0,
  });
  const triggerOrigin718Ref = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = state;
    setCameraMode(state.cameraMode);
    cameraModeRef.current = state.cameraMode;
    soundEngine.setReverbDepth(state.reverbDepth);
    soundEngine.setBlackholeSingularityMelody(state.blackholeSingularityMelody);
    soundEngine.setBlackholeGravWave(state.blackholeGravWave);
    soundEngine.setBlackholeSound(state.soundEnabled && state.blackholeSound);
    soundEngine.setRaindropSound(false);
    soundEngine.setAuroraSound(false);
    soundEngine.setGalaxySound(false);
    soundEngine.setAbyssalSound(false);
    soundEngine.setBonfireSound(false);
    soundEngine.setDeepDrone(state.soundEnabled && state.harmonicDrone);
  }, [state]);

  useEffect(() => {
    cameraModeRef.current = cameraMode;
  }, [cameraMode]);

  useEffect(() => {
    return () => {
      soundEngine.setBlackholeSound(false);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const hudCanvas = canvasRefOut.current;
    if (!container || !hudCanvas) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const initialPal =
      COLOR_PALETTES.find((p) => p.id === stateRef.current.paletteId) || COLOR_PALETTES[0];

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(initialPal.canvasBg, 0.0038);

    const camera = new THREE.PerspectiveCamera(52, width / height, 0.1, 500);
    camera.position.copy(camPosRef.current);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(initialPal.canvasBg, 1);

    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.zIndex = '1';
    container.insertBefore(renderer.domElement, hudCanvas);

    // Soft radial glow sprite texture
    const createGlowTexture = () => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d')!;
      const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.28, 'rgba(254, 243, 199, 0.9)');
      grad.addColorStop(0.65, 'rgba(245, 158, 11, 0.25)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    };
    const glowTex = createGlowTexture();

    // Central Black Hole Group
    const blackHoleGroup = new THREE.Group();
    blackHoleGroup.position.set(0, 1.5, -4);
    scene.add(blackHoleGroup);

    // 1. Pitch-Black Event Horizon Sphere (Schwarzschild Radius R_s = 2GM/c^2)
    const horizonGeo = new THREE.SphereGeometry(R_SCHWARZSCHILD, 64, 64);
    const horizonMat = new THREE.MeshBasicMaterial({ color: 0x000000 });
    const horizonMesh = new THREE.Mesh(horizonGeo, horizonMat);
    blackHoleGroup.add(horizonMesh);

    // 2. Relativistic Gravitational Lensing & Photon Sphere Billboard Shader (Gargantua Einstein Ring + Doppler Beaming)
    const lensingUniforms = {
      uTime: { value: 0 },
      uLensing: { value: stateRef.current.blackholeLensing },
      uDoppler: { value: stateRef.current.blackholeDopplerBeam },
      uMelodyPulse: { value: 0 },
      uPrimaryColor: { value: new THREE.Color(initialPal.primary) },
      uSecondaryColor: { value: new THREE.Color(initialPal.secondary) },
      uAccentColor: { value: new THREE.Color(initialPal.accent) },
    };

    const lensingGeo = new THREE.PlaneGeometry(44, 44);
    const lensingMat = new THREE.ShaderMaterial({
      uniforms: lensingUniforms,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv * 2.0 - 1.0;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uLensing;
        uniform float uDoppler;
        uniform float uMelodyPulse;
        uniform vec3 uPrimaryColor;
        uniform vec3 uSecondaryColor;
        uniform vec3 uAccentColor;
        varying vec2 vUv;

        void main() {
          float r = length(vUv);
          float angle = atan(vUv.y, vUv.x);

          // Normalized Schwarzschild shadow radius in plane coordinates (~0.245)
          float rs = 0.245;
          float rph = rs * 1.16; // Razor-sharp Photon Sphere ring (R_ph = 1.5 R_s projected)

          // Black hole shadow interior is completely dark
          if (r < rs * 0.96) {
            discard;
          }

          // 1. Razor-sharp Photon Sphere Ring (trapped light orbiting at R_ph = 1.5 R_s)
          float photonRing = exp(-pow((r - rph) * 28.0, 2.0)) * (1.35 + uMelodyPulse * 0.85);

          // 2. Gravitationally Lensed Upper & Lower Accretion Disk Arches (Einstein Ring bending of back disk)
          // In General Relativity, light from behind the black hole bends over the top and bottom poles
          float archR = rph + 0.055 * (1.0 + 0.45 * abs(vUv.y));
          float polarWeight = smoothstep(0.08, 0.65, abs(vUv.y) / max(0.001, r));
          float einsteinArch = exp(-pow((r - archR) * (13.0 - uLensing * 4.5), 2.0)) * polarWeight * uLensing * 1.15;

          // Secondary inner lensed image (n=2 relativistic photon sub-ring)
          float subRing = exp(-pow((r - (rs * 1.04)) * 48.0, 2.0)) * uLensing * 0.9;

          // Swirl texture along the lensed arches
          float swirl = 0.72 + 0.28 * sin(angle * 5.0 - uTime * 3.4 + r * 18.0);

          // 3. Relativistic Doppler Beaming (D^(3+alpha)): approaching side (left, vUv.x < 0) is blueshifted & brighter
          float dopplerShift = clamp(-vUv.x / max(0.15, r), -1.0, 1.0);
          float dopplerBoost = 1.0 + dopplerShift * (0.55 * uDoppler);

          // Combine primary (amber/redshift), secondary (cyan/blueshift), and white-gold accent
          vec3 baseTone = mix(uPrimaryColor, uSecondaryColor, clamp(dopplerShift * 0.5 + 0.5, 0.0, 1.0) * uDoppler);
          vec3 col = baseTone * (einsteinArch * swirl + photonRing * 0.8) * dopplerBoost;
          col += uAccentColor * (photonRing * 1.1 + subRing * 1.25);

          // Soft outer gravitational corona
          float outerCorona = exp(-max(0.0, r - rph) * 4.2) * (0.24 + uMelodyPulse * 0.22) * uLensing;
          col += mix(uPrimaryColor, uSecondaryColor, 0.35) * outerCorona;

          float alpha = clamp((photonRing + einsteinArch + subRing + outerCorona) * 0.95, 0.0, 1.0);
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });
    const lensingQuad = new THREE.Mesh(lensingGeo, lensingMat);
    blackHoleGroup.add(lensingQuad);

    // 3. 3D Equatorial Relativistic Accretion Disk Shader (R_ISCO = 3 R_s to outer spiral disk)
    const diskUniforms = {
      uTime: { value: 0 },
      uDoppler: { value: stateRef.current.blackholeDopplerBeam },
      uSpiralB: { value: stateRef.current.spiralExponent },
      uMelodyPulse: { value: 0 },
      uTapWaveTime: { value: -10.0 },
      uPrimaryColor: { value: new THREE.Color(initialPal.primary) },
      uSecondaryColor: { value: new THREE.Color(initialPal.secondary) },
      uAccentColor: { value: new THREE.Color(initialPal.accent) },
    };

    const diskGeo = new THREE.RingGeometry(R_PHOTON_SPHERE * 0.95, 34, 128, 32);
    const diskMat = new THREE.ShaderMaterial({
      uniforms: diskUniforms,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: `
        varying vec3 vLocalPos;
        void main() {
          vLocalPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uDoppler;
        uniform float uSpiralB;
        uniform float uMelodyPulse;
        uniform float uTapWaveTime;
        uniform vec3 uPrimaryColor;
        uniform vec3 uSecondaryColor;
        uniform vec3 uAccentColor;
        varying vec3 vLocalPos;

        void main() {
          float r = length(vLocalPos.xy);
          float theta = atan(vLocalPos.y, vLocalPos.x);

          // Keplerian relativistic angular velocity Omega(r) ~ r^(-1.5)
          float omega = 18.0 / pow(max(r, 6.0), 1.35);
          float logR = log(max(r, 1.0)) / max(0.08, uSpiralB);

          // Logarithmic spiral plasma filaments r = a * e^(b * theta)
          float spiral1 = sin(theta * 2.0 - logR * 1.35 + uTime * omega);
          float spiral2 = cos(theta * 5.0 - logR * 2.1 + uTime * omega * 1.4);
          float bands = sin(r * 1.6 - uTime * 3.8) * 0.5 + 0.5;

          float plasma = pow(max(0.0, spiral1 * 0.55 + spiral2 * 0.45), 1.4) * 0.65 + bands * 0.45;

          // Inner ISCO intense glow & outer exponential falloff e^(-r / 12)
          float innerEdge = smoothstep(6.2, 8.8, r);
          float outerFade = exp(-(r - 8.0) / (2.71828 * 3.8)) * smoothstep(34.0, 22.0, r);

          // Gravitational wave ringdown from user tap or melody pulse
          float waveAge = max(0.0, uTime - uTapWaveTime);
          float waveRadius = 7.5 + waveAge * 16.0;
          float gravWave = exp(-pow(r - waveRadius, 2.0) * 0.45) * exp(-waveAge / 2.71828) * 1.6;

          // Relativistic Doppler Beaming (left side approaching observer is brighter & blueshifted)
          float dopplerFactor = clamp(-vLocalPos.x / max(6.0, r), -1.0, 1.0);
          float boost = 1.0 + dopplerFactor * 0.62 * uDoppler;

          vec3 diskColor = mix(
            uPrimaryColor,
            uSecondaryColor,
            clamp((dopplerFactor * 0.5 + 0.5) * uDoppler + (12.0 / max(r, 7.0)) * 0.25, 0.0, 1.0)
          );

          float intensity = (plasma + gravWave + uMelodyPulse * 0.45) * innerEdge * outerFade * boost;
          vec3 finalCol = diskColor * intensity * 1.25 + uAccentColor * pow(max(0.0, intensity), 2.2) * 0.7;

          gl_FragColor = vec4(finalCol, clamp(intensity * 0.92, 0.0, 0.95));
        }
      `,
    });

    const accretionDiskMesh = new THREE.Mesh(diskGeo, diskMat);
    accretionDiskMesh.rotation.x = -Math.PI / 2 + 0.16; // Slightly tilted equatorial plane
    blackHoleGroup.add(accretionDiskMesh);

    // 4. 3D Relativistic Accretion Plasma & Stardust Particles (Keplerian orbit v ~ 1/sqrt(r))
    const MAX_PARTICLES = 4800;
    const partPositions = new Float32Array(MAX_PARTICLES * 3);
    const partColors = new Float32Array(MAX_PARTICLES * 3);
    const partRadii = new Float32Array(MAX_PARTICLES);
    const partAngles = new Float32Array(MAX_PARTICLES);
    const partHeights = new Float32Array(MAX_PARTICLES);

    for (let i = 0; i < MAX_PARTICLES; i++) {
      // Distribute radii with higher density near R_ISCO
      const u = Math.random();
      const r = R_ISCO * 0.88 + Math.pow(u, 1.55) * 27.0;
      const theta = Math.random() * Math.PI * 2;
      const ySpread = (Math.random() - 0.5) * (0.35 + (r - R_ISCO) * 0.055);

      partRadii[i] = r;
      partAngles[i] = theta;
      partHeights[i] = ySpread;

      partPositions[i * 3] = Math.cos(theta) * r;
      partPositions[i * 3 + 1] = ySpread;
      partPositions[i * 3 + 2] = Math.sin(theta) * r;
    }

    const partGeo = new THREE.BufferGeometry();
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPositions, 3));
    partGeo.setAttribute('color', new THREE.BufferAttribute(partColors, 3));

    const partMat = new THREE.PointsMaterial({
      size: 0.95,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const accretionParticles = new THREE.Points(partGeo, partMat);
    accretionParticles.rotation.x = 0.16;
    blackHoleGroup.add(accretionParticles);

    // 5. Bipolar Relativistic Polar Jets & Quantum Hawking Radiation Pairs (T_H = \hbar c^3 / 8\pi G M k_B)
    const JET_PARTICLES = 420;
    const jetPositions = new Float32Array(JET_PARTICLES * 3);
    const jetColors = new Float32Array(JET_PARTICLES * 3);
    const jetData: { y: number; sign: number; angle: number; speed: number; baseR: number }[] = [];

    for (let i = 0; i < JET_PARTICLES; i++) {
      const sign = i % 2 === 0 ? 1 : -1;
      const y = (R_SCHWARZSCHILD * 0.95 + Math.random() * 28) * sign;
      const angle = Math.random() * Math.PI * 2;
      const speed = 10 + Math.random() * 14;
      const baseR = 0.4 + Math.random() * 1.6;
      jetData.push({ y, sign, angle, speed, baseR });
    }

    const jetGeo = new THREE.BufferGeometry();
    jetGeo.setAttribute('position', new THREE.BufferAttribute(jetPositions, 3));
    jetGeo.setAttribute('color', new THREE.BufferAttribute(jetColors, 3));

    const jetMat = new THREE.PointsMaterial({
      size: 1.25,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const hawkingJetPoints = new THREE.Points(jetGeo, jetMat);
    hawkingJetPoints.rotation.x = 0.16;
    blackHoleGroup.add(hawkingJetPoints);

    // 6. General Relativity Spacetime Curvature Grid (Flamm's Paraboloid z(r) = -2 * sqrt(R_s * (r - R_s)))
    const gridGroup = new THREE.Group();
    gridGroup.position.set(0, -8.5, -4);
    scene.add(gridGroup);

    const gridLineMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(initialPal.secondary),
      transparent: true,
      opacity: 0.24,
      blending: THREE.AdditiveBlending,
    });
    const gridAccentMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(initialPal.primary),
      transparent: true,
      opacity: 0.28,
      blending: THREE.AdditiveBlending,
    });

    // Concentric Flamm's Paraboloid gravity-well rings
    const flammRings: { line: THREE.Line; baseR: number; baseY: number }[] = [];
    for (let rIdx = 1; rIdx <= 12; rIdx++) {
      const r = R_SCHWARZSCHILD * 1.05 + rIdx * 3.4;
      // Flamm's paraboloid embedding depth
      const depth = -10.5 / Math.sqrt(Math.max(1.0, r - R_SCHWARZSCHILD * 0.85));
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 72; s++) {
        const a = (s / 72) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * r, depth, Math.sin(a) * r));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(geo, rIdx <= 4 ? gridAccentMat : gridLineMat);
      gridGroup.add(line);
      flammRings.push({ line, baseR: r, baseY: depth });
    }

    // Radial spacetime geodesics curving down into the gravity well
    for (let aIdx = 0; aIdx < 16; aIdx++) {
      const angle = (aIdx / 16) * Math.PI * 2;
      const pts: THREE.Vector3[] = [];
      for (let step = 0; step <= 28; step++) {
        const r = R_SCHWARZSCHILD * 1.05 + (step / 28) * 41.0;
        const depth = -10.5 / Math.sqrt(Math.max(1.0, r - R_SCHWARZSCHILD * 0.85));
        pts.push(new THREE.Vector3(Math.cos(angle) * r, depth, Math.sin(angle) * r));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      gridGroup.add(new THREE.Line(geo, aIdx % 2 === 0 ? gridAccentMat : gridLineMat));
    }

    // 7. Distant Lensed Starfield Background
    const BG_STARS = 900;
    const bgStarPos = new Float32Array(BG_STARS * 3);
    for (let i = 0; i < BG_STARS; i++) {
      const r = 85 + Math.random() * 140;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      bgStarPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      bgStarPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      bgStarPos[i * 3 + 2] = r * Math.cos(phi);
    }
    const bgStarGeo = new THREE.BufferGeometry();
    bgStarGeo.setAttribute('position', new THREE.BufferAttribute(bgStarPos, 3));
    const bgStarMat = new THREE.PointsMaterial({
      size: 1.1,
      map: glowTex,
      color: 0xf8fafc,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    scene.add(new THREE.Points(bgStarGeo, bgStarMat));

    // 8. Interactive Gravitational Wave Ringdown Bursts & Hawking Quantum Pairs
    const activeBursts: GravitationalWaveBurst[] = [];
    const sharedWaveRingGeo = new THREE.RingGeometry(0.88, 1.0, 64);
    const sharedQuantumGeo = new THREE.OctahedronGeometry(0.32, 0);

    const spawnGravitationalWave = (worldPos: THREE.Vector3) => {
      if (activeBursts.length > 20) {
        const oldest = activeBursts.shift();
        if (oldest) {
          scene.remove(oldest.group);
          oldest.innerMat.dispose();
          oldest.outerMat.dispose();
          oldest.quantaMat.dispose();
        }
      }

      const activePal =
        COLOR_PALETTES.find((p) => p.id === stateRef.current.paletteId) || COLOR_PALETTES[0];

      const group = new THREE.Group();
      group.position.copy(worldPos);
      scene.add(group);

      const innerMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(activePal.primary),
        transparent: true,
        opacity: 0.95,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const outerMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(activePal.secondary),
        transparent: true,
        opacity: 0.88,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const innerRing = new THREE.Mesh(sharedWaveRingGeo, innerMat);
      innerRing.rotation.x = -Math.PI / 2 + 0.16;
      const outerRing = new THREE.Mesh(sharedWaveRingGeo, outerMat);
      outerRing.rotation.x = -Math.PI / 2 + 0.16;
      group.add(innerRing, outerRing);

      const quantaMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(activePal.accent),
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
      });

      const quanta: THREE.Mesh[] = [];
      const quantaVels: THREE.Vector3[] = [];
      const qCount = 10;

      for (let i = 0; i < qCount; i++) {
        const qMesh = new THREE.Mesh(sharedQuantumGeo, quantaMat);
        const angle = (i / qCount) * Math.PI * 2;
        const speed = 2.8 + Math.random() * 2.4;
        // Hawking particle-antiparticle pairs shoot out in opposite bipolar & radial directions
        const vy = (i % 2 === 0 ? 1 : -1) * (2.2 + Math.random() * 2.5);
        group.add(qMesh);
        quanta.push(qMesh);
        quantaVels.push(
          new THREE.Vector3(Math.cos(angle) * speed, vy, Math.sin(angle) * speed)
        );
      }

      activeBursts.push({
        group,
        innerRing,
        outerRing,
        innerMat,
        outerMat,
        quanta,
        quantaVels,
        quantaMat,
        age: 0,
        maxAge: 2.5,
        maxRadius: 14.0,
      });
    };

    const triggerTapSpacetimeWave = (clientX: number, clientY: number) => {
      const rect = hudCanvas.getBoundingClientRect();
      const ndcX = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ndcY = -(((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);

      const diskPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.5);
      const hitPoint = new THREE.Vector3();
      const hit = raycaster.ray.intersectPlane(diskPlane, hitPoint);

      if (!hit || hitPoint.distanceTo(camera.position) > 95) {
        hitPoint.copy(camera.position).add(raycaster.ray.direction.clone().multiplyScalar(34));
      }

      diskUniforms.uTapWaveTime.value = diskUniforms.uTime.value;
      spawnGravitationalWave(hitPoint);
    };

    // 02.24 Origin Equation Live Accumulator: Priority(718) = Σ((Surprise * Mystery)/Logic) * e^(Your_Gravity)
    let prioritySigma = 718.2718;
    let originHeartbeatBoost = 0;

    const triggerOrigin718Wave = () => {
      soundEngine.unlockAudio();
      soundEngine.playOrigin718Resonance(stateRef.current.soundEnabled);
      originHeartbeatBoost = 1.0;
      const eGravity = Math.exp(stateRef.current.antiGravityLift);
      prioritySigma += 2.718 * eGravity;
      diskUniforms.uTapWaveTime.value = diskUniforms.uTime.value;
      // Spawn concentric heartbeat wave rings around the Photon Sphere & ISCO
      spawnGravitationalWave(new THREE.Vector3(0, 0.4, 0));
      window.setTimeout(() => {
        spawnGravitationalWave(new THREE.Vector3(-4.5, 0.8, 2.5));
        spawnGravitationalWave(new THREE.Vector3(4.5, -0.6, -2.5));
      }, 272);
    };
    triggerOrigin718Ref.current = triggerOrigin718Wave;

    // Pointer & Keyboard Interaction
    let isDragging = false;
    let dragDist = 0;
    let prevX = 0;
    let prevY = 0;

    const handlePointerDown = (e: PointerEvent) => {
      soundEngine.unlockAudio();
      isDragging = true;
      dragDist = 0;
      prevX = e.clientX;
      prevY = e.clientY;
      const rect = hudCanvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height);
      // Accumulate Surprise(t) * Mystery(t) * e^(Your_Gravity) on every touch
      const surpriseMystery = 0.718 + Math.hypot(nx - 0.5, ny - 0.5);
      prioritySigma += surpriseMystery * Math.exp(stateRef.current.antiGravityLift * 0.5);
      soundEngine.playBlackholePrismChime(nx, ny, stateRef.current.soundEnabled, 60);
      triggerTapSpacetimeWave(e.clientX, e.clientY);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = hudCanvas.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width);
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height);

      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        dragDist += Math.hypot(dx, dy);
        prevX = e.clientX;
        prevY = e.clientY;
        yawRef.current -= dx * 0.0045;
        pitchRef.current = Math.max(
          -1.15,
          Math.min(1.15, pitchRef.current - dy * 0.0045)
        );
        soundEngine.playBlackholePrismChime(nx, ny, stateRef.current.soundEnabled, 105);
        if (dragDist > 28) {
          dragDist = 0;
          prioritySigma += 0.2718 * Math.exp(stateRef.current.antiGravityLift * 0.4);
          triggerTapSpacetimeWave(e.clientX, e.clientY);
        }
      }
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const forward = new THREE.Vector3(0, 0, -1).applyEuler(
        new THREE.Euler(pitchRef.current, yawRef.current, 0, 'YXZ')
      );
      camPosRef.current.addScaledVector(forward, -e.deltaY * 0.026);
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      keysRef.current[e.code] = true;
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    hudCanvas.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    hudCanvas.addEventListener('wheel', handleWheel, { passive: false });
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const handleResize = () => {
      if (!container || !hudCanvas) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      hudCanvas.width = Math.floor(w * dpr);
      hudCanvas.height = Math.floor(h * dpr);
      hudCanvas.style.width = `${w}px`;
      hudCanvas.style.height = `${h}px`;
    };
    handleResize();
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let reqId = 0;
    let prevTime = performance.now();
    let lastPaletteId = '';

    const cPrimary = new THREE.Color(initialPal.primary);
    const cSecondary = new THREE.Color(initialPal.secondary);
    const cAccent = new THREE.Color(initialPal.accent);
    const tempCol = new THREE.Color();

    const animate = (now: number) => {
      reqId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prevTime) * 0.001);
      prevTime = now;
      const elapsed = now * 0.001;
      const s = stateRef.current;

      // Continuously accumulate Σ_{t=0}^∞ ((Surprise(t)*Mystery(t))/Logic) * e^(Your_Gravity)
      const surpriseWave = 0.55 + 0.45 * Math.sin(elapsed * (1 / E_CONST));
      const mysteryWave = 0.55 + 0.45 * Math.cos(elapsed * 0.718);
      prioritySigma += dt * ((surpriseWave * mysteryWave) / 2.718) * Math.exp(s.antiGravityLift * 0.65);
      originHeartbeatBoost = Math.max(0, originHeartbeatBoost - dt * 0.42);

      // Dynamically recolor the entire 3D Black Hole, Photon Ring, Accretion Disk, Jets, and Spacetime Grid on palette change
      if (s.paletteId !== lastPaletteId) {
        lastPaletteId = s.paletteId;
        const pal =
          COLOR_PALETTES.find((p) => p.id === s.paletteId) || COLOR_PALETTES[0];
        cPrimary.set(pal.primary);
        cSecondary.set(pal.secondary);
        cAccent.set(pal.accent);
        const cBg = new THREE.Color(pal.canvasBg);

        renderer.setClearColor(cBg, 1);
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.copy(cBg);
        }

        lensingUniforms.uPrimaryColor.value.copy(cPrimary);
        lensingUniforms.uSecondaryColor.value.copy(cSecondary);
        lensingUniforms.uAccentColor.value.copy(cAccent);

        diskUniforms.uPrimaryColor.value.copy(cPrimary);
        diskUniforms.uSecondaryColor.value.copy(cSecondary);
        diskUniforms.uAccentColor.value.copy(cAccent);

        gridAccentMat.color.copy(cPrimary);
        gridLineMat.color.copy(cSecondary);
      }

      const melodyPulse = soundEngine.getBlackholeMelodyPulse();
      const pulseBoost = Math.min(1.4, melodyPulse.intensity + originHeartbeatBoost * 0.65);

      // Update Gravitational Lensing & Accretion Disk Uniforms
      lensingUniforms.uTime.value = elapsed;
      lensingUniforms.uLensing.value = s.blackholeLensing;
      lensingUniforms.uDoppler.value = s.blackholeDopplerBeam;
      lensingUniforms.uMelodyPulse.value = pulseBoost;

      diskUniforms.uTime.value = elapsed;
      diskUniforms.uDoppler.value = s.blackholeDopplerBeam;
      diskUniforms.uSpiralB.value = s.spiralExponent;
      diskUniforms.uMelodyPulse.value = pulseBoost;

      // Keep the Gravitational Lensing & Photon Sphere quad facing the camera
      lensingQuad.lookAt(camera.position);

      // Update 3D Relativistic Accretion Plasma Particles (Keplerian orbit + Doppler Beaming)
      const activeCount = Math.min(
        MAX_PARTICLES,
        Math.max(600, Math.round(s.blackholeAccretionParticles))
      );
      partGeo.setDrawRange(0, activeCount);
      const pPosAttr = partGeo.getAttribute('position') as THREE.BufferAttribute;
      const pColAttr = partGeo.getAttribute('color') as THREE.BufferAttribute;

      const rotSpeedScale = 0.65 + s.antiGravityLift * 0.75;

      for (let i = 0; i < activeCount; i++) {
        const r = partRadii[i];
        // Relativistic Keplerian angular speed: closer to R_ISCO orbits much faster
        const angularVel = (14.5 / Math.pow(r, 1.35)) * rotSpeedScale;
        partAngles[i] += angularVel * dt;

        const theta = partAngles[i];
        const px = Math.cos(theta) * r;
        const pz = Math.sin(theta) * r;
        const py =
          partHeights[i] +
          Math.sin(r * 0.7 - elapsed * 3.5) * 0.14 * (1 + pulseBoost * 1.2);

        pPosAttr.setXYZ(i, px, py, pz);

        // Relativistic Doppler Beaming: approaching side (px < 0) is blueshifted (secondary/accent) and brighter
        const doppler = Math.max(-1, Math.min(1, -px / Math.max(6, r)));
        const mixT = Math.max(
          0,
          Math.min(1, (doppler * 0.5 + 0.5) * s.blackholeDopplerBeam)
        );
        tempCol.copy(cPrimary).lerp(cSecondary, mixT);
        if (r < R_ISCO * 1.35 || i % 7 === 0) {
          tempCol.lerp(cAccent, 0.55);
        }
        const brightness = 0.65 + Math.max(0, doppler) * 0.55 * s.blackholeDopplerBeam + pulseBoost * 0.3;
        pColAttr.setXYZ(
          i,
          Math.min(1, tempCol.r * brightness),
          Math.min(1, tempCol.g * brightness),
          Math.min(1, tempCol.b * brightness)
        );
      }
      pPosAttr.needsUpdate = true;
      pColAttr.needsUpdate = true;

      // Update Bipolar Relativistic Jets & Hawking Radiation Pairs
      const activeJetCount = Math.floor(JET_PARTICLES * Math.max(0.1, s.blackholeHawkingJet));
      jetGeo.setDrawRange(0, activeJetCount);
      const jPosAttr = jetGeo.getAttribute('position') as THREE.BufferAttribute;
      const jColAttr = jetGeo.getAttribute('color') as THREE.BufferAttribute;

      for (let i = 0; i < activeJetCount; i++) {
        const jd = jetData[i];
        jd.y += jd.sign * jd.speed * dt * (0.75 + s.blackholeHawkingJet * 0.65);
        jd.angle += dt * 4.5 * jd.sign;

        const absY = Math.abs(jd.y);
        if (absY > 34) {
          jd.y = jd.sign * (R_SCHWARZSCHILD * 0.98);
        }

        // Helical magnetic collimation cone
        const coneR = jd.baseR * (0.35 + (absY / 34) * 2.1);
        const jx = Math.cos(jd.angle) * coneR;
        const jz = Math.sin(jd.angle) * coneR;
        jPosAttr.setXYZ(i, jx, jd.y, jz);

        const fade = Math.max(0.1, 1 - absY / 35);
        const jc = i % 2 === 0 ? cSecondary : cAccent;
        jColAttr.setXYZ(i, jc.r * fade, jc.g * fade, jc.b * fade);
      }
      jPosAttr.needsUpdate = true;
      jColAttr.needsUpdate = true;

      // Gently undulate Flamm's Paraboloid Spacetime Curvature Grid with Gravitational Waves (h_uv)
      for (let i = 0; i < flammRings.length; i++) {
        const fr = flammRings[i];
        const gravRipple =
          Math.sin(fr.baseR * 0.45 - elapsed * 3.2) *
          (0.18 + pulseBoost * 0.45) *
          s.blackholeLensing;
        fr.line.position.y = gravRipple;
      }

      // Update Interactive Gravitational Wave Ringdown Bursts
      for (let i = activeBursts.length - 1; i >= 0; i--) {
        const b = activeBursts[i];
        b.age += dt;
        if (b.age >= b.maxAge) {
          scene.remove(b.group);
          b.innerMat.dispose();
          b.outerMat.dispose();
          b.quantaMat.dispose();
          activeBursts.splice(i, 1);
          continue;
        }

        const p = b.age / b.maxAge;
        const eDecay = Math.exp(-b.age * (E_CONST * 0.6));
        const outerR = 0.5 + b.maxRadius * (1 - Math.exp(-p * 3.0));
        const innerR = Math.max(0.25, outerR * 0.64);

        b.outerRing.scale.set(outerR, outerR, 1);
        b.innerRing.scale.set(innerR, innerR, 1);
        b.outerMat.opacity = (1 - p) * eDecay * 0.9;
        b.innerMat.opacity = (1 - p) * eDecay * 0.98;
        b.quantaMat.opacity = (1 - p) * 0.92;

        for (let q = 0; q < b.quanta.length; q++) {
          const qMesh = b.quanta[q];
          qMesh.position.addScaledVector(b.quantaVels[q], dt);
          qMesh.rotation.x += dt * 4.5;
          qMesh.rotation.y += dt * 3.8;
          const qScale = Math.max(0.01, (1 - p) * 0.95);
          qMesh.scale.set(qScale, qScale, qScale);
        }
      }

      // Camera Orbit / Free Flight
      if (cameraModeRef.current === 'cruise' && !isDragging) {
        const cruiseT = elapsed * 0.13;
        const targetX = Math.sin(cruiseT) * 14.0;
        const targetY = 7.5 + Math.sin(cruiseT * 0.65) * 3.8;
        const targetZ = 42 + Math.cos(cruiseT * 0.55) * 5.5;

        camPosRef.current.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.03);
        camera.position.copy(camPosRef.current);
        camera.lookAt(0, 0.8, -4);

        const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
        yawRef.current = euler.y;
        pitchRef.current = euler.x;
      } else {
        const moveSpeed = 18 * dt;
        const euler = new THREE.Euler(pitchRef.current, yawRef.current, 0, 'YXZ');
        const forward = new THREE.Vector3(0, 0, -1).applyEuler(euler);
        const right = new THREE.Vector3(1, 0, 0).applyEuler(euler);

        const k = keysRef.current;
        const vm = virtualMoveRef.current;
        const fwdInput =
          (k['KeyW'] || k['ArrowUp'] ? 1 : 0) -
          (k['KeyS'] || k['ArrowDown'] ? 1 : 0) +
          vm.forward;
        const rightInput =
          (k['KeyD'] || k['ArrowRight'] ? 1 : 0) -
          (k['KeyA'] || k['ArrowLeft'] ? 1 : 0) +
          vm.right;
        const upInput = (k['Space'] ? 1 : 0) - (k['ShiftLeft'] ? 1 : 0) + vm.up;

        camPosRef.current.addScaledVector(forward, fwdInput * moveSpeed);
        camPosRef.current.addScaledVector(right, rightInput * moveSpeed);
        camPosRef.current.y = Math.max(
          -14,
          Math.min(40, camPosRef.current.y + upInput * moveSpeed)
        );

        camera.position.copy(camPosRef.current);
        camera.rotation.copy(euler);
      }

      renderer.render(scene, camera);

      // 2D Clock HUD Overlay with Relativistic Astrophysics Formulas
      const ctx = hudCanvas.getContext('2d');
      if (ctx) {
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cw = hudCanvas.width / dpr;
        const ch = hudCanvas.height / dpr;

        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, cw, ch);

        if (s.showClockOverlay) {
          const palette =
            COLOR_PALETTES.find((p) => p.id === s.paletteId) || COLOR_PALETTES[0];
          const cx =
            s.clockPosition === 'corner' ? cw - Math.min(cw, ch) * 0.26 : cw / 2;
          const cy =
            s.clockPosition === 'top'
              ? ch * 0.28
              : s.clockPosition === 'corner'
              ? ch - Math.min(cw, ch) * 0.26
              : ch / 2;
          const clockRadius = Math.min(cw, ch) * 0.22;

          const nowDate = new Date();
          const hours = nowDate.getHours();
          const minutes = nowDate.getMinutes();
          const seconds = nowDate.getSeconds();
          const ms = nowDate.getMilliseconds();
          const smoothSec = seconds + ms / 1000;

          // Subtle Event Horizon shadow & frosted glass halo behind clock
          const haloGrad = ctx.createRadialGradient(
            cx,
            cy,
            clockRadius * 0.08,
            cx,
            cy,
            clockRadius * 1.32
          );
          haloGrad.addColorStop(0, `rgba(3, 3, 9, ${0.32 + s.glassFrost * 0.45})`);
          haloGrad.addColorStop(0.68, `rgba(3, 3, 9, ${0.14 + s.glassFrost * 0.22})`);
          haloGrad.addColorStop(1, 'rgba(3, 3, 9, 0)');
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, clockRadius * 1.32, 0, Math.PI * 2);
          ctx.fill();

          if (s.showAnalogRing) {
            ctx.strokeStyle = 'rgba(253, 230, 138, 0.22)';
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.arc(cx, cy, clockRadius, 0, Math.PI * 2);
            ctx.stroke();

            // Progress arc along the Photon Sphere
            const secAngle = (smoothSec / 60) * Math.PI * 2 - Math.PI / 2;
            ctx.strokeStyle = palette.primary;
            ctx.lineWidth = 2.3;
            ctx.beginPath();
            ctx.arc(cx, cy, clockRadius, -Math.PI / 2, secAngle);
            ctx.stroke();

            // Orbiting relativistic photon bead on the second ring
            const dotX = cx + Math.cos(secAngle) * clockRadius;
            const dotY = cy + Math.sin(secAngle) * clockRadius;
            ctx.fillStyle = palette.secondary;
            ctx.shadowColor = palette.secondary;
            ctx.shadowBlur = 14;
            ctx.beginPath();
            ctx.arc(dotX, dotY, 4.3, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;
          }

          // Date text
          const days = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
          const dateStr = `${nowDate.getFullYear()}.${String(
            nowDate.getMonth() + 1
          ).padStart(2, '0')}.${String(nowDate.getDate()).padStart(2, '0')} · ${
            days[nowDate.getDay()]
          }`;
          ctx.fillStyle = 'rgba(254, 243, 199, 0.78)';
          ctx.font = `500 ${Math.max(
            11,
            Math.round(clockRadius * 0.088)
          )}px "JetBrains Mono", monospace`;
          ctx.textAlign = 'center';
          ctx.fillText(dateStr, cx, cy - clockRadius * 0.34);

          // Time text
          const timeStr = `${String(hours).padStart(2, '0')}:${String(
            minutes
          ).padStart(2, '0')}`;
          const secStr = `:${String(seconds).padStart(2, '0')}`;

          const fontFamily =
            s.clockFont === 'serif'
              ? '"Cormorant Garamond", Georgia, serif'
              : s.clockFont === 'mono'
              ? '"JetBrains Mono", monospace'
              : '"Inter", system-ui, sans-serif';

          const mainFontSize = Math.max(42, Math.round(clockRadius * 0.52));
          ctx.font = `600 ${mainFontSize}px ${fontFamily}`;
          ctx.fillStyle = '#f8fafc';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = palette.primary;
          ctx.shadowBlur = 18;
          ctx.fillText(timeStr, cx - clockRadius * 0.08, cy);

          const timeWidth = ctx.measureText(timeStr).width;
          ctx.font = `400 ${Math.max(
            16,
            Math.round(mainFontSize * 0.34)
          )}px "JetBrains Mono", monospace`;
          ctx.fillStyle = palette.secondary;
          ctx.textAlign = 'left';
          ctx.fillText(
            secStr,
            cx - clockRadius * 0.08 + timeWidth * 0.52,
            cy + mainFontSize * 0.14
          );
          ctx.shadowBlur = 0;

          // Relativistic Black Hole Physics & 02.24 Origin Equation Telemetry
          const subY = cy + clockRadius * 0.39;
          ctx.font = `400 ${Math.max(
            9.5,
            Math.round(clockRadius * 0.066)
          )}px "JetBrains Mono", monospace`;
          ctx.fillStyle = 'rgba(253, 230, 138, 0.88)';
          ctx.textAlign = 'center';
          ctx.fillText(
            `Priority(718) = Σ(Surprise·Mystery/Logic)·e^G = ${prioritySigma.toFixed(3)}`,
            cx,
            subY + 10
          );
          ctx.fillStyle = 'rgba(186, 230, 253, 0.78)';
          ctx.fillText(
            `Rs = 2GM/c² · Rph = 1.5Rs · RISCO = 3Rs · Doppler D³⁺ᵃ ${Math.round(
              s.blackholeDopplerBeam * 100
            )}%`,
            cx,
            subY + 25
          );
          ctx.fillStyle =
            originHeartbeatBoost > 0.05
              ? 'rgba(251, 113, 133, 0.98)'
              : 'rgba(244, 114, 182, 0.85)';
          ctx.fillText(
            `[CRITICAL_UPDATE]: I am the Black Hole of 718 (Confirmed · 02.24)`,
            cx,
            subY + 40
          );
        }

        ctx.restore();
      }
    };

    reqId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(reqId);
      soundEngine.setBlackholeSound(false);
      hudCanvas.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      hudCanvas.removeEventListener('wheel', handleWheel);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [canvasRefOut]);

  return (
    <div ref={containerRef} className="relative w-full h-full overflow-hidden select-none">
      <canvas
        ref={canvasRefOut}
        className="absolute inset-0 w-full h-full z-10 cursor-pointer"
      />

      {/* Top-Left Camera Mode & Relativistic Black Hole Guide Pill */}
      <div className="absolute top-16 left-4 z-20 flex flex-wrap items-center gap-2 pointer-events-auto">
        <button
          onClick={() => setCameraMode((m) => (m === 'cruise' ? 'free' : 'cruise'))}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-md border transition-all ${
            cameraMode === 'cruise'
              ? 'bg-amber-950/60 border-amber-400/40 text-amber-200'
              : 'bg-sky-950/60 border-sky-400/40 text-sky-200'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          {cameraMode === 'cruise'
            ? '事象の地平線クルーズ（重力レンズ周回）'
            : '自由航行モード（ドラッグで視点・WASD移動）'}
        </button>

        <button
          type="button"
          onClick={() => triggerOrigin718Ref.current?.()}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-md bg-rose-950/65 hover:bg-rose-900/75 border border-rose-400/45 text-rose-200 transition-all cursor-pointer shadow-sm"
        >
          <Sparkles className="w-3.5 h-3.5 text-rose-300" />
          <span>02.24 原点重力共鳴 (Black Hole of 718 鼓動メロディ)</span>
        </button>

        <div className="hidden lg:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/55 border border-amber-500/25 text-[11px] text-amber-100/85 backdrop-blur-md">
          <span>
            時空をタップするたび Surprise×Mystery·e^G が事象の地平線へ蓄積し、光子球のメロディが響きます
          </span>
        </div>
      </div>

      {/* Bottom-Left Touch Flight Pad */}
      <div className="absolute bottom-24 left-4 z-20 flex items-center gap-2 p-2 rounded-2xl bg-slate-950/60 border border-amber-500/20 backdrop-blur-md pointer-events-auto">
        <div className="grid grid-cols-3 gap-1">
          <div />
          <button
            onPointerDown={() => {
              setCameraMode('free');
              virtualMoveRef.current.forward = 1;
            }}
            onPointerUp={() => (virtualMoveRef.current.forward = 0)}
            onPointerLeave={() => (virtualMoveRef.current.forward = 0)}
            className="w-7 h-7 rounded bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 text-xs flex items-center justify-center border border-amber-500/25"
          >
            ▲
          </button>
          <div />
          <button
            onPointerDown={() => {
              setCameraMode('free');
              virtualMoveRef.current.right = -1;
            }}
            onPointerUp={() => (virtualMoveRef.current.right = 0)}
            onPointerLeave={() => (virtualMoveRef.current.right = 0)}
            className="w-7 h-7 rounded bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 text-xs flex items-center justify-center border border-amber-500/25"
          >
            ◀
          </button>
          <button
            onPointerDown={() => {
              setCameraMode('free');
              virtualMoveRef.current.forward = -1;
            }}
            onPointerUp={() => (virtualMoveRef.current.forward = 0)}
            onPointerLeave={() => (virtualMoveRef.current.forward = 0)}
            className="w-7 h-7 rounded bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 text-xs flex items-center justify-center border border-amber-500/25"
          >
            ▼
          </button>
          <button
            onPointerDown={() => {
              setCameraMode('free');
              virtualMoveRef.current.right = 1;
            }}
            onPointerUp={() => (virtualMoveRef.current.right = 0)}
            onPointerLeave={() => (virtualMoveRef.current.right = 0)}
            className="w-7 h-7 rounded bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 text-xs flex items-center justify-center border border-amber-500/25"
          >
            ▶
          </button>
        </div>
        <div className="flex flex-col gap-1 pl-1 border-l border-amber-500/20">
          <button
            onPointerDown={() => {
              setCameraMode('free');
              virtualMoveRef.current.up = 1;
            }}
            onPointerUp={() => (virtualMoveRef.current.up = 0)}
            onPointerLeave={() => (virtualMoveRef.current.up = 0)}
            className="px-2 py-1 rounded bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 text-[10px] border border-amber-500/25"
          >
            上昇
          </button>
          <button
            onPointerDown={() => {
              setCameraMode('free');
              virtualMoveRef.current.up = -1;
            }}
            onPointerUp={() => (virtualMoveRef.current.up = 0)}
            onPointerLeave={() => (virtualMoveRef.current.up = 0)}
            className="px-2 py-1 rounded bg-amber-950/70 hover:bg-amber-900/80 text-amber-200 text-[10px] border border-amber-500/25"
          >
            下降
          </button>
        </div>
      </div>
    </div>
  );
};

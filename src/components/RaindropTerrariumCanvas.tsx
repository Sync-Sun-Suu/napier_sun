import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Compass, Sparkles } from 'lucide-react';
import { COLOR_PALETTES, NapierClockState } from '../types/studio';
import { soundEngine } from '../utils/audio';

interface RaindropTerrariumCanvasProps {
  state: NapierClockState;
  resetSignal?: number;
  uiHidden?: boolean;
  onToggleUiHidden?: () => void;
  onChangeState?: React.Dispatch<React.SetStateAction<NapierClockState>>;
  canvasRefOut: React.RefObject<HTMLCanvasElement | null>;
}

interface ActiveRipple {
  group: THREE.Group;
  innerRing: THREE.Mesh;
  outerRing: THREE.Mesh;
  innerMat: THREE.MeshBasicMaterial;
  outerMat: THREE.MeshBasicMaterial;
  droplets: THREE.Mesh[];
  dropletVels: THREE.Vector3[];
  dropletMat: THREE.MeshBasicMaterial;
  age: number;
  maxAge: number;
  maxRadius: number;
}

const E_CONST = Math.E;

export const RaindropTerrariumCanvas: React.FC<RaindropTerrariumCanvasProps> = ({
  state,
  canvasRefOut,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stateRef = useRef<NapierClockState>(state);
  const [cameraMode, setCameraMode] = useState<'cruise' | 'free'>(state.cameraMode);
  const cameraModeRef = useRef<'cruise' | 'free'>(state.cameraMode);

  const yawRef = useRef<number>(0);
  const pitchRef = useRef<number>(-0.12);
  const camPosRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 6.5, 42));
  const keysRef = useRef<{ [key: string]: boolean }>({});
  const virtualMoveRef = useRef<{ forward: number; right: number; up: number }>({
    forward: 0,
    right: 0,
    up: 0,
  });

  useEffect(() => {
    stateRef.current = state;
    setCameraMode(state.cameraMode);
    cameraModeRef.current = state.cameraMode;
    soundEngine.setReverbDepth(state.reverbDepth);
    soundEngine.setRaindropKalimbaMelody(state.raindropKalimbaMelody);
    soundEngine.setRaindropShowerIntensity(state.raindropShowerIntensity);
    soundEngine.setRaindropSound(state.soundEnabled && state.raindropSound);
    soundEngine.setBlackholeSound(false);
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
      soundEngine.setRaindropSound(false);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const hudCanvas = canvasRefOut.current;
    if (!container || !hudCanvas) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x030e0b, 0.0052);

    const camera = new THREE.PerspectiveCamera(54, width / height, 0.1, 400);
    camera.position.copy(camPosRef.current);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x030e0b, 1);

    renderer.domElement.style.position = 'absolute';
    renderer.domElement.style.inset = '0';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.zIndex = '1';
    container.insertBefore(renderer.domElement, hudCanvas);

    // Soft glow sprite texture
    const createGlowTexture = () => {
      const c = document.createElement('canvas');
      c.width = 128;
      c.height = 128;
      const ctx = c.getContext('2d')!;
      const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.28, 'rgba(254, 243, 199, 0.85)');
      grad.addColorStop(0.62, 'rgba(52, 211, 153, 0.28)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 128, 128);
      return new THREE.CanvasTexture(c);
    };
    const glowTex = createGlowTexture();

    // Lighting inside the Glass Terrarium
    const ambientLight = new THREE.AmbientLight(0x13382c, 1.35);
    scene.add(ambientLight);

    const amberLanternLight = new THREE.PointLight(0xfbbf24, 3.2, 110);
    amberLanternLight.position.set(0, 22, -6);
    scene.add(amberLanternLight);

    const mossEmeraldLight = new THREE.PointLight(0x34d399, 2.5, 95);
    mossEmeraldLight.position.set(0, 2, 4);
    scene.add(mossEmeraldLight);

    // 1. 3D Glass Conservatory Dome & Ribbed Greenhouse Architecture
    const domeGroup = new THREE.Group();
    domeGroup.position.set(0, -10.5, -6);
    scene.add(domeGroup);

    const domeRadius = 56;
    const archCount = 12;
    const ribMat = new THREE.LineBasicMaterial({
      color: 0x6ee7b7,
      transparent: true,
      opacity: 0.22,
      blending: THREE.AdditiveBlending,
    });
    const amberRibMat = new THREE.LineBasicMaterial({
      color: 0xfbbf24,
      transparent: true,
      opacity: 0.18,
      blending: THREE.AdditiveBlending,
    });

    for (let i = 0; i < archCount; i++) {
      const angle = (i / archCount) * Math.PI * 2;
      const pts: THREE.Vector3[] = [];
      for (let j = 0; j <= 32; j++) {
        const phi = (j / 32) * (Math.PI * 0.5);
        const r = Math.cos(phi) * domeRadius;
        const y = Math.sin(phi) * domeRadius * 0.82;
        pts.push(new THREE.Vector3(Math.cos(angle) * r, y, Math.sin(angle) * r));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const line = new THREE.Line(geo, i % 2 === 0 ? ribMat : amberRibMat);
      domeGroup.add(line);
    }

    // Horizontal glass conservatory purlin rings
    for (let rIdx = 1; rIdx <= 5; rIdx++) {
      const phi = (rIdx / 6) * (Math.PI * 0.5);
      const ringR = Math.cos(phi) * domeRadius;
      const ringY = Math.sin(phi) * domeRadius * 0.82;
      const pts: THREE.Vector3[] = [];
      for (let s = 0; s <= 64; s++) {
        const theta = (s / 64) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(theta) * ringR, ringY, Math.sin(theta) * ringR));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      domeGroup.add(new THREE.Line(geo, rIdx % 2 === 0 ? amberRibMat : ribMat));
    }

    // Warm Hanging Amber Glass Lanterns inside the Terrarium
    const lanternPositions = [
      new THREE.Vector3(-16, 17, -14),
      new THREE.Vector3(16, 18, -12),
      new THREE.Vector3(-22, 13, 4),
      new THREE.Vector3(22, 14, 5),
      new THREE.Vector3(0, 23, -18),
    ];
    const lanternSprites: { sprite: THREE.Sprite; baseY: number; phase: number }[] = [];

    lanternPositions.forEach((pos, idx) => {
      const lanternGroup = new THREE.Group();
      lanternGroup.position.copy(pos);

      // Hanging cord
      const cordGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, 14, 0),
      ]);
      lanternGroup.add(new THREE.Line(cordGeo, amberRibMat));

      // Faceted glass lantern cage
      const cageGeo = new THREE.OctahedronGeometry(1.15, 0);
      const cageMat = new THREE.MeshPhysicalMaterial({
        color: 0xfde68a,
        emissive: 0xf59e0b,
        emissiveIntensity: 0.75,
        roughness: 0.1,
        metalness: 0.1,
        transparent: true,
        opacity: 0.88,
      });
      lanternGroup.add(new THREE.Mesh(cageGeo, cageMat));

      const haloMat = new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const haloSprite = new THREE.Sprite(haloMat);
      haloSprite.scale.set(9.5, 9.5, 1);
      lanternGroup.add(haloSprite);

      scene.add(lanternGroup);
      lanternSprites.push({ sprite: haloSprite, baseY: pos.y, phase: idx * 1.3 });
    });

    // 2. Dark Mirror Pond with GPU $e^{-t/2.718}$ Multi-Ripple Interference Shader
    const initialPal =
      COLOR_PALETTES.find((p) => p.id === stateRef.current.paletteId) || COLOR_PALETTES[0];
    const pondGeo = new THREE.CircleGeometry(46, 96);
    const pondUniforms = {
      uTime: { value: 0 },
      uRippleStrength: { value: stateRef.current.raindropRippleWave },
      uMossGlow: { value: stateRef.current.raindropMossGlow },
      uMelodyPulse: { value: 0 },
      uTapCenter: { value: new THREE.Vector2(0, 0) },
      uTapTime: { value: -10.0 },
      uPrimaryColor: { value: new THREE.Color(initialPal.primary) },
      uSecondaryColor: { value: new THREE.Color(initialPal.secondary) },
      uAccentColor: { value: new THREE.Color(initialPal.accent) },
      uBgColor: { value: new THREE.Color(initialPal.canvasBg) },
    };

    const pondMat = new THREE.ShaderMaterial({
      uniforms: pondUniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vLocalPos;
        void main() {
          vUv = uv;
          vLocalPos = position;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform float uRippleStrength;
        uniform float uMossGlow;
        uniform float uMelodyPulse;
        uniform vec2 uTapCenter;
        uniform float uTapTime;
        uniform vec3 uPrimaryColor;
        uniform vec3 uSecondaryColor;
        uniform vec3 uAccentColor;
        uniform vec3 uBgColor;
        varying vec2 vUv;
        varying vec3 vLocalPos;

        void main() {
          vec2 p = vLocalPos.xy;
          float distFromCenter = length(p);
          float edgeFade = smoothstep(46.0, 12.0, distFromCenter);

          // 6 autonomous raindrop ripple sources governed by e = 2.71828
          float waveSum = 0.0;
          for (int i = 0; i < 6; i++) {
            float fi = float(i);
            vec2 center = vec2(
              sin(fi * 2.718 + uTime * 0.18) * 14.0,
              cos(fi * 1.618 + uTime * 0.14) * 10.0
            );
            float d = length(p - center);
            float cycle = fract(uTime * 0.28 + fi * 0.166);
            float radius = cycle * 22.0;
            float ring = exp(-pow(d - radius, 2.0) * 1.4) * exp(-cycle * 2.71828);
            waveSum += ring * (0.6 + 0.4 * sin(d * 2.718 - uTime * 5.5));
          }

          // Interactive tap / melody wave from uTapCenter
          float tapAge = max(0.0, uTime - uTapTime);
          float tapDist = length(p - uTapCenter);
          float tapRadius = tapAge * 14.5;
          float tapRing = exp(-pow(tapDist - tapRadius, 2.0) * 0.65) * exp(-tapAge / 2.71828) * 1.8;

          // Center Suikinkutsu heartbeat wave
          float melodyWave = sin(distFromCenter * 1.35 - uTime * 4.2) * exp(-distFromCenter * 0.075) * uMelodyPulse * 0.65;

          float totalRipple = (waveSum + tapRing + melodyWave) * uRippleStrength;

          vec3 deepWater = uBgColor * 1.15;
          vec3 emeraldGlow = uPrimaryColor * (0.35 + uMossGlow * 0.65);
          vec3 amberGold = uSecondaryColor;
          vec3 crystalWhite = mix(uAccentColor, vec3(1.0), 0.55);

          vec3 col = deepWater;
          // Soft lantern reflections on the pond surface
          float lanternRefl = exp(-distFromCenter * 0.065) * (0.28 + 0.15 * uMelodyPulse);
          col += mix(emeraldGlow, amberGold, 0.48) * lanternRefl;

          // Concentric ripple highlights
          col += mix(emeraldGlow, amberGold, 0.55) * max(0.0, totalRipple) * 0.85;
          col += crystalWhite * pow(max(0.0, totalRipple), 2.0) * 0.55;

          float alpha = edgeFade * 0.92;
          gl_FragColor = vec4(col, alpha);
        }
      `,
    });

    const pondMesh = new THREE.Mesh(pondGeo, pondMat);
    pondMesh.rotation.x = -Math.PI / 2;
    pondMesh.position.set(0, -10.4, -6);
    scene.add(pondMesh);

    // 3. Bioluminescent Emerald Moss Islands & Translucent Glass-Leaf Botanicals
    const mossGroup = new THREE.Group();
    scene.add(mossGroup);

    const mossIslandConfigs = [
      { x: -13, z: -12, rx: 6.2, ry: 2.1, rz: 5.0 },
      { x: 14, z: -10, rx: 5.8, ry: 1.9, rz: 4.8 },
      { x: -18, z: 1, rx: 5.2, ry: 1.7, rz: 4.4 },
      { x: 18, z: 2, rx: 5.4, ry: 1.8, rz: 4.5 },
      { x: 0, z: -21, rx: 7.5, ry: 2.4, rz: 5.5 },
      { x: -7, z: 7, rx: 4.0, ry: 1.3, rz: 3.4 },
      { x: 8, z: 8, rx: 4.2, ry: 1.35, rz: 3.6 },
    ];

    const mossMaterials: THREE.MeshStandardMaterial[] = [];
    const glassLeaves: { mesh: THREE.Group; baseRotX: number; baseRotZ: number; phase: number }[] = [];

    const mossGeo = new THREE.SphereGeometry(1, 28, 20);
    const leafGeo = new THREE.OctahedronGeometry(1, 0);

    mossIslandConfigs.forEach((cfg, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: 0x064e3b,
        emissive: 0x10b981,
        emissiveIntensity: 0.48,
        roughness: 0.65,
        metalness: 0.08,
      });
      mossMaterials.push(mat);

      const mound = new THREE.Mesh(mossGeo, mat);
      mound.position.set(cfg.x, -10.6, cfg.z);
      mound.scale.set(cfg.rx, cfg.ry, cfg.rz);
      mossGroup.add(mound);

      // Glowing moss spore pearls on each island
      for (let s = 0; s < 9; s++) {
        const angle = (s / 9) * Math.PI * 2 + idx;
        const r = (0.3 + Math.random() * 0.55) * cfg.rx;
        const px = cfg.x + Math.cos(angle) * r;
        const pz = cfg.z + Math.sin(angle) * (r * (cfg.rz / cfg.rx));
        const py = -10.4 + Math.cos((r / cfg.rx) * 1.2) * cfg.ry * 0.72;

        const pearlMat = new THREE.SpriteMaterial({
          map: glowTex,
          color: s % 3 === 0 ? 0xfbbf24 : 0x34d399,
          transparent: true,
          opacity: 0.82,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        });
        const pearl = new THREE.Sprite(pearlMat);
        const sc = 1.2 + Math.random() * 1.1;
        pearl.scale.set(sc, sc, 1);
        pearl.position.set(px, py + 0.3, pz);
        mossGroup.add(pearl);
      }

      // Translucent Crystalline Glass-Leaf Botanicals growing on the moss islands
      const leafCount = 4;
      for (let l = 0; l < leafCount; l++) {
        const leafHolder = new THREE.Group();
        const lAngle = (l / leafCount) * Math.PI * 2 + idx * 0.7;
        leafHolder.position.set(
          cfg.x + Math.cos(lAngle) * (cfg.rx * 0.45),
          -10.2 + cfg.ry * 0.55,
          cfg.z + Math.sin(lAngle) * (cfg.rz * 0.45)
        );

        const isAmberLeaf = (idx + l) % 3 === 0;
        const leafMat = new THREE.MeshPhysicalMaterial({
          color: isAmberLeaf ? 0xfde68a : 0xa7f3d0,
          emissive: isAmberLeaf ? 0xf59e0b : 0x10b981,
          emissiveIntensity: 0.38,
          roughness: 0.12,
          metalness: 0.1,
          transparent: true,
          opacity: 0.78,
        });

        const blade = new THREE.Mesh(leafGeo, leafMat);
        const h = 1.6 + Math.random() * 1.8;
        blade.scale.set(0.55, h, 0.18);
        blade.position.y = h * 0.85;
        leafHolder.add(blade);

        const rx = (Math.random() - 0.5) * 0.45;
        const rz = (Math.random() - 0.5) * 0.45;
        leafHolder.rotation.set(rx, lAngle, rz);
        mossGroup.add(leafHolder);

        glassLeaves.push({
          mesh: leafHolder,
          baseRotX: rx,
          baseRotZ: rz,
          phase: idx * 1.7 + l * 1.1,
        });
      }
    });

    // 4. Falling Amber & Crystal Raindrops (3D Streak Lines + Glowing Droplet Tips)
    const MAX_RAINDROPS = 420;
    const raindropPositions = new Float32Array(MAX_RAINDROPS * 6); // 2 vertices per streak
    const raindropColors = new Float32Array(MAX_RAINDROPS * 6);
    const raindropData: {
      x: number;
      y: number;
      z: number;
      speed: number;
      len: number;
      isAmber: boolean;
    }[] = [];

    for (let i = 0; i < MAX_RAINDROPS; i++) {
      const x = (Math.random() - 0.5) * 76;
      const y = -10 + Math.random() * 48;
      const z = (Math.random() - 0.5) * 64 - 6;
      const speed = 18 + Math.random() * 14;
      const len = 1.3 + Math.random() * 1.2;
      const isAmber = i % 3 !== 0; // 2/3 warm amber-gold raindrops, 1/3 emerald-crystal raindrops
      raindropData.push({ x, y, z, speed, len, isAmber });

      const cTop = isAmber ? new THREE.Color(0xfef3c7) : new THREE.Color(0xa7f3d0);
      const cBot = isAmber ? new THREE.Color(0xfbbf24) : new THREE.Color(0x34d399);

      raindropColors[i * 6] = cTop.r * 0.25;
      raindropColors[i * 6 + 1] = cTop.g * 0.25;
      raindropColors[i * 6 + 2] = cTop.b * 0.25;
      raindropColors[i * 6 + 3] = cBot.r;
      raindropColors[i * 6 + 4] = cBot.g;
      raindropColors[i * 6 + 5] = cBot.b;
    }

    const rainStreakGeo = new THREE.BufferGeometry();
    rainStreakGeo.setAttribute('position', new THREE.BufferAttribute(raindropPositions, 3));
    rainStreakGeo.setAttribute('color', new THREE.BufferAttribute(raindropColors, 3));

    const rainStreakMat = new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
    });
    const rainLines = new THREE.LineSegments(rainStreakGeo, rainStreakMat);
    scene.add(rainLines);

    // 5. Rising Bioluminescent Spores & Golden Fireflies
    const MAX_FIREFLIES = 320;
    const fireflyPos = new Float32Array(MAX_FIREFLIES * 3);
    const fireflyColors = new Float32Array(MAX_FIREFLIES * 3);
    const fireflySpeeds = new Float32Array(MAX_FIREFLIES);
    const fireflyPhases = new Float32Array(MAX_FIREFLIES);

    for (let i = 0; i < MAX_FIREFLIES; i++) {
      fireflyPos[i * 3] = (Math.random() - 0.5) * 68;
      fireflyPos[i * 3 + 1] = -9.8 + Math.random() * 34;
      fireflyPos[i * 3 + 2] = (Math.random() - 0.5) * 56 - 6;
      fireflySpeeds[i] = 0.5 + Math.random() * 1.1;
      fireflyPhases[i] = Math.random() * Math.PI * 2;

      const c =
        i % 3 === 0
          ? new THREE.Color(0xfbbf24) // Golden firefly
          : i % 3 === 1
          ? new THREE.Color(0x34d399) // Emerald moss spore
          : new THREE.Color(0x6ee7b7); // Mint crystal spore
      fireflyColors[i * 3] = c.r;
      fireflyColors[i * 3 + 1] = c.g;
      fireflyColors[i * 3 + 2] = c.b;
    }

    const fireflyGeo = new THREE.BufferGeometry();
    fireflyGeo.setAttribute('position', new THREE.BufferAttribute(fireflyPos, 3));
    fireflyGeo.setAttribute('color', new THREE.BufferAttribute(fireflyColors, 3));

    const fireflyMat = new THREE.PointsMaterial({
      size: 1.55,
      map: glowTex,
      vertexColors: true,
      transparent: true,
      opacity: 0.88,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const fireflyPoints = new THREE.Points(fireflyGeo, fireflyMat);
    scene.add(fireflyPoints);

    // 6. Active 3D Water Ripple Rings & Splashing Jewel Droplets (from Raindrops + User Taps)
    const activeRipples: ActiveRipple[] = [];
    const sharedRingGeo = new THREE.RingGeometry(0.86, 1.0, 48);
    const sharedDropletGeo = new THREE.OctahedronGeometry(0.28, 0);

    const spawnPondRipple = (
      worldPos: THREE.Vector3,
      isUserTap: boolean,
      isSecondaryTone: boolean
    ) => {
      if (activeRipples.length > 28) {
        const oldest = activeRipples.shift();
        if (oldest) {
          scene.remove(oldest.group);
          oldest.innerMat.dispose();
          oldest.outerMat.dispose();
          oldest.dropletMat.dispose();
        }
      }

      const activePal =
        COLOR_PALETTES.find((p) => p.id === stateRef.current.paletteId) || COLOR_PALETTES[0];

      const group = new THREE.Group();
      group.position.set(worldPos.x, -10.32, worldPos.z);
      scene.add(group);

      const primaryCol = new THREE.Color(
        isSecondaryTone ? activePal.secondary : activePal.primary
      );
      const secondaryCol = new THREE.Color(
        isSecondaryTone ? activePal.accent : activePal.secondary
      );

      const innerMat = new THREE.MeshBasicMaterial({
        color: primaryCol,
        transparent: true,
        opacity: isUserTap ? 0.95 : 0.7,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const outerMat = new THREE.MeshBasicMaterial({
        color: secondaryCol,
        transparent: true,
        opacity: isUserTap ? 0.85 : 0.55,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const innerRing = new THREE.Mesh(sharedRingGeo, innerMat);
      innerRing.rotation.x = -Math.PI / 2;
      const outerRing = new THREE.Mesh(sharedRingGeo, outerMat);
      outerRing.rotation.x = -Math.PI / 2;
      group.add(innerRing, outerRing);

      const dropletMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(activePal.accent),
        transparent: true,
        opacity: 0.95,
        blending: THREE.AdditiveBlending,
      });

      const droplets: THREE.Mesh[] = [];
      const dropletVels: THREE.Vector3[] = [];
      const dropCount = isUserTap ? 10 : 3;

      for (let i = 0; i < dropCount; i++) {
        const dMesh = new THREE.Mesh(sharedDropletGeo, dropletMat);
        const angle = (i / dropCount) * Math.PI * 2 + Math.random() * 0.4;
        const speed = (isUserTap ? 2.4 : 1.1) + Math.random() * 1.6;
        dMesh.position.set(0, 0.15, 0);
        group.add(dMesh);
        droplets.push(dMesh);
        dropletVels.push(
          new THREE.Vector3(
            Math.cos(angle) * speed,
            (isUserTap ? 4.2 : 2.1) + Math.random() * 2.2,
            Math.sin(angle) * speed
          )
        );
      }

      activeRipples.push({
        group,
        innerRing,
        outerRing,
        innerMat,
        outerMat,
        droplets,
        dropletVels,
        dropletMat,
        age: 0,
        maxAge: isUserTap ? 2.6 : 1.65,
        maxRadius: isUserTap ? 11.5 : 4.2,
      });
    };

    const spawnTapWaterRipple = (clientX: number, clientY: number) => {
      const rect = hudCanvas.getBoundingClientRect();
      const ndcX = ((clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ndcY = -(((clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1);

      const raycaster = new THREE.Raycaster();
      raycaster.setFromCamera(new THREE.Vector2(ndcX, ndcY), camera);

      // Intersect with the pond plane (y = -10.35)
      const pondPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 10.35);
      const hitPoint = new THREE.Vector3();
      const hit = raycaster.ray.intersectPlane(pondPlane, hitPoint);

      if (!hit || hitPoint.distanceTo(camera.position) > 95) {
        hitPoint.copy(camera.position).add(raycaster.ray.direction.clone().multiplyScalar(28));
        hitPoint.y = -10.35;
      }

      // Clamp to pond radius
      const localX = hitPoint.x;
      const localZ = hitPoint.z + 6;
      pondUniforms.uTapCenter.value.set(localX, -localZ);
      pondUniforms.uTapTime.value = pondUniforms.uTime.value;

      spawnPondRipple(hitPoint, true, Math.random() < 0.55);
    };

    // Pointer & Keyboard Controls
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
      soundEngine.playRaindropKalimba(nx, ny, stateRef.current.soundEnabled, 60);
      spawnTapWaterRipple(e.clientX, e.clientY);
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
          -1.05,
          Math.min(1.05, pitchRef.current - dy * 0.0045)
        );
        soundEngine.playRaindropKalimba(nx, ny, stateRef.current.soundEnabled, 105);
        if (dragDist > 26) {
          dragDist = 0;
          spawnTapWaterRipple(e.clientX, e.clientY);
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
      camPosRef.current.addScaledVector(forward, -e.deltaY * 0.024);
      camPosRef.current.y = Math.max(-7.5, Math.min(35, camPosRef.current.y));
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

    const animate = (now: number) => {
      reqId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prevTime) * 0.001);
      prevTime = now;
      const elapsed = now * 0.001;
      const s = stateRef.current;

      // Dynamically recolor 3D Pond, Moss, Dome Ribs, Raindrops, and Fireflies when paletteId changes!
      if (s.paletteId !== lastPaletteId) {
        lastPaletteId = s.paletteId;
        const pal =
          COLOR_PALETTES.find((p) => p.id === s.paletteId) || COLOR_PALETTES[0];
        const cPri = new THREE.Color(pal.primary);
        const cSec = new THREE.Color(pal.secondary);
        const cAcc = new THREE.Color(pal.accent);
        const cBg = new THREE.Color(pal.canvasBg);

        renderer.setClearColor(cBg, 1);
        if (scene.fog instanceof THREE.FogExp2) {
          scene.fog.color.copy(cBg);
        }

        pondUniforms.uPrimaryColor.value.copy(cPri);
        pondUniforms.uSecondaryColor.value.copy(cSec);
        pondUniforms.uAccentColor.value.copy(cAcc);
        pondUniforms.uBgColor.value.copy(cBg);

        ribMat.color.copy(cPri);
        amberRibMat.color.copy(cSec);
        mossEmeraldLight.color.copy(cPri);
        amberLanternLight.color.copy(cSec);

        for (let i = 0; i < mossMaterials.length; i++) {
          mossMaterials[i].color.copy(cPri).multiplyScalar(0.32);
          mossMaterials[i].emissive.copy(cPri);
        }

        for (let i = 0; i < lanternSprites.length; i++) {
          lanternSprites[i].sprite.material.color.copy(cSec);
        }

        const rColAttr = rainStreakGeo.getAttribute('color') as THREE.BufferAttribute;
        for (let i = 0; i < MAX_RAINDROPS; i++) {
          const isSec = raindropData[i].isAmber;
          const cTop = isSec ? cAcc : cPri;
          const cBot = isSec ? cSec : cPri;
          rColAttr.setXYZ(i * 2, cTop.r * 0.3, cTop.g * 0.3, cTop.b * 0.3);
          rColAttr.setXYZ(i * 2 + 1, cBot.r, cBot.g, cBot.b);
        }
        rColAttr.needsUpdate = true;

        const fColAttr = fireflyGeo.getAttribute('color') as THREE.BufferAttribute;
        for (let i = 0; i < MAX_FIREFLIES; i++) {
          const fc = i % 3 === 0 ? cSec : i % 3 === 1 ? cPri : cAcc;
          fColAttr.setXYZ(i, fc.r, fc.g, fc.b);
        }
        fColAttr.needsUpdate = true;
      }

      const melodyPulse = soundEngine.getRaindropMelodyPulse();
      const pulseBoost = melodyPulse.intensity;

      // Update Pond Shader Uniforms
      pondUniforms.uTime.value = elapsed;
      pondUniforms.uRippleStrength.value = s.raindropRippleWave;
      pondUniforms.uMossGlow.value = s.raindropMossGlow;
      pondUniforms.uMelodyPulse.value = pulseBoost;

      // Pulse Bioluminescent Moss Islands & Lanterns with the Kalimba & Suikinkutsu melody
      const mossIntensity = (0.32 + s.raindropMossGlow * 0.58) * (1 + pulseBoost * 0.65);
      for (let i = 0; i < mossMaterials.length; i++) {
        mossMaterials[i].emissiveIntensity =
          mossIntensity * (0.85 + 0.15 * Math.sin(elapsed * 1.4 + i));
      }
      mossEmeraldLight.intensity = (1.8 + s.raindropMossGlow * 1.6) * (1 + pulseBoost * 0.5);
      amberLanternLight.intensity = 2.8 + Math.sin(elapsed * (1 / E_CONST)) * 0.45 + pulseBoost * 0.9;

      for (let i = 0; i < lanternSprites.length; i++) {
        const ls = lanternSprites[i];
        const glowScale = 9.0 + Math.sin(elapsed * 1.8 + ls.phase) * 0.9 + pulseBoost * 2.2;
        ls.sprite.scale.set(glowScale, glowScale, 1);
      }

      // Gently nod translucent glass leaves
      for (let i = 0; i < glassLeaves.length; i++) {
        const lf = glassLeaves[i];
        lf.mesh.rotation.x =
          lf.baseRotX + Math.sin(elapsed * 2.1 + lf.phase) * (0.06 + pulseBoost * 0.08);
        lf.mesh.rotation.z =
          lf.baseRotZ + Math.cos(elapsed * 1.7 + lf.phase) * 0.05;
      }

      // Update Falling Amber & Crystal Raindrops
      const activeRainCount = Math.min(MAX_RAINDROPS, Math.max(40, Math.round(s.raindropDensity)));
      const rPosAttr = rainStreakGeo.getAttribute('position') as THREE.BufferAttribute;

      for (let i = 0; i < MAX_RAINDROPS; i++) {
        if (i >= activeRainCount) {
          rPosAttr.setXYZ(i * 2, 0, -200, 0);
          rPosAttr.setXYZ(i * 2 + 1, 0, -200, 0);
          continue;
        }
        const drop = raindropData[i];
        drop.y -= drop.speed * dt;

        if (drop.y <= -10.35) {
          // Spawn occasional 3D ripple ring on the pond where the raindrop landed
          if (Math.random() < 0.08 * s.raindropRippleWave && activeRipples.length < 18) {
            const distFromPondCenter = Math.hypot(drop.x, drop.z + 6);
            if (distFromPondCenter < 28) {
              spawnPondRipple(new THREE.Vector3(drop.x, -10.32, drop.z), false, drop.isAmber);
            }
          }
          drop.y = 32 + Math.random() * 10;
          drop.x = (Math.random() - 0.5) * 72;
          drop.z = (Math.random() - 0.5) * 60 - 6;
        }

        rPosAttr.setXYZ(i * 2, drop.x, drop.y + drop.len, drop.z);
        rPosAttr.setXYZ(i * 2 + 1, drop.x, drop.y, drop.z);
      }
      rPosAttr.needsUpdate = true;

      // Update Rising Bioluminescent Spores & Golden Fireflies
      const activeFireflyCount = Math.min(
        MAX_FIREFLIES,
        Math.max(20, Math.round(s.raindropFireflyCount))
      );
      fireflyGeo.setDrawRange(0, activeFireflyCount);
      const fPosAttr = fireflyGeo.getAttribute('position') as THREE.BufferAttribute;

      for (let i = 0; i < activeFireflyCount; i++) {
        let fx = fPosAttr.getX(i);
        let fy = fPosAttr.getY(i);
        let fz = fPosAttr.getZ(i);

        fy += fireflySpeeds[i] * dt * (0.7 + pulseBoost * 0.8);
        fx += Math.sin(elapsed * 0.9 + fireflyPhases[i]) * dt * 0.65;
        fz += Math.cos(elapsed * 0.75 + fireflyPhases[i]) * dt * 0.55;

        if (fy > 24) {
          fy = -9.8;
          fx = (Math.random() - 0.5) * 62;
          fz = (Math.random() - 0.5) * 52 - 6;
        }
        fPosAttr.setXYZ(i, fx, fy, fz);
      }
      fPosAttr.needsUpdate = true;
      fireflyMat.size = 1.45 + s.raindropMossGlow * 0.45 + pulseBoost * 0.55;

      // Update Active 3D Pond Ripple Rings & Splashing Droplets ($e^{-t/2.718}$ decay)
      for (let i = activeRipples.length - 1; i >= 0; i--) {
        const rp = activeRipples[i];
        rp.age += dt;
        if (rp.age >= rp.maxAge) {
          scene.remove(rp.group);
          rp.innerMat.dispose();
          rp.outerMat.dispose();
          rp.dropletMat.dispose();
          activeRipples.splice(i, 1);
          continue;
        }

        const p = rp.age / rp.maxAge;
        const eDecay = Math.exp(-rp.age * (E_CONST * 0.65));
        const outerR = 0.35 + rp.maxRadius * (1 - Math.exp(-p * 3.1));
        const innerR = Math.max(0.2, outerR * 0.62);

        rp.outerRing.scale.set(outerR, outerR, 1);
        rp.innerRing.scale.set(innerR, innerR, 1);
        rp.outerMat.opacity = (1 - p) * eDecay * 0.85 * s.raindropRippleWave;
        rp.innerMat.opacity = (1 - p) * eDecay * 0.95 * s.raindropRippleWave;
        rp.dropletMat.opacity = (1 - p) * 0.9;

        for (let d = 0; d < rp.droplets.length; d++) {
          const dMesh = rp.droplets[d];
          const vel = rp.dropletVels[d];
          dMesh.position.addScaledVector(vel, dt);
          vel.y -= 9.8 * dt;
          if (dMesh.position.y < 0) {
            dMesh.position.y = 0;
          }
          dMesh.rotation.x += dt * 4.0;
          dMesh.rotation.y += dt * 3.2;
          const dScale = Math.max(0.01, (1 - p) * 0.9);
          dMesh.scale.set(dScale, dScale, dScale);
        }
      }

      // Camera Movement (Cruise vs Free Mode)
      if (cameraModeRef.current === 'cruise' && !isDragging) {
        const cruiseT = elapsed * 0.14;
        const targetX = Math.sin(cruiseT) * 10.5;
        const targetY = 5.5 + Math.sin(cruiseT * 0.7) * 2.2;
        const targetZ = 38 + Math.cos(cruiseT * 0.6) * 4.5;

        camPosRef.current.lerp(new THREE.Vector3(targetX, targetY, targetZ), 0.03);
        camera.position.copy(camPosRef.current);
        camera.lookAt(0, -2.5, -8);

        const euler = new THREE.Euler().setFromQuaternion(camera.quaternion, 'YXZ');
        yawRef.current = euler.y;
        pitchRef.current = euler.x;
      } else {
        const moveSpeed = 16 * dt;
        const euler = new THREE.Euler(pitchRef.current, yawRef.current, 0, 'YXZ');
        const forward = new THREE.Vector3(0, 0, -1).applyEuler(euler);
        const right = new THREE.Vector3(1, 0, 0).applyEuler(euler);

        const k = keysRef.current;
        const vm = virtualMoveRef.current;
        const fwdInput = (k['KeyW'] || k['ArrowUp'] ? 1 : 0) - (k['KeyS'] || k['ArrowDown'] ? 1 : 0) + vm.forward;
        const rightInput = (k['KeyD'] || k['ArrowRight'] ? 1 : 0) - (k['KeyA'] || k['ArrowLeft'] ? 1 : 0) + vm.right;
        const upInput = (k['Space'] ? 1 : 0) - (k['ShiftLeft'] ? 1 : 0) + vm.up;

        camPosRef.current.addScaledVector(forward, fwdInput * moveSpeed);
        camPosRef.current.addScaledVector(right, rightInput * moveSpeed);
        camPosRef.current.y = Math.max(-7.5, Math.min(35, camPosRef.current.y + upInput * moveSpeed));

        camera.position.copy(camPosRef.current);
        camera.rotation.copy(euler);
      }

      renderer.render(scene, camera);

      // 2D Clock HUD Overlay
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

          // Subtle glass halo behind clock
          const haloGrad = ctx.createRadialGradient(
            cx,
            cy,
            clockRadius * 0.1,
            cx,
            cy,
            clockRadius * 1.3
          );
          haloGrad.addColorStop(0, `rgba(4, 18, 14, ${0.22 + s.glassFrost * 0.45})`);
          haloGrad.addColorStop(0.7, `rgba(4, 18, 14, ${0.1 + s.glassFrost * 0.22})`);
          haloGrad.addColorStop(1, 'rgba(4, 18, 14, 0)');
          ctx.fillStyle = haloGrad;
          ctx.beginPath();
          ctx.arc(cx, cy, clockRadius * 1.3, 0, Math.PI * 2);
          ctx.fill();

          if (s.showAnalogRing) {
            ctx.strokeStyle = 'rgba(110, 231, 183, 0.22)';
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.arc(cx, cy, clockRadius, 0, Math.PI * 2);
            ctx.stroke();

            // Progress arc
            const secAngle = (smoothSec / 60) * Math.PI * 2 - Math.PI / 2;
            ctx.strokeStyle = palette.primary;
            ctx.lineWidth = 2.2;
            ctx.beginPath();
            ctx.arc(cx, cy, clockRadius, -Math.PI / 2, secAngle);
            ctx.stroke();

            // Orbiting amber raindrop bead on the second ring
            const dotX = cx + Math.cos(secAngle) * clockRadius;
            const dotY = cy + Math.sin(secAngle) * clockRadius;
            ctx.fillStyle = palette.secondary;
            ctx.shadowColor = palette.secondary;
            ctx.shadowBlur = 12;
            ctx.beginPath();
            ctx.arc(dotX, dotY, 4.2, 0, Math.PI * 2);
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
          ctx.fillStyle = 'rgba(209, 250, 229, 0.72)';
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
          ctx.shadowColor = 'rgba(52, 211, 153, 0.35)';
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

          // 2.718 Telemetry
          const subY = cy + clockRadius * 0.42;
          const ePulse = (
            Math.pow(E_CONST, Math.sin(elapsed / E_CONST)) * 0.85
          ).toFixed(3);
          ctx.font = `400 ${Math.max(
            10,
            Math.round(clockRadius * 0.075)
          )}px "JetBrains Mono", monospace`;
          ctx.fillStyle = 'rgba(167, 243, 208, 0.68)';
          ctx.textAlign = 'center';
          ctx.fillText(
            `e ≈ 2.718 · Rain=${s.raindropDensity} · Moss=${Math.round(
              s.raindropMossGlow * 100
            )}%`,
            cx,
            subY + 12
          );
          ctx.fillText(
            `e-Pulse ${ePulse} · Ripple ${Math.round(
              s.raindropRippleWave * 100
            )}% · Fireflies=${s.raindropFireflyCount}`,
            cx,
            subY + 28
          );
        }

        ctx.restore();
      }
    };

    reqId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(reqId);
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

      {/* Top-Left Camera Mode & Raindrop Terrarium Guide Pill */}
      <div className="absolute top-16 left-4 z-20 flex flex-wrap items-center gap-2 pointer-events-auto">
        <button
          onClick={() => setCameraMode((m) => (m === 'cruise' ? 'free' : 'cruise'))}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium backdrop-blur-md border transition-all ${
            cameraMode === 'cruise'
              ? 'bg-emerald-950/60 border-emerald-400/40 text-emerald-200'
              : 'bg-amber-950/60 border-amber-400/40 text-amber-200'
          }`}
        >
          <Compass className="w-3.5 h-3.5" />
          {cameraMode === 'cruise'
            ? '温室回遊モード（自動周回）'
            : '自由飛行モード（ドラッグで視点・WASD移動）'}
        </button>

        <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-950/55 border border-emerald-500/25 text-[11px] text-emerald-100/80 backdrop-blur-md">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>水面をタップすると琥珀と翡翠の波紋が広がり、水琴窟とカリンバの雨粒オルゴールが響きます</span>
        </div>
      </div>

      {/* Bottom-Left Touch Flight Pad */}
      <div className="absolute bottom-24 left-4 z-20 flex items-center gap-2 p-2 rounded-2xl bg-slate-950/60 border border-emerald-500/20 backdrop-blur-md pointer-events-auto">
        <div className="grid grid-cols-3 gap-1">
          <div />
          <button
            onPointerDown={() => {
              setCameraMode('free');
              virtualMoveRef.current.forward = 1;
            }}
            onPointerUp={() => (virtualMoveRef.current.forward = 0)}
            onPointerLeave={() => (virtualMoveRef.current.forward = 0)}
            className="w-7 h-7 rounded bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-200 text-xs flex items-center justify-center border border-emerald-500/25"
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
            className="w-7 h-7 rounded bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-200 text-xs flex items-center justify-center border border-emerald-500/25"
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
            className="w-7 h-7 rounded bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-200 text-xs flex items-center justify-center border border-emerald-500/25"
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
            className="w-7 h-7 rounded bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-200 text-xs flex items-center justify-center border border-emerald-500/25"
          >
            ▶
          </button>
        </div>
        <div className="flex flex-col gap-1 pl-1 border-l border-emerald-500/20">
          <button
            onPointerDown={() => {
              setCameraMode('free');
              virtualMoveRef.current.up = 1;
            }}
            onPointerUp={() => (virtualMoveRef.current.up = 0)}
            onPointerLeave={() => (virtualMoveRef.current.up = 0)}
            className="px-2 py-1 rounded bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-200 text-[10px] border border-emerald-500/25"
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
            className="px-2 py-1 rounded bg-emerald-950/70 hover:bg-emerald-900/80 text-emerald-200 text-[10px] border border-emerald-500/25"
          >
            下降
          </button>
        </div>
      </div>
    </div>
  );
};

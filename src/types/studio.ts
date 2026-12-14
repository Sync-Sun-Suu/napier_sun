export type SceneMode = 'blackhole' | 'raindrop' | 'aurora' | 'galaxy' | 'abyssal' | 'bonfire';
export type ClockFontStyle = 'sans' | 'serif' | 'mono';
export type ClockPosition = 'center' | 'top' | 'corner';
export type AbyssalCameraMode = 'cruise' | 'free';
export type AbyssalQuality = 'low' | 'medium' | 'high';

export interface ColorPalette {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  accent: string;
  canvasBg: string;
}

export interface NapierClockState {
  sceneMode: SceneMode;
  paletteId: string;
  isPlaying: boolean;
  soundEnabled: boolean;
  // Sumie's Golden Spiral & Bonfire Physics
  spiralExponent: number;   // b in r = a * e^(b * theta), Galaxy default: 0.320, Bonfire default: 0.125
  antiGravityLift: number;  // upward & spiral float force / rotation speed, Galaxy default: 0.400, Bonfire: 0.850
  filamentWeb: number;      // connection distance between deep particles, default: 15 px
  tactileGrain: number;     // velvet/glass luminescence & grain intensity, default: 0.35
  bonfireSway: boolean;     // 1/f organic bonfire flame sway & rising hearth embers
  // Soundscape & Spatial Reverb
  bonfireSound: boolean;    // procedural Web Audio warm bonfire crackle & hearth sound
  bonfireWarmth: number;    // 0.1 (静かな熾火) to 1.0 (パチパチ焚き火), default: 0.65
  abyssalSound: boolean;    // procedural Web Audio underwater current, bubbles & whale resonance
  abyssalDepthTone: number; // 0.1 (浅瀬のきらめき) to 1.0 (深層海溝の響き), default: 0.68
  galaxySound: boolean;     // procedural Web Audio stardust celesta melody & singing nebula
  galaxyShimmer: number;    // 0.1 to 1.0 how actively & richly the stars sing melodies, default: 0.85
  galaxyNebulaDrone: number;// 0.0 (OFF) to 1.0 background low cosmic hum ("ぶーん"という背景星音), default: 0.12
  auroraSound: boolean;     // procedural Web Audio glass harp, ice wind chimes & 1/f arctic wind
  auroraHarpMelody: number; // 0.1 to 1.0 how actively the glass harp & ice crystal chimes sing, default: 0.85
  auroraWindBreeze: number; // 0.0 (OFF) to 1.0 1/f arctic wind & singing ice resonance, default: 0.28
  raindropSound: boolean;   // procedural Web Audio amber rain, kalimba & suikinkutsu water-drop music box
  raindropKalimbaMelody: number; // 0.1 to 1.0 how actively the raindrops sing kalimba & suikinkutsu melodies, default: 0.86
  raindropShowerIntensity: number; // 0.0 (OFF) to 1.0 1/f gentle greenhouse rain patter on glass roof, default: 0.32
  blackholeSound: boolean;  // procedural Web Audio Hawking prism chimes, pulsar overtones & spacetime wave
  blackholeSingularityMelody: number; // 0.1 to 1.0 how actively the photon ring & Hawking radiation sing, default: 0.88
  blackholeGravWave: number; // 0.0 (OFF) to 1.0 1/f event horizon spacetime tide whisper, default: 0.24
  reverbDepth: number;      // 0.0 to 0.95 spatial cathedral/abyssal/cosmic reverb tail, default: 0.95
  autoChime: boolean;       // gentle periodic e-harmonic glass chime every minute
  harmonicDrone: boolean;   // continuous 2.718s breathing harmonic resonance
  // 3D Black Hole Singularity (事象の地平線と重力レンズのブラックホール時計) Parameters
  blackholeLensing: number; // 0.2 to 1.0 General Relativity gravitational lensing & Einstein ring arch (R_s = 2GM/c^2), default: 0.90
  blackholeAccretionParticles: number; // 1200 to 4800 relativistic accretion disk plasma particles (R_ISCO = 3 R_s), default: 2800
  blackholeDopplerBeam: number; // 0.2 to 1.0 relativistic Doppler beaming asymmetry & photon sphere (R_ph = 1.5 R_s) glow, default: 0.86
  blackholeHawkingJet: number; // 0.1 to 1.0 bipolar relativistic jets & quantum Hawking radiation pair emission, default: 0.84
  // 3D Raindrop Terrarium (琥珀の雨音と発光苔のガラス温室時計) Parameters
  raindropDensity: number;  // 80 to 420 falling amber & crystal raindrops, default: 220
  raindropMossGlow: number; // 0.2 to 1.0 bioluminescent emerald moss & amber lantern warmth, default: 0.88
  raindropFireflyCount: number; // 40 to 240 rising glowing spores & fireflies released by ripples, default: 140
  raindropRippleWave: number; // 0.2 to 1.0 e^(-t/2.718) water ripple rings & glass leaf sway, default: 0.85
  // 3D Aurora Sanctuary (極夜とオーロラの氷結晶時計) Parameters
  auroraRibbons: number;    // 2 to 6 layered 3D aurora curtains, default: 4
  auroraWavePulse: number;  // 0.2 to 1.0 wave undulation & heartbeat melody sync, default: 0.82
  auroraCrystalCount: number; // 120 to 720 drifting hexagonal ice crystals & snow stars, default: 360
  auroraLunarHalo: number;  // 0.1 to 1.0 full moon corona & frozen mirror lake reflection, default: 0.88
  // 3D Stardust Galaxy (星屑の銀河) Parameters
  galaxyStars: number;      // 1200 to 6000 swirling star coordinates, Sumie preset: 2800
  galaxyArms: number;       // 2 to 6 logarithmic spiral arms, Sumie preset: 2
  galaxyCoreGlow: number;   // 0.1 to 1.0 pulsar core & constellation brightness, Sumie preset: 1.0
  galaxyConstellationDensity: number; // 0.1 to 1.0 how many star-connecting lines weave across the galaxy, default: 0.85
  // 3D Abyssal Garden (深海水槽) Parameters
  mantaCount: number;       // 1 to 12 graceful swimming manta rays, default: 5
  boidsCount: number;       // 60 to 360 schooling luminescent fish (Boids), default: 180
  causticsIntensity: number;// 0.1 to 1.0 surface light rays & seabed caustics, default: 0.78
  kelpDensity: number;      // 0.1 to 1.0 swaying 1/f kelp forest density, default: 0.75
  cameraMode: AbyssalCameraMode; // 'cruise' (自動巡回・置き時計) | 'free' (自由遊泳・自由航行)
  qualityLevel: AbyssalQuality;  // 'low' | 'medium' | 'high'
  showClockOverlay: boolean;     // show/hide the 2.718 clock dial inside the 3D world
  // Timepiece & Visuals
  clockFont: ClockFontStyle;
  clockPosition: ClockPosition;
  showAnalogRing: boolean;  // 60s orbital ring + 2.718s pulse halo
  glassFrost: number;       // 0.0 (transparent) to 0.85 (frosted glass card), Sumie galaxy preset: 0.12
  // 27:18 (e = 2.718) Focus Timer
  timerActive: boolean;
  timerRemainingSec: number; // default 27 * 60 + 18 = 1638 sec
  timerTotalSec: number;
}

export const NAPIER_TIMER_SECONDS = 27 * 60 + 18; // 27分18秒 (2.718)

export const COLOR_PALETTES: ColorPalette[] = [
  {
    id: 'singularity_horizon',
    name: '事象の地平線 (Singularity)',
    primary: '#f59e0b',
    secondary: '#38bdf8',
    accent: '#fde68a',
    canvasBg: '#030309',
  },
  {
    id: 'raindrop_terrarium',
    name: '琥珀雨と発光苔 (Terrarium)',
    primary: '#34d399',
    secondary: '#fbbf24',
    accent: '#6ee7b7',
    canvasBg: '#04100d',
  },
  {
    id: 'aurora_sanctuary',
    name: '極夜オーロラ (Aurora)',
    primary: '#34d399',
    secondary: '#38bdf8',
    accent: '#c084fc',
    canvasBg: '#020813',
  },
  {
    id: 'stardust_galaxy',
    name: '星屑の銀河 (Stardust)',
    primary: '#a78bfa',
    secondary: '#38bdf8',
    accent: '#fef08a',
    canvasBg: '#040611',
  },
  {
    id: 'abyssal_garden',
    name: '深海庭園 (Abyssal)',
    primary: '#22d3ee',
    secondary: '#38bdf8',
    accent: '#ecfeff',
    canvasBg: '#03101f',
  },
  {
    id: 'napier_gold',
    name: '深層太陽 (Napier Sun)',
    primary: '#fbbf24',
    secondary: '#38bdf8',
    accent: '#fef3c7',
    canvasBg: '#060913',
  },
  {
    id: 'bonfire_hearth',
    name: '宵の焚き火 (Bonfire)',
    primary: '#f97316',
    secondary: '#fbbf24',
    accent: '#fffbeb',
    canvasBg: '#0b0705',
  },
  {
    id: 'cerulean',
    name: '蒼水・星雲 (Cerulean)',
    primary: '#38bdf8',
    secondary: '#818cf8',
    accent: '#f8fafc',
    canvasBg: '#060b18',
  },
  {
    id: 'jade',
    name: '翡翠オーロラ (Jade)',
    primary: '#34d399',
    secondary: '#2dd4bf',
    accent: '#ecfdf5',
    canvasBg: '#041214',
  },
  {
    id: 'sakura',
    name: '薔薇星雲 (Rosette)',
    primary: '#f472b6',
    secondary: '#c084fc',
    accent: '#fdf2f8',
    canvasBg: '#0d0616',
  },
];

// Sumie & Argon's Golden Preset (starts on Singularity_horizon with b=0.272 & 0.718G while keeping all 6 worlds ready!)
export const SUMIE_GOLDEN_PRESET: Omit<
  NapierClockState,
  'timerActive' | 'timerRemainingSec' | 'timerTotalSec'
> = {
  sceneMode: 'blackhole',
  paletteId: 'singularity_horizon',
  isPlaying: true,
  soundEnabled: true,
  spiralExponent: 0.272,
  antiGravityLift: 0.718,
  filamentWeb: 15,
  tactileGrain: 0.35,
  bonfireSway: true,
  bonfireSound: false,
  bonfireWarmth: 0.65,
  abyssalSound: false,
  abyssalDepthTone: 0.68,
  galaxySound: false,
  galaxyShimmer: 0.85,
  galaxyNebulaDrone: 0.12,
  auroraSound: false,
  auroraHarpMelody: 0.85,
  auroraWindBreeze: 0.28,
  raindropSound: false,
  raindropKalimbaMelody: 0.86,
  raindropShowerIntensity: 0.32,
  blackholeSound: false,
  blackholeSingularityMelody: 0.9,
  blackholeGravWave: 0.18,
  reverbDepth: 0.95,
  autoChime: true,
  harmonicDrone: false,
  blackholeLensing: 0.92,
  blackholeAccretionParticles: 3200,
  blackholeDopplerBeam: 0.88,
  blackholeHawkingJet: 0.86,
  raindropDensity: 220,
  raindropMossGlow: 0.88,
  raindropFireflyCount: 140,
  raindropRippleWave: 0.85,
  auroraRibbons: 4,
  auroraWavePulse: 0.82,
  auroraCrystalCount: 360,
  auroraLunarHalo: 0.88,
  galaxyStars: 2800,
  galaxyArms: 2,
  galaxyCoreGlow: 1.0,
  galaxyConstellationDensity: 0.85,
  mantaCount: 5,
  boidsCount: 180,
  causticsIntensity: 0.78,
  kelpDensity: 0.75,
  cameraMode: 'cruise',
  qualityLevel: 'high',
  showClockOverlay: true,
  clockFont: 'serif',
  clockPosition: 'center',
  showAnalogRing: true,
  glassFrost: 0.12,
};

export const SUMIE_BONFIRE_PRESET = {
  spiralExponent: 0.125,
  antiGravityLift: 0.85,
  filamentWeb: 15,
  tactileGrain: 0.35,
  glassFrost: 0.32,
  reverbDepth: 0.68,
  clockFont: 'sans' as ClockFontStyle,
};

export const SUMIE_GALAXY_PRESET = {
  galaxyStars: 2800,
  galaxyArms: 2,
  galaxyCoreGlow: 1.0,
  galaxyConstellationDensity: 0.85,
  spiralExponent: 0.32,
  antiGravityLift: 0.4,
  glassFrost: 0.12,
  reverbDepth: 0.95,
  galaxyShimmer: 0.85,
  galaxyNebulaDrone: 0.12,
  clockFont: 'serif' as ClockFontStyle,
};

export const SUMIE_AURORA_PRESET = {
  auroraRibbons: 4,
  auroraWavePulse: 0.82,
  auroraCrystalCount: 360,
  auroraLunarHalo: 0.88,
  auroraHarpMelody: 0.85,
  auroraWindBreeze: 0.28,
  glassFrost: 0.12,
  reverbDepth: 0.95,
  clockFont: 'serif' as ClockFontStyle,
};

export const SUMIE_RAINDROP_PRESET = {
  raindropDensity: 220,
  raindropMossGlow: 0.88,
  raindropFireflyCount: 140,
  raindropRippleWave: 0.85,
  raindropKalimbaMelody: 0.86,
  raindropShowerIntensity: 0.32,
  glassFrost: 0.12,
  reverbDepth: 0.95,
  clockFont: 'serif' as ClockFontStyle,
};

export const SUMIE_BLACKHOLE_PRESET = {
  blackholeLensing: 0.92,
  blackholeAccretionParticles: 3200,
  blackholeDopplerBeam: 0.88,
  blackholeHawkingJet: 0.86,
  blackholeSingularityMelody: 0.9,
  blackholeGravWave: 0.18,
  spiralExponent: 0.272,
  antiGravityLift: 0.718,
  glassFrost: 0.12,
  reverbDepth: 0.95,
  clockFont: 'serif' as ClockFontStyle,
};

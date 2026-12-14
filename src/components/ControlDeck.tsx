import React from 'react';
import {
  Clock,
  CloudRain,
  Code2,
  Compass,
  Fish,
  Flame,
  ImageDown,
  Orbit,
  RotateCcw,
  Snowflake,
  Sparkles,
  Stars,
  Timer,
  Waves,
  Wind,
  X,
} from 'lucide-react';
import {
  AbyssalQuality,
  ClockFontStyle,
  ClockPosition,
  COLOR_PALETTES,
  NAPIER_TIMER_SECONDS,
  NapierClockState,
  SUMIE_AURORA_PRESET,
  SUMIE_BLACKHOLE_PRESET,
  SUMIE_BONFIRE_PRESET,
  SUMIE_GALAXY_PRESET,
  SUMIE_GOLDEN_PRESET,
  SUMIE_RAINDROP_PRESET,
} from '../types/studio';
import { soundEngine } from '../utils/audio';

interface ControlDeckProps {
  isOpen: boolean;
  state: NapierClockState;
  onChange: (updater: (prev: NapierClockState) => NapierClockState) => void;
  onClose: () => void;
  onResetCanvas: () => void;
  onSavePng: () => void;
  onOpenHtmlModal: () => void;
}

interface SliderRowProps {
  label: string;
  valueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (val: number) => void;
}

const SliderRow: React.FC<SliderRowProps> = ({
  label,
  valueText,
  min,
  max,
  step,
  value,
  onChange,
}) => (
  <div className="space-y-1.5">
    <div className="flex items-center justify-between text-xs">
      <label className="text-slate-300 font-medium">{label}</label>
      <span className="font-mono tabular-nums text-cyan-300">{valueText}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(parseFloat(e.target.value))}
      className="w-full"
    />
  </div>
);

const FONT_OPTIONS: { value: ClockFontStyle; label: string }[] = [
  { value: 'sans', label: 'モダン (Sans)' },
  { value: 'serif', label: '映画・灯台 (明朝)' },
  { value: 'mono', label: '数理 (Mono)' },
];

const POSITION_OPTIONS: { value: ClockPosition; label: string }[] = [
  { value: 'center', label: '中央' },
  { value: 'top', label: '上部' },
  { value: 'corner', label: '右下' },
];

const QUALITY_OPTIONS: { value: AbyssalQuality; label: string }[] = [
  { value: 'low', label: 'Low (軽量)' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High (高精細)' },
];

export const ControlDeck: React.FC<ControlDeckProps> = ({
  isOpen,
  state,
  onChange,
  onClose,
  onResetCanvas,
  onSavePng,
  onOpenHtmlModal,
}) => {
  if (!isOpen) return null;

  const isBlackhole = state.sceneMode === 'blackhole';
  const isRaindrop = state.sceneMode === 'raindrop';
  const isAurora = state.sceneMode === 'aurora';
  const isGalaxy = state.sceneMode === 'galaxy';
  const isAbyssal = state.sceneMode === 'abyssal';
  const isBonfire = state.sceneMode === 'bonfire';

  return (
    <aside className="fixed top-16 right-4 bottom-20 z-40 w-[365px] max-w-[calc(100vw-2rem)] flex flex-col justify-between rounded-2xl border border-slate-800/90 bg-slate-950/92 backdrop-blur-xl p-5 shadow-2xl overflow-y-auto">
      <div className="space-y-5">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-100">
              {isBlackhole
                ? '2.718 事象の地平線と重力レンズのブラックホール (Singularity)'
                : isRaindrop
                ? '2.718 琥珀の雨音と発光苔のガラス温室 (Terrarium)'
                : isAurora
                ? '2.718 極夜とオーロラの氷結晶時計 (Aurora)'
                : isGalaxy
                ? '2.718 星屑の銀河 (Stardust) 調整'
                : isAbyssal
                ? '2.718 深海水槽 (Abyssal) 調整'
                : '2.718 焚き火時計 (Bonfire) 調整'}
            </h2>
            <p className="text-[11px] text-slate-400">
              iPad 常時表示・単体HTML書き出しにそのまま反映されます
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="設定を閉じる"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 0. 6-World Mode Switcher */}
        <div className="space-y-1.5 p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            type="button"
            onClick={() =>
              onChange((p) => ({
                ...p,
                sceneMode: 'blackhole',
                paletteId: 'singularity_horizon',
              }))
            }
            className={`w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              isBlackhole
                ? 'bg-amber-500/25 text-amber-200 border border-amber-400/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Orbit className="w-3.5 h-3.5 text-amber-300" />
            <span>🕳️ 事象の地平線と重力レンズのブラックホール (3D)</span>
          </button>

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() =>
                onChange((p) => ({
                  ...p,
                  sceneMode: 'raindrop',
                  paletteId: 'raindrop_terrarium',
                }))
              }
              className={`flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                isRaindrop
                  ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/50 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <CloudRain className="w-3.5 h-3.5 text-amber-300" />
              <span>🌧️ 琥珀雨の温室</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onChange((p) => ({
                  ...p,
                  sceneMode: 'aurora',
                  paletteId: 'aurora_sanctuary',
                }))
              }
              className={`flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                isAurora
                  ? 'bg-teal-500/25 text-teal-200 border border-teal-400/50 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Snowflake className="w-3.5 h-3.5 text-teal-300" />
              <span>❄️ 極夜オーロラ</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onChange((p) => ({
                  ...p,
                  sceneMode: 'galaxy',
                  paletteId: 'stardust_galaxy',
                }))
              }
              className={`flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                isGalaxy
                  ? 'bg-violet-500/25 text-violet-200 border border-violet-400/50 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Stars className="w-3.5 h-3.5 text-violet-300" />
              <span>🌌 星屑の銀河</span>
            </button>

            <button
              type="button"
              onClick={() =>
                onChange((p) => ({
                  ...p,
                  sceneMode: 'abyssal',
                  paletteId: 'abyssal_garden',
                }))
              }
              className={`flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                isAbyssal
                  ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/50 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Fish className="w-3.5 h-3.5 text-cyan-300" />
              <span>🐋 深海水槽</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() =>
              onChange((p) => ({
                ...p,
                sceneMode: 'bonfire',
                paletteId: 'napier_gold',
              }))
            }
            className={`w-full flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              isBonfire
                ? 'bg-amber-500/20 text-amber-200 border border-amber-400/50 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-amber-400" />
            <span>🔥 焚き火時計 (2D)</span>
          </button>
        </div>

        {/* 1. Black Hole Singularity 3D Relativistic Astrophysics Controls */}
        {isBlackhole && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-200 font-semibold">
                <Orbit className="w-3.5 h-3.5 text-amber-300" />
                <span>3D重力レンズ・光子球・降着円盤 (一般相対論)</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    cameraMode: p.cameraMode === 'cruise' ? 'free' : 'cruise',
                  }))
                }
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  state.cameraMode === 'free'
                    ? 'bg-amber-400/20 text-amber-200 border-amber-400/50'
                    : 'bg-slate-900 text-slate-300 border-slate-800'
                }`}
              >
                {state.cameraMode === 'free' ? '視点: 自由航行' : '視点: 軌道観測'}
              </button>
            </div>

            <SliderRow
              label="重力レンズ効果とアインシュタインリング曲率 (Rs = 2GM/c²)"
              valueText={`${Math.round((state.blackholeLensing ?? 0.9) * 100)} %`}
              min={0.2}
              max={1.0}
              step={0.04}
              value={state.blackholeLensing ?? 0.9}
              onChange={(v) =>
                onChange((p) => ({ ...p, blackholeLensing: v }))
              }
            />

            <SliderRow
              label="降着円盤の相対論的プラズマ粒子数 (RISCO = 3Rs)"
              valueText={`${state.blackholeAccretionParticles ?? 2800} 粒子`}
              min={1200}
              max={4800}
              step={400}
              value={state.blackholeAccretionParticles ?? 2800}
              onChange={(v) =>
                onChange((p) => ({
                  ...p,
                  blackholeAccretionParticles: Math.round(v),
                }))
              }
            />

            <SliderRow
              label="相対論的ドップラー・ビーミング非対称輝度 (D³⁺ᵃ & Rph=1.5Rs)"
              valueText={`${Math.round((state.blackholeDopplerBeam ?? 0.86) * 100)} %`}
              min={0.2}
              max={1.0}
              step={0.04}
              value={state.blackholeDopplerBeam ?? 0.86}
              onChange={(v) =>
                onChange((p) => ({ ...p, blackholeDopplerBeam: v }))
              }
            />

            <SliderRow
              label="ホーキング放射の量子対と双極相対論ジェット (TH = ħc³/8πGMkB)"
              valueText={`${Math.round((state.blackholeHawkingJet ?? 0.84) * 100)} %`}
              min={0.1}
              max={1.0}
              step={0.04}
              value={state.blackholeHawkingJet ?? 0.84}
              onChange={(v) =>
                onChange((p) => ({ ...p, blackholeHawkingJet: v }))
              }
            />
          </div>
        )}

        {/* 1. Raindrop Terrarium 3D Controls */}
        {isRaindrop && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-200 font-semibold">
                <CloudRain className="w-3.5 h-3.5 text-amber-300" />
                <span>3Dガラス温室・琥珀の雨粒・発光苔</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    cameraMode: p.cameraMode === 'cruise' ? 'free' : 'cruise',
                  }))
                }
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  state.cameraMode === 'free'
                    ? 'bg-emerald-400/20 text-emerald-200 border-emerald-400/50'
                    : 'bg-slate-900 text-slate-300 border-slate-800'
                }`}
              >
                {state.cameraMode === 'free' ? '視点: 自由飛行' : '視点: 温室回遊'}
              </button>
            </div>

            <SliderRow
              label="降り注ぐ琥珀と結晶の雨粒数 (Raindrop Density)"
              valueText={`${state.raindropDensity ?? 220} 粒`}
              min={80}
              max={420}
              step={20}
              value={state.raindropDensity ?? 220}
              onChange={(v) =>
                onChange((p) => ({ ...p, raindropDensity: Math.round(v) }))
              }
            />

            <SliderRow
              label="発光苔と琥珀ランタンの輝き (Bioluminescent Moss)"
              valueText={`${Math.round((state.raindropMossGlow ?? 0.88) * 100)} %`}
              min={0.2}
              max={1.0}
              step={0.04}
              value={state.raindropMossGlow ?? 0.88}
              onChange={(v) =>
                onChange((p) => ({ ...p, raindropMossGlow: v }))
              }
            />

            <SliderRow
              label="2.718減衰の水面波紋とガラス葉の揺れ (Water Ripples)"
              valueText={`${Math.round((state.raindropRippleWave ?? 0.85) * 100)} %`}
              min={0.2}
              max={1.0}
              step={0.05}
              value={state.raindropRippleWave ?? 0.85}
              onChange={(v) =>
                onChange((p) => ({ ...p, raindropRippleWave: v }))
              }
            />

            <SliderRow
              label="舞い上がる光胞子と黄金ホタルの数 (Fireflies)"
              valueText={`${state.raindropFireflyCount ?? 140} 粒`}
              min={40}
              max={240}
              step={20}
              value={state.raindropFireflyCount ?? 140}
              onChange={(v) =>
                onChange((p) => ({ ...p, raindropFireflyCount: Math.round(v) }))
              }
            />
          </div>
        )}

        {/* 1. Aurora Sanctuary 3D Controls */}
        {isAurora && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-200 font-semibold">
                <Snowflake className="w-3.5 h-3.5 text-emerald-300" />
                <span>3D極夜オーロラ・氷結晶・月光湖面</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    cameraMode: p.cameraMode === 'cruise' ? 'free' : 'cruise',
                  }))
                }
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  state.cameraMode === 'free'
                    ? 'bg-emerald-400/20 text-emerald-200 border-emerald-400/50'
                    : 'bg-slate-900 text-slate-300 border-slate-800'
                }`}
              >
                {state.cameraMode === 'free' ? '視点: 自由飛行' : '視点: オーロラ巡回'}
              </button>
            </div>

            <SliderRow
              label="オーロラの光のカーテン層数 (Aurora Curtains)"
              valueText={`${state.auroraRibbons ?? 4} 層`}
              min={2}
              max={6}
              step={1}
              value={state.auroraRibbons ?? 4}
              onChange={(v) =>
                onChange((p) => ({ ...p, auroraRibbons: Math.round(v) }))
              }
            />

            <SliderRow
              label="舞い降りる六角氷結晶と雪星の数 (Ice Crystals)"
              valueText={`${state.auroraCrystalCount ?? 360} 個`}
              min={120}
              max={720}
              step={60}
              value={state.auroraCrystalCount ?? 360}
              onChange={(v) =>
                onChange((p) => ({ ...p, auroraCrystalCount: Math.round(v) }))
              }
            />

            <SliderRow
              label="波のように揺れる鼓動と風のうねり (Heartbeat Wave)"
              valueText={`${Math.round((state.auroraWavePulse ?? 0.82) * 100)} %`}
              min={0.2}
              max={1.0}
              step={0.05}
              value={state.auroraWavePulse ?? 0.82}
              onChange={(v) =>
                onChange((p) => ({ ...p, auroraWavePulse: v }))
              }
            />

            <SliderRow
              label="満月の光輪コロナと鏡の氷湖反射 (Lunar Halo)"
              valueText={`${Math.round((state.auroraLunarHalo ?? 0.88) * 100)} %`}
              min={0.1}
              max={1.0}
              step={0.05}
              value={state.auroraLunarHalo ?? 0.88}
              onChange={(v) =>
                onChange((p) => ({ ...p, auroraLunarHalo: v }))
              }
            />
          </div>
        )}

        {/* 1A. Stardust Galaxy 3D Spiral Coordinates Controls */}
        {isGalaxy && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-200 font-semibold">
                <Stars className="w-3.5 h-3.5 text-violet-300" />
                <span>3D対数螺旋銀河（星座標・腕・星座線）</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    cameraMode: p.cameraMode === 'cruise' ? 'free' : 'cruise',
                  }))
                }
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  state.cameraMode === 'free'
                    ? 'bg-violet-400/20 text-violet-200 border-violet-400/50'
                    : 'bg-slate-900 text-slate-300 border-slate-800'
                }`}
              >
                {state.cameraMode === 'free' ? '視点: 自由航行' : '視点: 周回クルーズ'}
              </button>
            </div>

            <SliderRow
              label="渦巻く星屑の座標数 (Star Coordinates)"
              valueText={`${state.galaxyStars} 個`}
              min={1200}
              max={6000}
              step={400}
              value={state.galaxyStars}
              onChange={(v) =>
                onChange((p) => ({ ...p, galaxyStars: Math.round(v) }))
              }
            />

            <SliderRow
              label="対数螺旋の銀河腕の本数 (Spiral Arms)"
              valueText={`${state.galaxyArms} 本`}
              min={2}
              max={6}
              step={1}
              value={state.galaxyArms}
              onChange={(v) =>
                onChange((p) => ({ ...p, galaxyArms: Math.round(v) }))
              }
            />

            <SliderRow
              label="銀河コア＆星座座標フィラメント輝度"
              valueText={`${Math.round(state.galaxyCoreGlow * 100)} %`}
              min={0.1}
              max={1.0}
              step={0.05}
              value={state.galaxyCoreGlow}
              onChange={(v) =>
                onChange((p) => ({ ...p, galaxyCoreGlow: v }))
              }
            />

            <SliderRow
              label="星を繋ぐ星座線の密度・広がり (Constellation Web)"
              valueText={`${Math.round((state.galaxyConstellationDensity ?? 0.85) * 100)} %`}
              min={0.1}
              max={1.0}
              step={0.05}
              value={state.galaxyConstellationDensity ?? 0.85}
              onChange={(v) =>
                onChange((p) => ({ ...p, galaxyConstellationDensity: v }))
              }
            />
          </div>
        )}

        {/* 1B. Abyssal 3D Ecosystem & Swim Controls (when in Abyssal Mode) */}
        {isAbyssal && (
          <div className="space-y-3.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-slate-200 font-semibold">
                <Compass className="w-3.5 h-3.5 text-cyan-300" />
                <span>3D深海生態系（マンタ・Boids魚群・光）</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  onChange((p) => ({
                    ...p,
                    cameraMode: p.cameraMode === 'cruise' ? 'free' : 'cruise',
                  }))
                }
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  state.cameraMode === 'free'
                    ? 'bg-cyan-400/20 text-cyan-200 border-cyan-400/50'
                    : 'bg-slate-900 text-slate-300 border-slate-800'
                }`}
              >
                {state.cameraMode === 'free' ? '視点: 自由遊泳' : '視点: 自動クルーズ'}
              </button>
            </div>

            <SliderRow
              label="優美に泳ぐマンタの数 (Manta Rays)"
              valueText={`${state.mantaCount} 頭`}
              min={1}
              max={12}
              step={1}
              value={state.mantaCount}
              onChange={(v) =>
                onChange((p) => ({ ...p, mantaCount: Math.round(v) }))
              }
            />

            <SliderRow
              label="小魚の群れ・Boids群泳密度 (Schools of Fish)"
              valueText={`${state.boidsCount} 匹`}
              min={60}
              max={360}
              step={20}
              value={state.boidsCount}
              onChange={(v) =>
                onChange((p) => ({ ...p, boidsCount: Math.round(v) }))
              }
            />

            <SliderRow
              label="海面からの光の筋・コースティクス強度"
              valueText={`${Math.round(state.causticsIntensity * 100)} %`}
              min={0.1}
              max={1.0}
              step={0.05}
              value={state.causticsIntensity}
              onChange={(v) =>
                onChange((p) => ({ ...p, causticsIntensity: v }))
              }
            />

            <SliderRow
              label="1/f ゆらぎのケルプの森・サンゴ密度"
              valueText={`${Math.round(state.kelpDensity * 100)} %`}
              min={0.15}
              max={1.0}
              step={0.05}
              value={state.kelpDensity}
              onChange={(v) => onChange((p) => ({ ...p, kelpDensity: v }))}
            />
          </div>
        )}

        {(isBlackhole || isRaindrop || isAurora || isGalaxy || isAbyssal) && (
          <div className="space-y-1.5 pt-1">
            <span className="text-[11px] text-slate-400">
              3D描画クオリティ（iPad・スマホ負荷調整）
            </span>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
              {QUALITY_OPTIONS.map((q) => {
                const active = state.qualityLevel === q.value;
                return (
                  <button
                    key={q.value}
                    type="button"
                    onClick={() =>
                      onChange((p) => ({ ...p, qualityLevel: q.value }))
                    }
                    className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-slate-800 text-cyan-300 shadow-xs'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {q.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <hr className="border-slate-800/80" />

        {/* 2. Clock Typography, Ring & Glass Texture */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-200 font-semibold">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              <span>時計のフォント・ガラス質感</span>
            </span>
            <div className="flex items-center gap-1.5">
              {(isBlackhole || isRaindrop || isAurora || isGalaxy || isAbyssal) && (
                <button
                  type="button"
                  onClick={() =>
                    onChange((p) => ({
                      ...p,
                      showClockOverlay: !p.showClockOverlay,
                    }))
                  }
                  className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                    state.showClockOverlay
                      ? 'bg-cyan-400/15 text-cyan-300 border-cyan-400/40'
                      : 'bg-slate-900 text-slate-400 border-slate-800'
                  }`}
                >
                  {state.showClockOverlay ? '時計: 表示' : '時計: 非表示'}
                </button>
              )}
              <button
                type="button"
                onClick={() =>
                  onChange((p) => ({ ...p, showAnalogRing: !p.showAnalogRing }))
                }
                className={`px-2 py-1 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                  state.showAnalogRing
                    ? 'bg-amber-400/15 text-amber-300 border-amber-400/40'
                    : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
              >
                {state.showAnalogRing ? 'リング: ON' : 'リング: OFF'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
            {FONT_OPTIONS.map((opt) => {
              const active = state.clockFont === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    onChange((p) => ({ ...p, clockFont: opt.value }))
                  }
                  className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-800 text-amber-300 shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-slate-900 border border-slate-800">
            {POSITION_OPTIONS.map((opt) => {
              const active = state.clockPosition === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() =>
                    onChange((p) => ({ ...p, clockPosition: opt.value }))
                  }
                  className={`px-2 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-800 text-sky-300 shadow-xs'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  配置: {opt.label}
                </button>
              );
            })}
          </div>

          <SliderRow
            label="すりガラスの透明度 (Glass Frost)"
            valueText={`${Math.round(state.glassFrost * 100)} %`}
            min={0}
            max={0.8}
            step={0.04}
            value={state.glassFrost}
            onChange={(v) => onChange((p) => ({ ...p, glassFrost: v }))}
          />
        </div>

        <hr className="border-slate-800/80" />

        {/* 3. Soundscape & Spatial Reverb */}
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-1.5 text-slate-200 font-semibold">
              {isBlackhole ? (
                <Orbit className="w-3.5 h-3.5 text-amber-300" />
              ) : isRaindrop ? (
                <CloudRain className="w-3.5 h-3.5 text-amber-300" />
              ) : isAurora ? (
                <Wind className="w-3.5 h-3.5 text-emerald-400" />
              ) : isGalaxy ? (
                <Stars className="w-3.5 h-3.5 text-violet-400" />
              ) : isAbyssal ? (
                <Waves className="w-3.5 h-3.5 text-cyan-400" />
              ) : (
                <Flame className="w-3.5 h-3.5 text-amber-400" />
              )}
              <span>
                {isBlackhole
                  ? '光子球とホーキング放射のプリズム旋律 ＆ 重力波残響'
                  : isRaindrop
                  ? '水琴窟とカリンバの雨粒オルゴール ＆ 温室雨音'
                  : isAurora
                  ? 'グラスハープと氷風鈴の鼓動旋律 ＆ 極夜残響'
                  : isGalaxy
                  ? '星屑オルゴール旋律 ＆ 星雲リバーブ'
                  : isAbyssal
                  ? '深海の水音・気泡メロディ ＆ 空間残響'
                  : '焚き火の温度感 ＆ 深海リバーブ（残響）'}
              </span>
            </span>
          </div>

          {isBlackhole ? (
            <>
              <SliderRow
                label="光子球とホーキング放射が奏でるプリズムメロディの量"
                valueText={`${Math.round((state.blackholeSingularityMelody ?? 0.88) * 100)} %`}
                min={0.1}
                max={1.0}
                step={0.05}
                value={state.blackholeSingularityMelody ?? 0.88}
                onChange={(v) =>
                  onChange((p) => ({ ...p, blackholeSingularityMelody: v }))
                }
              />

              <SliderRow
                label="1/f 事象の地平線の時空潮汐音（0%で背景音オフ・メロディのみ）"
                valueText={`${Math.round((state.blackholeGravWave ?? 0.24) * 100)} %`}
                min={0.0}
                max={1.0}
                step={0.04}
                value={state.blackholeGravWave ?? 0.24}
                onChange={(v) =>
                  onChange((p) => ({ ...p, blackholeGravWave: v }))
                }
              />
            </>
          ) : isRaindrop ? (
            <>
              <SliderRow
                label="水琴窟とカリンバが奏でる雨粒メロディの量"
                valueText={`${Math.round((state.raindropKalimbaMelody ?? 0.86) * 100)} %`}
                min={0.1}
                max={1.0}
                step={0.05}
                value={state.raindropKalimbaMelody ?? 0.86}
                onChange={(v) =>
                  onChange((p) => ({ ...p, raindropKalimbaMelody: v }))
                }
              />

              <SliderRow
                label="1/f ガラス屋根を打つ雨音（0%で雨音オフ・オルゴールのみ）"
                valueText={`${Math.round((state.raindropShowerIntensity ?? 0.32) * 100)} %`}
                min={0.0}
                max={1.0}
                step={0.04}
                value={state.raindropShowerIntensity ?? 0.32}
                onChange={(v) =>
                  onChange((p) => ({ ...p, raindropShowerIntensity: v }))
                }
              />
            </>
          ) : isAurora ? (
            <>
              <SliderRow
                label="グラスハープと氷結晶が歌うメロディの量"
                valueText={`${Math.round((state.auroraHarpMelody ?? 0.85) * 100)} %`}
                min={0.1}
                max={1.0}
                step={0.05}
                value={state.auroraHarpMelody ?? 0.85}
                onChange={(v) =>
                  onChange((p) => ({ ...p, auroraHarpMelody: v }))
                }
              />

              <SliderRow
                label="1/f 極夜の風のそよぎ（0%で風音オフ・氷ハープのみ）"
                valueText={`${Math.round((state.auroraWindBreeze ?? 0.28) * 100)} %`}
                min={0.0}
                max={1.0}
                step={0.04}
                value={state.auroraWindBreeze ?? 0.28}
                onChange={(v) =>
                  onChange((p) => ({ ...p, auroraWindBreeze: v }))
                }
              />
            </>
          ) : isGalaxy ? (
            <>
              <SliderRow
                label="星屑が歌うメロディの量（星座オルゴール頻度）"
                valueText={`${Math.round(state.galaxyShimmer * 100)} %`}
                min={0.1}
                max={1.0}
                step={0.05}
                value={state.galaxyShimmer}
                onChange={(v) =>
                  onChange((p) => ({ ...p, galaxyShimmer: v }))
                }
              />

              <SliderRow
                label="背景の星雲音（ぶーんという低音・0%で完全オフ）"
                valueText={`${Math.round((state.galaxyNebulaDrone ?? 0.12) * 100)} %`}
                min={0.0}
                max={1.0}
                step={0.04}
                value={state.galaxyNebulaDrone ?? 0.12}
                onChange={(v) =>
                  onChange((p) => ({ ...p, galaxyNebulaDrone: v }))
                }
              />
            </>
          ) : isAbyssal ? (
            <SliderRow
              label="水深トーン（浅瀬の泡きらめき ↔ 深層海溝の響き）"
              valueText={`${Math.round(state.abyssalDepthTone * 100)} %`}
              min={0.1}
              max={1.0}
              step={0.05}
              value={state.abyssalDepthTone}
              onChange={(v) =>
                onChange((p) => ({ ...p, abyssalDepthTone: v }))
              }
            />
          ) : (
            <SliderRow
              label="焚き火の温度感（熾火 ↔ パチパチ薪火）"
              valueText={`${Math.round(state.bonfireWarmth * 100)} %`}
              min={0.1}
              max={1.0}
              step={0.05}
              value={state.bonfireWarmth}
              onChange={(v) => onChange((p) => ({ ...p, bonfireWarmth: v }))}
            />
          )}

          <SliderRow
            label="空間リバーブ・残響の深さ (e-Reverb)"
            valueText={`${Math.round(state.reverbDepth * 100)} %`}
            min={0.0}
            max={0.95}
            step={0.05}
            value={state.reverbDepth}
            onChange={(v) => onChange((p) => ({ ...p, reverbDepth: v }))}
          />

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={() => {
                soundEngine.unlockAudio();
                if (!state.autoChime) soundEngine.playClockBell(true, false);
                onChange((p) => ({
                  ...p,
                  soundEnabled: true,
                  autoChime: !p.autoChime,
                }));
              }}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                state.autoChime
                  ? 'bg-sky-500/15 text-sky-300 border-sky-400/50'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-sky-400" />
              <span>{state.autoChime ? '毎分チャイム: ON' : '毎分チャイム: OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                soundEngine.unlockAudio();
                onChange((p) => ({
                  ...p,
                  soundEnabled: true,
                  harmonicDrone: !p.harmonicDrone,
                }));
              }}
              className={`flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                state.harmonicDrone
                  ? 'bg-amber-400/15 text-amber-300 border-amber-400/50'
                  : 'bg-slate-900 text-slate-400 border-slate-800'
              }`}
            >
              <span>{state.harmonicDrone ? '2.718秒共鳴: ON' : '2.718秒共鳴: OFF'}</span>
            </button>
          </div>
        </div>

        <hr className="border-slate-800/80" />

        {/* 4. 27:18 (e = 2.718) Focus Timer */}
        <div className="flex items-center justify-between gap-2 bg-slate-900/90 border border-slate-800 rounded-xl px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-xs">
            <Timer className="w-4 h-4 text-sky-400 shrink-0" />
            <div>
              <div className="font-semibold text-slate-200">27分18秒 (2.718) タイマー</div>
              <div className="text-[11px] text-slate-400">完了時に5音の倍音アルペジオが鳴ります</div>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              soundEngine.unlockAudio();
              onChange((p) => ({
                ...p,
                timerActive: !p.timerActive,
                timerRemainingSec: NAPIER_TIMER_SECONDS,
                timerTotalSec: NAPIER_TIMER_SECONDS,
              }));
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              state.timerActive
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40'
                : 'bg-sky-400 text-slate-950 hover:bg-sky-300'
            }`}
          >
            {state.timerActive ? '停止' : '27:18 開始'}
          </button>
        </div>

        <hr className="border-slate-800/80" />

        {/* 5. Color Palettes */}
        <div className="space-y-2">
          <span className="text-xs text-slate-300 font-medium">色彩パレット</span>
          <div className="grid grid-cols-2 gap-1.5">
            {COLOR_PALETTES.map((pal) => {
              const active = pal.id === state.paletteId;
              return (
                <button
                  key={pal.id}
                  type="button"
                  onClick={() => onChange((prev) => ({ ...prev, paletteId: pal.id }))}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-800 text-slate-100 border-cyan-400/60'
                      : 'bg-slate-900/70 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{
                      background: `linear-gradient(135deg, ${pal.primary}, ${pal.secondary})`,
                    }}
                  />
                  <span className="truncate">{pal.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        <hr className="border-slate-800/80" />

        {/* 6. Sumie's Logarithmic Spiral & Anti-Gravity Parameters */}
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-semibold text-slate-200">
              対数螺旋と反重力パラメータ
            </h3>
            <button
              type="button"
              onClick={() =>
                onChange((p) => ({
                  ...p,
                  ...SUMIE_GOLDEN_PRESET,
                  ...(p.sceneMode === 'blackhole'
                    ? SUMIE_BLACKHOLE_PRESET
                    : p.sceneMode === 'raindrop'
                    ? SUMIE_RAINDROP_PRESET
                    : p.sceneMode === 'aurora'
                    ? SUMIE_AURORA_PRESET
                    : p.sceneMode === 'galaxy'
                    ? SUMIE_GALAXY_PRESET
                    : SUMIE_BONFIRE_PRESET),
                  sceneMode: p.sceneMode,
                  paletteId:
                    p.sceneMode === 'blackhole'
                      ? 'singularity_horizon'
                      : p.sceneMode === 'raindrop'
                      ? 'raindrop_terrarium'
                      : p.sceneMode === 'aurora'
                      ? 'aurora_sanctuary'
                      : p.sceneMode === 'galaxy'
                      ? 'stardust_galaxy'
                      : p.sceneMode === 'abyssal'
                      ? 'abyssal_garden'
                      : 'napier_gold',
                  blackholeSound: p.blackholeSound,
                  raindropSound: p.raindropSound,
                  auroraSound: p.auroraSound,
                  bonfireSound: p.bonfireSound,
                  abyssalSound: p.abyssalSound,
                  galaxySound: p.galaxySound,
                }))
              }
              className="text-[11px] font-mono text-amber-300 hover:text-amber-200 underline underline-offset-4 cursor-pointer whitespace-nowrap"
            >
              {isBlackhole
                ? '事象の地平線初期設定に戻す'
                : isRaindrop
                ? '琥珀雨の温室初期設定に戻す'
                : isAurora
                ? '極夜オーロラ初期設定に戻す'
                : isGalaxy
                ? 'Sumie銀河設定 (b=0.320·0.4G) に戻す'
                : 'Sumie黄金設定 (b=0.125·0.85G) に戻す'}
            </button>
          </div>

          <SliderRow
            label="対数螺旋の成長指数 (b)"
            valueText={`${state.spiralExponent.toFixed(3)}`}
            min={0.08}
            max={0.32}
            step={0.005}
            value={state.spiralExponent}
            onChange={(v) => onChange((p) => ({ ...p, spiralExponent: v }))}
          />

          <SliderRow
            label="反重力リフト・浮遊速度 (Anti-Gravity)"
            valueText={`${state.antiGravityLift.toFixed(3)} G`}
            min={0.4}
            max={2.718}
            step={0.05}
            value={state.antiGravityLift}
            onChange={(v) => onChange((p) => ({ ...p, antiGravityLift: v }))}
          />

          {isBonfire && (
            <>
              <SliderRow
                label="深層フィラメント結合距離"
                valueText={`${state.filamentWeb} px`}
                min={0}
                max={150}
                step={5}
                value={state.filamentWeb}
                onChange={(v) => onChange((p) => ({ ...p, filamentWeb: v }))}
              />

              <SliderRow
                label="粒子グレイン質感強度"
                valueText={`${Math.round(state.tactileGrain * 100)} %`}
                min={0}
                max={1.0}
                step={0.05}
                value={state.tactileGrain}
                onChange={(v) => onChange((p) => ({ ...p, tactileGrain: v }))}
              />
            </>
          )}
        </div>
      </div>

      {/* Bottom Export & Reset Actions */}
      <div className="pt-4 mt-5 border-t border-slate-800 grid grid-cols-3 gap-2">
        <button
          type="button"
          onClick={onResetCanvas}
          className="flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>再描画</span>
        </button>

        <button
          type="button"
          onClick={onSavePng}
          className="flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium bg-slate-900 text-slate-200 hover:bg-slate-800 border border-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ImageDown className="w-3.5 h-3.5" />
          <span>PNG保存</span>
        </button>

        <button
          type="button"
          onClick={onOpenHtmlModal}
          className="flex items-center justify-center gap-1 px-2.5 py-2 rounded-lg text-xs font-medium bg-slate-900 text-sky-300 hover:bg-slate-800 border border-sky-500/30 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Code2 className="w-3.5 h-3.5" />
          <span>HTML表示</span>
        </button>
      </div>
    </aside>
  );
};

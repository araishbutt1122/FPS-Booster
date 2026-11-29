import {
  AiGameAnalysis,
  BoosterRankTier,
  FPSMode,
  GameItem,
  OptimizationProfileMode,
  SensitivityPreset,
} from '../types.ts';

/**
 * AI Game Detector Engine
 * Automatically identifies any installed game (worldwide APKs included) from package signatures,
 * engine hints, and category tags, then calculates hardware-honest optimal settings.
 */
export function analyzeGameWithAi(
  game: GameItem,
  maxHardwareHz: number = 120,
  totalRamGb: number = 6
): AiGameAnalysis {
  const signature = `${game.packageName} ${game.name} ${game.genre || ''} ${game.category || ''}`.toLowerCase();
  const can120 = maxHardwareHz >= 120;
  const can90 = maxHardwareHz >= 90;

  if (
    signature.includes('freefire') ||
    signature.includes('dts.') ||
    signature.includes('callofduty') ||
    signature.includes('standoff') ||
    signature.includes('newspike') ||
    signature.includes('bloodstrike') ||
    signature.includes('criticalops') ||
    signature.includes('valorant')
  ) {
    const fps: FPSMode = can120 ? '120' : can90 ? '90' : '60';
    return {
      detectedGenre: 'Fast Competitive Shooter',
      demandTier: 'COMPETITIVE_HZ',
      recommendedFps: fps,
      recommendedProfile: can120 ? 'EXTREME_MODE' : 'PERFORMANCE_MODE',
      cpuPriority: 'ADPF Big-Core Lock',
      gpuMode: 'Vulkan Low-Latency Shader',
      reason: `High-reflex shooter detected — ${fps} FPS + Zero Lag + 20ms route guard applied.`,
    };
  }

  if (
    signature.includes('tencent.ig') ||
    signature.includes('pubg') ||
    signature.includes('imobile') ||
    signature.includes('bgmi') ||
    signature.includes('warzone') ||
    signature.includes('fortnite') ||
    signature.includes('arena') ||
    signature.includes('breakout') ||
    signature.includes('apex')
  ) {
    const fps: FPSMode = can90 ? '90' : '60';
    return {
      detectedGenre: 'Heavy Battle Royale 3D',
      demandTier: 'ULTRA_3D',
      recommendedFps: fps,
      recommendedProfile: totalRamGb >= 6 ? 'PERFORMANCE_MODE' : 'SMART_BOOST',
      cpuPriority: 'Sustained Thermal Balance',
      gpuMode: 'Balanced Frame Pacing',
      reason: `Large-map 3D shooter detected — ${fps} FPS locked to avoid thermal frame drops.`,
    };
  }

  if (
    signature.includes('mobile.legends') ||
    signature.includes('sgame') ||
    signature.includes('wildrift') ||
    signature.includes('aov') ||
    signature.includes('moba') ||
    signature.includes('honor')
  ) {
    const fps: FPSMode = can120 ? '120' : can90 ? '90' : '60';
    return {
      detectedGenre: '5v5 MOBA Arena',
      demandTier: 'COMPETITIVE_HZ',
      recommendedFps: fps,
      recommendedProfile: 'SMART_BOOST',
      cpuPriority: 'Teamfight Burst Guard',
      gpuMode: 'Stable 120Hz Refresh',
      reason: `MOBA skill-shot title detected — jitter reduction & ${fps} FPS responsiveness active.`,
    };
  }

  if (
    signature.includes('genshin') ||
    signature.includes('mihoyo') ||
    signature.includes('hoyoverse') ||
    signature.includes('hkrpg') ||
    signature.includes('wuthering') ||
    signature.includes('kurogame') ||
    signature.includes('rpg')
  ) {
    return {
      detectedGenre: 'Open-World Heavy RPG',
      demandTier: 'ULTRA_3D',
      recommendedFps: '60',
      recommendedProfile: 'BALANCED_MODE',
      cpuPriority: 'Thermal-Aware Pacing',
      gpuMode: 'Shader Cache Priority',
      reason: 'High GPU-load open world detected — 60 FPS rock-solid thermal stability selected.',
    };
  }

  if (
    signature.includes('asphalt') ||
    signature.includes('carx') ||
    signature.includes('racing') ||
    signature.includes('needforspeed') ||
    signature.includes('kart') ||
    signature.includes('fifa') ||
    signature.includes('pesam') ||
    signature.includes('football')
  ) {
    const fps: FPSMode = can90 ? '90' : '60';
    return {
      detectedGenre: signature.includes('racing') || signature.includes('asphalt') || signature.includes('carx') ? 'High-Speed Racing' : 'Competitive Sports',
      demandTier: 'COMPETITIVE_HZ',
      recommendedFps: fps,
      recommendedProfile: 'PERFORMANCE_MODE',
      cpuPriority: 'Motion Frame Lock',
      gpuMode: 'Smooth Motion Pipeline',
      reason: `Fast-motion physics title — ${fps} FPS + zero-stutter frame pacing engaged.`,
    };
  }

  if (
    signature.includes('roblox') ||
    signature.includes('minecraft') ||
    signature.includes('mojang') ||
    signature.includes('supercell') ||
    signature.includes('brawl') ||
    signature.includes('clash')
  ) {
    const fps: FPSMode = can90 ? '90' : '60';
    return {
      detectedGenre: 'Sandbox / Real-Time Strategy',
      demandTier: 'BALANCED',
      recommendedFps: fps,
      recommendedProfile: 'SMART_BOOST',
      cpuPriority: 'Smart Adaptive Threading',
      gpuMode: 'Battery-Friendly Smooth',
      reason: `Adaptive sandbox/arena engine — balanced ${fps} FPS with cool thermals.`,
    };
  }

  // Generic unknown game installed from anywhere in the world
  const fallbackFps: FPSMode = can90 && totalRamGb >= 6 ? '90' : '60';
  return {
    detectedGenre: game.genre || game.category || 'Universal Android Game',
    demandTier: 'BALANCED',
    recommendedFps: fallbackFps,
    recommendedProfile: 'SMART_BOOST',
    cpuPriority: 'AI Auto-Adaptive Core',
    gpuMode: 'Smart Frame Pacing',
    reason: `AI Auto-Detected game package (${game.packageName}) — tuned to ${fallbackFps} FPS.`,
  };
}

/**
 * Auto Sensitivity Suggester
 * Tailors sensitivity profiles per game and screen DPI / refresh rate.
 */
export function generateAutoSensitivity(
  game: GameItem,
  densityDpi: number = 420,
  maxHardwareHz: number = 90
): SensitivityPreset {
  const sig = `${game.packageName} ${game.name} ${game.genre || ''}`.toLowerCase();
  const dpiFactor = densityDpi >= 480 ? 1.05 : densityDpi <= 320 ? 0.94 : 1.0;
  const hzBoost = maxHardwareHz >= 120 ? 4 : maxHardwareHz >= 90 ? 2 : 0;

  const clamp200 = (n: number) => Math.max(25, Math.min(200, Math.round(n * dpiFactor + hzBoost)));
  const clamp100 = (n: number) => Math.max(15, Math.min(100, Math.round(n * dpiFactor + hzBoost)));

  if (sig.includes('freefire') || sig.includes('dts.')) {
    return {
      gamePackage: game.packageName,
      gameName: game.name,
      genre: 'Free Fire Headshot Tuning (Scale 0–200)',
      dpiBase: densityDpi,
      general: clamp200(184),
      redDot: clamp200(168),
      scope2x: clamp200(154),
      scope4x: clamp200(138),
      sniperScope: clamp200(96),
      freeLook: clamp200(145),
      gyroscope: 0,
      touchResponseHz: maxHardwareHz >= 120 ? 240 : 180,
      tip: 'Drag upward smoothly on Red Dot for crisp headshots without overshooting.',
    };
  }

  if (sig.includes('tencent.ig') || sig.includes('pubg') || sig.includes('imobile') || sig.includes('bgmi')) {
    return {
      gamePackage: game.packageName,
      gameName: game.name,
      genre: 'PUBG / BGMI Zero-Recoil (Camera + ADS)',
      dpiBase: densityDpi,
      general: clamp200(118),
      redDot: clamp100(56),
      scope2x: clamp100(38),
      scope4x: clamp100(24),
      sniperScope: clamp100(14),
      freeLook: clamp200(125),
      gyroscope: clamp200(280 > 200 ? 195 : 190),
      touchResponseHz: maxHardwareHz >= 90 ? 240 : 180,
      tip: 'Use 4x ADS ~24% + Gyro ON for laser-steady M416 mid-range sprays.',
    };
  }

  if (sig.includes('callofduty') || sig.includes('standoff') || sig.includes('newspike') || sig.includes('warzone')) {
    return {
      gamePackage: game.packageName,
      gameName: game.name,
      genre: 'Tactical FPS Snap-Aim',
      dpiBase: densityDpi,
      general: clamp200(132),
      redDot: clamp100(74),
      scope2x: clamp100(58),
      scope4x: clamp100(42),
      sniperScope: clamp100(34),
      freeLook: clamp200(110),
      gyroscope: clamp200(140),
      touchResponseHz: maxHardwareHz >= 120 ? 240 : 180,
      tip: 'Fixed Speed acceleration recommended for consistent flick shots.',
    };
  }

  return {
    gamePackage: game.packageName,
    gameName: game.name,
    genre: `${game.genre || game.category || 'Action'} Balanced Touch`,
    dpiBase: densityDpi,
    general: clamp200(120),
    redDot: clamp100(65),
    scope2x: clamp100(50),
    scope4x: clamp100(38),
    sniperScope: clamp100(28),
    freeLook: clamp200(105),
    gyroscope: clamp200(110),
    touchResponseHz: maxHardwareHz >= 90 ? 180 : 120,
    tip: `Auto-scaled to your ${densityDpi} DPI display & ${maxHardwareHz}Hz refresh rate.`,
  };
}

export const RANK_THRESHOLDS: Array<{ rank: BoosterRankTier; minXp: number; badgeColor: string }> = [
  { rank: 'Rookie', minXp: 0, badgeColor: '#94a3b8' },
  { rank: 'Bronze', minXp: 150, badgeColor: '#cd7f32' },
  { rank: 'Silver', minXp: 400, badgeColor: '#cbd5e1' },
  { rank: 'Gold', minXp: 800, badgeColor: '#facc15' },
  { rank: 'Platinum', minXp: 1400, badgeColor: '#22d3ee' },
  { rank: 'Diamond', minXp: 2200, badgeColor: '#60a5fa' },
  { rank: 'Heroic', minXp: 3500, badgeColor: '#fb7185' },
  { rank: 'Grandmaster', minXp: 5500, badgeColor: '#c084fc' },
  { rank: 'Apex Legend', minXp: 8500, badgeColor: '#34d399' },
];

export function computeLevelAndRank(xp: number): {
  level: number;
  rank: BoosterRankTier;
  badgeColor: string;
  currentLevelFloorXp: number;
  nextLevelXp: number;
  progressPct: number;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  const level = Math.max(1, Math.floor(safeXp / 120) + 1);
  const currentLevelFloorXp = (level - 1) * 120;
  const nextLevelXp = level * 120;
  const progressPct = Math.min(100, Math.round(((safeXp - currentLevelFloorXp) / 120) * 100));

  let matched = RANK_THRESHOLDS[0];
  for (const t of RANK_THRESHOLDS) {
    if (safeXp >= t.minXp) {
      matched = t;
    }
  }
  return {
    level,
    rank: matched.rank,
    badgeColor: matched.badgeColor,
    currentLevelFloorXp,
    nextLevelXp,
    progressPct,
  };
}

export const PRESET_GAMER_AVATARS: Array<{ id: string; label: string; url: string }> = [
  { id: 'cyber_knight', label: 'Cyber Hero', url: '/assets/anime_hero.png' },
  { id: 'tactical_ops', label: 'Tactical Ops', url: '/assets/soldier_banner.png' },
  { id: 'neon_striker', label: 'Neon Striker', url: '/assets/character_home.png' },
];

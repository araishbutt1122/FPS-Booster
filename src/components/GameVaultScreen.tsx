import React, { useMemo, useState } from 'react';
import {
  Sparkles,
  Gamepad2,
  Play,
  Star,
  Sliders,
  Search,
  RefreshCw,
  Copy,
  Check,
  X,
  Cpu,
  Zap,
  ShieldCheck,
  Crosshair,
} from 'lucide-react';
import { useBooster } from '../context/BoosterContext.tsx';
import { GameItem } from '../types.ts';
import { analyzeGameWithAi, generateAutoSensitivity } from '../utils/aiGameDetector.ts';
import { sound } from '../utils/audio.ts';
import { haptics } from '../utils/haptics.ts';
import { RealAppIcon } from './AppIcons.tsx';

export const GameVaultScreen: React.FC = () => {
  const {
    state,
    appsList,
    gamesList,
    firewallState,
    favoriteGamePackages,
    recentGamePackages,
    toggleFavoriteGame,
    toggleBlockByPackage,
    toggleAllGamesBlock,
    resetGameBlockRules,
    launchGameWithAutoBoost,
    refreshInstalledPackages,
    isRefreshingPackages,
    runAiAutoTuneAll,
    getGamePingMs,
    getGameProfile,
    updatePerGameProfile,
    displayInfo,
    setSnackBarMessage,
  } = useBooster();

  const [searchQuery, setSearchQuery] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'blocked' | 'allowed' | 'favorites' | 'recent'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sensitivityGame, setSensitivityGame] = useState<GameItem | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  const installedPool = useMemo(
    () => gamesList.filter((g) => Boolean(g.isInstalled) && Boolean(g.iconDataUrl)),
    [gamesList]
  );

  const blockedPkgSet = useMemo(() => {
    const s = new Set<string>();
    for (const a of appsList) {
      if (a.isBlocked && a.packageName !== firewallState.protectedGamePkg) {
        s.add(a.packageName);
      }
    }
    return s;
  }, [appsList, firewallState.protectedGamePkg]);

  const blockedCount = useMemo(
    () => installedPool.filter((g) => blockedPkgSet.has(g.packageName)).length,
    [installedPool, blockedPkgSet]
  );
  const allowedCount = installedPool.length - blockedCount;

  const availableCategories = useMemo(() => {
    const cats = new Set<string>(['All']);
    for (const g of installedPool) {
      if (g.category && g.category.trim()) cats.add(g.category.trim());
    }
    return Array.from(cats);
  }, [installedPool]);

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return installedPool
      .filter((g) => {
        const isBlocked = blockedPkgSet.has(g.packageName);
        if (filterMode === 'blocked' && !isBlocked) return false;
        if (filterMode === 'allowed' && isBlocked) return false;
        if (filterMode === 'favorites' && !favoriteGamePackages.includes(g.packageName)) {
          return false;
        }
        if (filterMode === 'recent' && !recentGamePackages.includes(g.packageName)) {
          return false;
        }
        if (
          selectedCategory !== 'All' &&
          (g.category || 'Games').toLowerCase() !== selectedCategory.toLowerCase()
        ) {
          return false;
        }
        if (!q) return true;
        return (
          g.name.toLowerCase().includes(q) ||
          g.packageName.toLowerCase().includes(q) ||
          (g.genre || '').toLowerCase().includes(q) ||
          (g.category || '').toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const aFav = favoriteGamePackages.includes(a.packageName) ? 1 : 0;
        const bFav = favoriteGamePackages.includes(b.packageName) ? 1 : 0;
        if (aFav !== bFav) return bFav - aFav;
        return (b.lastPlayedAt || 0) - (a.lastPlayedAt || 0);
      });
  }, [
    installedPool,
    blockedPkgSet,
    searchQuery,
    filterMode,
    selectedCategory,
    favoriteGamePackages,
    recentGamePackages,
  ]);

  const activeSensPreset = useMemo(() => {
    if (!sensitivityGame) return null;
    return generateAutoSensitivity(
      sensitivityGame,
      displayInfo.densityDpi || 420,
      state.maxHardwareHz || 90
    );
  }, [sensitivityGame, displayInfo.densityDpi, state.maxHardwareHz]);

  const handleCopySensitivity = async () => {
    if (!activeSensPreset) return;
    const text = `${activeSensPreset.gameName} (${activeSensPreset.dpiBase} DPI / ${state.maxHardwareHz}Hz) -> General: ${activeSensPreset.general}, Red Dot: ${activeSensPreset.redDot}, 2x: ${activeSensPreset.scope2x}, 4x: ${activeSensPreset.scope4x}, Sniper: ${activeSensPreset.sniperScope}, FreeLook: ${activeSensPreset.freeLook}, Gyro: ${activeSensPreset.gyroscope}`;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      }
      haptics.success();
      sound.playSuccess();
      setCopiedKey(true);
      setSnackBarMessage(`Copied Sensitivity for ${activeSensPreset.gameName}`);
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {
      setSnackBarMessage('Sensitivity Ready to Apply');
    }
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 pb-6 pt-1 space-y-3.5">
      {/* Header Banner: Game Vault + AI Game Detector */}
      <div className="rounded-3xl bg-gradient-to-br from-[#081a3f] via-[#06122c] to-[#040a1a] border border-cyan-500/45 p-4 shadow-xl space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-cyan-500/20 border border-cyan-400/60 flex items-center justify-center text-cyan-300 shrink-0">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-orbitron font-black text-sm text-white uppercase tracking-wide truncate">
                Game Space &amp; Vault
              </h2>
              <p className="text-[10px] font-mono text-cyan-300/90 truncate tabular-nums">
                {installedPool.length} Installed Games · {allowedCount} Allowed · {blockedCount} Blocked
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isRefreshingPackages}
            onClick={() => {
              haptics.impactLight();
              sound.playClick();
              refreshInstalledPackages();
            }}
            className="px-2.5 py-1.5 rounded-xl bg-cyan-950/90 border border-cyan-700/70 hover:border-cyan-400 text-cyan-200 text-[10px] font-mono font-bold flex items-center space-x-1 cursor-pointer shrink-0 disabled:opacity-60"
          >
            <RefreshCw className={`w-3 h-3 ${isRefreshingPackages ? 'animate-spin' : ''}`} />
            <span>Scan</span>
          </button>
        </div>

        {/* AI Game Detector Global Auto-Tune CTA */}
        <button
          type="button"
          onClick={() => {
            runAiAutoTuneAll();
          }}
          className="w-full min-h-[44px] py-2.5 px-3 rounded-2xl bg-gradient-to-r from-emerald-500/25 via-cyan-500/25 to-blue-500/25 border border-emerald-400/65 hover:border-emerald-300 text-emerald-200 font-orbitron font-bold text-xs uppercase tracking-wider flex items-center justify-center space-x-2 cursor-pointer shadow-md"
        >
          <Sparkles className="w-4 h-4 text-emerald-300" />
          <span>AI Game Detector: Auto-Tune All ({state.maxHardwareHz}Hz)</span>
        </button>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search installed games..."
            aria-label="Search installed games"
            className="w-full bg-[#030917] border border-cyan-900/70 rounded-xl pl-8 pr-8 py-2 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear game search"
              className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Category / Genre Pills */}
        {availableCategories.length > 2 && (
          <div className="flex items-center space-x-1.5 overflow-x-auto pb-0.5">
            {availableCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  haptics.selection();
                  setSelectedCategory(cat);
                }}
                className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono font-bold whitespace-nowrap cursor-pointer shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-cyan-500 text-black border-cyan-300'
                    : 'bg-[#030917] text-slate-300 border-slate-800 hover:border-cyan-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}

        {/* Unified Filter Tabs: All / Allowed / Blocked / Favs / Recent */}
        <div className="grid grid-cols-5 gap-1 bg-[#030917] border border-cyan-900/70 rounded-xl p-1 text-[10px] font-mono font-bold">
          {(
            [
              { id: 'all', label: `All (${installedPool.length})` },
              { id: 'allowed', label: `Allow (${allowedCount})` },
              { id: 'blocked', label: `Block (${blockedCount})` },
              { id: 'favorites', label: `Favs (${favoriteGamePackages.length})` },
              { id: 'recent', label: `Rec (${recentGamePackages.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                haptics.selection();
                sound.playClick();
                setFilterMode(tab.id);
              }}
              className={`py-1.5 px-1 rounded-lg truncate cursor-pointer tabular-nums ${
                filterMode === tab.id
                  ? tab.id === 'blocked'
                    ? 'bg-red-500 text-white'
                    : tab.id === 'allowed'
                    ? 'bg-emerald-500 text-black'
                    : 'bg-cyan-500 text-black'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Select All / Deselect All / Reset Controls matching Blocker UI */}
        <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
          <span className="text-[11px] font-orbitron font-semibold text-slate-200 tabular-nums">
            Game Firewall Rules ({blockedCount}/{installedPool.length} Blocked)
          </span>
          <div className="flex items-center space-x-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleAllGamesBlock(true)}
              className="px-2 py-1 rounded-lg bg-red-950/70 border border-red-500/50 text-red-300 hover:bg-red-900/80 font-mono text-[10px] font-bold cursor-pointer"
            >
              Select All
            </button>
            <button
              type="button"
              onClick={() => toggleAllGamesBlock(false)}
              className="px-2 py-1 rounded-lg bg-emerald-950/70 border border-emerald-500/50 text-emerald-300 hover:bg-emerald-900/80 font-mono text-[10px] font-bold cursor-pointer"
            >
              Deselect All
            </button>
            <button
              type="button"
              onClick={() => resetGameBlockRules()}
              className="px-2 py-1 rounded-lg bg-slate-800 border border-slate-600 text-slate-200 hover:bg-slate-700 font-mono text-[10px] font-bold cursor-pointer"
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Installed Games List with ALLOW/BLOCK Toggle + AI Profile + Sensitivity + Boost & Open */}
      {filteredGames.length === 0 ? (
        <div className="rounded-2xl bg-[#071129]/90 border border-cyan-900/50 p-6 text-center space-y-2">
          <Gamepad2 className="w-8 h-8 text-cyan-400 mx-auto opacity-80" />
          <p className="font-orbitron font-bold text-xs text-white">No Matching Games Found</p>
          <p className="text-[11px] font-mono text-slate-400">
            Tap Scan to refresh installed games from PackageManager.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredGames.map((game) => {
            const isFav = favoriteGamePackages.includes(game.packageName);
            const isProtected = firewallState.protectedGamePkg === game.packageName;
            const isBlocked = !isProtected && blockedPkgSet.has(game.packageName);
            const isAllowed = !isBlocked;
            const prof = getGameProfile(game);
            const ai = analyzeGameWithAi(game, state.maxHardwareHz || 120, state.totalRamGb || 6);
            const livePing = getGamePingMs(game.packageName);

            return (
              <div
                key={game.id}
                className="rounded-2xl bg-[#071129]/95 border border-cyan-900/60 hover:border-cyan-500/55 p-3 space-y-2.5 shadow-lg transition-colors"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center space-x-2.5 min-w-0 flex-1">
                    <RealAppIcon
                      name={game.name}
                      packageName={game.packageName}
                      iconName={game.name}
                      iconDataUrl={game.iconDataUrl}
                      size={44}
                      isGame
                    />

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center flex-wrap gap-1.5">
                        <h3 className="font-orbitron font-bold text-xs text-white truncate">
                          {game.name}
                        </h3>
                        <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-950/90 border border-emerald-500/40 text-emerald-300 shrink-0 tabular-nums">
                          {prof.targetFps} FPS
                        </span>
                        {isProtected ? (
                          <span className="text-[9px] bg-cyan-950/90 text-cyan-300 border border-cyan-400/60 px-1.5 py-0.5 rounded font-mono font-bold shrink-0">
                            PROTECTED
                          </span>
                        ) : isAllowed ? (
                          <span className="text-[9px] bg-emerald-950/90 text-emerald-400 border border-emerald-500/50 px-1.5 py-0.5 rounded font-mono font-bold shrink-0">
                            ALLOWED
                          </span>
                        ) : (
                          <span className="text-[9px] bg-red-950/90 text-red-400 border border-red-500/60 px-1.5 py-0.5 rounded font-mono font-bold shrink-0">
                            BLOCKED
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] font-mono text-cyan-300/90 truncate mt-0.5">
                        AI: {ai.detectedGenre} · {livePing > 0 ? `${livePing}ms` : 'Direct DNS'}
                      </p>
                      <p className="text-[9px] font-mono text-slate-400 truncate">
                        {ai.cpuPriority} · {ai.gpuMode}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-1.5 shrink-0">
                    {/* Unified ALLOW / BLOCK Switch matching BlockAppsScreen */}
                    <button
                      type="button"
                      onClick={() => toggleBlockByPackage(game.packageName)}
                      aria-label={`${game.name} ${isAllowed ? 'Allowed' : 'Blocked'}`}
                      className={`w-11 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
                        isAllowed
                          ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]'
                          : 'bg-red-600/80 border border-red-400/50'
                      }`}
                    >
                      <div
                        className={`w-5 h-5 rounded-full bg-white transition-transform shadow-sm ${
                          isAllowed ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </button>

                    <button
                      type="button"
                      aria-label={isFav ? 'Remove from favorites' : 'Mark favorite'}
                      onClick={() => toggleFavoriteGame(game.packageName)}
                      className={`p-2 rounded-xl border shrink-0 cursor-pointer ${
                        isFav
                          ? 'bg-amber-950/70 border-amber-400/70 text-amber-300'
                          : 'bg-[#040b1d] border-slate-800 text-slate-500 hover:text-amber-300'
                      }`}
                    >
                      <Star className={`w-4 h-4 ${isFav ? 'fill-amber-300' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Quick Actions: AI Apply + Sensitivity + Boost & Open */}
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      haptics.selection();
                      updatePerGameProfile(game.packageName, {
                        targetFps: ai.recommendedFps,
                        profileMode: ai.recommendedProfile,
                        firewallPreset: 'esports_strict',
                      });
                    }}
                    className="min-h-[40px] py-2 px-2 rounded-xl bg-[#040c1f] border border-cyan-800/70 hover:border-cyan-400 text-cyan-200 text-[10px] font-mono font-bold flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Cpu className="w-3 h-3 text-cyan-400 shrink-0" />
                    <span className="truncate">AI Tune</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      haptics.selection();
                      sound.playClick();
                      setSensitivityGame(game);
                    }}
                    className="min-h-[40px] py-2 px-2 rounded-xl bg-[#040c1f] border border-purple-700/60 hover:border-purple-400 text-purple-200 text-[10px] font-mono font-bold flex items-center justify-center space-x-1 cursor-pointer"
                  >
                    <Crosshair className="w-3 h-3 text-purple-300 shrink-0" />
                    <span className="truncate">Sensitivity</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      launchGameWithAutoBoost(game);
                    }}
                    className="min-h-[40px] py-2 px-2 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 text-black text-[10px] font-orbitron font-black uppercase flex items-center justify-center space-x-1 cursor-pointer shadow-md shadow-cyan-950/60"
                  >
                    <Play className="w-3 h-3 fill-black shrink-0" />
                    <span className="truncate">Boost + Open</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Auto Sensitivity Suggester Modal */}
      {sensitivityGame && activeSensPreset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[#071333] border border-purple-400/70 rounded-3xl p-4 shadow-2xl space-y-3">
            <div className="flex items-start justify-between gap-2 pb-2 border-b border-cyan-950">
              <div className="flex items-center space-x-2 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/60 flex items-center justify-center text-purple-300 shrink-0">
                  <Sliders className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-orbitron font-bold text-xs text-white truncate">
                    Auto Sensitivity · {activeSensPreset.gameName}
                  </h3>
                  <p className="text-[10px] font-mono text-purple-300 truncate">
                    {activeSensPreset.genre} · {activeSensPreset.dpiBase} DPI · {state.maxHardwareHz}Hz
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSensitivityGame(null)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
              <div className="bg-[#040c1f] border border-cyan-950 rounded-xl p-2 flex justify-between">
                <span className="text-slate-400">General</span>
                <span className="text-cyan-300 font-bold tabular-nums">{activeSensPreset.general}</span>
              </div>
              <div className="bg-[#040c1f] border border-cyan-950 rounded-xl p-2 flex justify-between">
                <span className="text-slate-400">Red Dot</span>
                <span className="text-emerald-300 font-bold tabular-nums">{activeSensPreset.redDot}</span>
              </div>
              <div className="bg-[#040c1f] border border-cyan-950 rounded-xl p-2 flex justify-between">
                <span className="text-slate-400">2x Scope</span>
                <span className="text-cyan-300 font-bold tabular-nums">{activeSensPreset.scope2x}</span>
              </div>
              <div className="bg-[#040c1f] border border-cyan-950 rounded-xl p-2 flex justify-between">
                <span className="text-slate-400">4x Scope</span>
                <span className="text-cyan-300 font-bold tabular-nums">{activeSensPreset.scope4x}</span>
              </div>
              <div className="bg-[#040c1f] border border-cyan-950 rounded-xl p-2 flex justify-between">
                <span className="text-slate-400">Sniper</span>
                <span className="text-amber-300 font-bold tabular-nums">{activeSensPreset.sniperScope}</span>
              </div>
              <div className="bg-[#040c1f] border border-cyan-950 rounded-xl p-2 flex justify-between">
                <span className="text-slate-400">Gyroscope</span>
                <span className="text-purple-300 font-bold tabular-nums">{activeSensPreset.gyroscope}</span>
              </div>
            </div>

            <div className="bg-[#040c1f] border border-purple-900/50 rounded-xl p-2.5 text-[10px] font-mono text-slate-200 flex items-start space-x-2">
              <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="text-amber-300 font-bold block">
                  Touch Sampling: {activeSensPreset.touchResponseHz}Hz · FreeLook {activeSensPreset.freeLook}
                </span>
                <span className="text-slate-300">{activeSensPreset.tip}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopySensitivity}
                className="py-2.5 rounded-xl bg-purple-500/20 border border-purple-400/70 text-purple-200 text-xs font-orbitron font-bold flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedKey ? 'Copied!' : 'Copy Preset'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const ai = analyzeGameWithAi(sensitivityGame, state.maxHardwareHz || 120, state.totalRamGb || 6);
                  updatePerGameProfile(sensitivityGame.packageName, {
                    targetFps: ai.recommendedFps,
                    profileMode: ai.recommendedProfile,
                  });
                  setSensitivityGame(null);
                  setSnackBarMessage(`Saved Sensitivity & ${ai.recommendedFps} FPS for ${sensitivityGame.name}`);
                }}
                className="py-2.5 rounded-xl bg-emerald-400 text-black text-xs font-orbitron font-bold flex items-center justify-center space-x-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Save Profile</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

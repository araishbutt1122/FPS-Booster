import React, { useState } from 'react';
import { 
  Flame, 
  Info, 
  Crown, 
  Check, 
  Sparkles, 
  Zap, 
  Sliders, 
  Layers, 
  Cpu, 
  CheckCircle2,
  Mic,
  Crosshair,
  Gauge,
} from 'lucide-react';
import { useBooster } from '../context/BoosterContext.tsx';
import { sound } from '../utils/audio.ts';
import { haptics } from '../utils/haptics.ts';
import { FPSMode, OptimizationProfileMode } from '../types.ts';
import { OPTIMIZATION_PROFILES, resolveNumericFps } from '../utils/gamingEngine.ts';

export const FpsGraphicsScreen: React.FC = () => {
  const { 
    state, 
    setFpsMode, 
    applyGraphicsSettings, 
    deviceCapabilities,
    applyOptimizationProfile,
    bottleneckReport,
    isFpsTierUnlocked,
    setCurrentScreen,
    updateSetting,
    toggleVoiceChatClearMode,
    displayInfo,
    setSnackBarMessage,
  } = useBooster();

  const [selectedFps, setSelectedFps] = useState<FPSMode>(state.activeFps);
  const [graphicsOpt, setGraphicsOpt] = useState(state.graphicsOptimized);
  const [perfMode, setPerfMode] = useState(state.performanceMode);
  const [reduceLag, setReduceLag] = useState(state.reduceLag);
  const [improveRendering, setImproveRendering] = useState(state.improveRendering);
  const [antiAliasing, setAntiAliasing] = useState(state.antiAliasing);
  const [appliedToast, setAppliedToast] = useState(false);

  const handleSelectFps = (mode: FPSMode) => {
    haptics.selection();
    sound.playClick();
    setSelectedFps(mode);
  };

  const handleApply = () => {
    haptics.impactMedium();
    sound.playBoost();
    setFpsMode(selectedFps);
    applyGraphicsSettings({
      graphicsOptimized: graphicsOpt,
      performanceMode: perfMode,
      reduceLag: reduceLag,
      improveRendering: improveRendering,
      antiAliasing: antiAliasing,
    });
    setAppliedToast(true);
    setTimeout(() => setAppliedToast(false), 3000);
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 pb-6 pt-1 space-y-4">
      {/* Toast Notification */}
      {appliedToast && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-cyan-900 border border-cyan-400 text-white px-5 py-2.5 rounded-full text-xs font-bold shadow-2xl shadow-cyan-950 flex items-center space-x-2 animate-bounce">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Graphics &amp; {resolveNumericFps(selectedFps, state.maxHardwareHz)} FPS Applied Successfully!</span>
        </div>
      )}

      {/* Top Banner Card: Full Graphics Ultra Performance */}
      <div className="relative rounded-2xl overflow-hidden border border-cyan-800/60 shadow-xl shadow-cyan-950/40 bg-gradient-to-r from-[#071330] via-[#0b1f48] to-[#040e24]">
        <div className="p-4 flex items-center justify-between relative z-10">
          <div className="max-w-[65%]">
            <div className="flex items-center space-x-1.5 text-amber-400 font-bold text-xs uppercase tracking-wider mb-1">
              <Flame className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span>Full Graphics</span>
            </div>
            <h2 className="font-orbitron font-extrabold text-lg text-white leading-tight">
              Ultra Performance
            </h2>
            <p className="text-[11px] text-cyan-200/80 mt-1">
              Optimize shader processing and frame pacing for best FPS your device supports.
            </p>
          </div>

          {/* Tactical Soldier Illustration / Cropped Reference Asset */}
          <div className="w-24 h-20 rounded-xl overflow-hidden relative shadow-lg shadow-black/80 border border-cyan-500/40">
            <img 
              src="/assets/soldier_banner.png" 
              alt="Ultra Performance Soldier" 
              className="w-full h-full object-cover object-center"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/assets/anime_hero.png';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          </div>
        </div>

        {/* Ambient background glow */}
        <div className="absolute -bottom-10 -right-10 w-36 h-36 bg-cyan-500/20 rounded-full blur-2xl pointer-events-none" />
      </div>

      {/* Android Performance Framework (ADPF) & Optimization Profile Selector */}
      <div className="bg-[#071129]/90 border border-cyan-900/60 rounded-2xl p-3 space-y-2">
        <div className="flex items-center justify-between flex-wrap gap-1 text-[10px] font-mono">
          <span className="text-cyan-300 font-bold">
            ENGINE: {deviceCapabilities.adpfSupported ? 'ADPF Hint Active' : 'Adaptive Frame Pacing'}
          </span>
          <span className="text-emerald-300">
            GameMode: {deviceCapabilities.gameModeState} • Thermal: {deviceCapabilities.thermalStatus}
          </span>
        </div>
        <div className="flex items-center space-x-1.5 overflow-x-auto pb-0.5">
          {OPTIMIZATION_PROFILES.map((p) => {
            const selected = state.activeProfile === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  haptics.selection();
                  applyOptimizationProfile(p.id as OptimizationProfileMode);
                  setSelectedFps(p.targetFps);
                }}
                className={`px-2.5 py-1 rounded-xl border text-[10px] font-mono font-bold whitespace-nowrap cursor-pointer shrink-0 ${
                  selected
                    ? 'bg-cyan-500 text-black border-cyan-300'
                    : 'bg-[#040c1f] text-slate-300 border-slate-800 hover:border-cyan-700'
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* FPS Mode Selection Section */}
      <div className="bg-[#071129]/90 border border-cyan-900/50 rounded-2xl p-4 shadow-xl">
        <div className="flex items-center justify-between mb-3 pb-2 border-b border-cyan-950">
          <div>
            <h3 className="font-orbitron font-bold text-sm text-white">FPS Mode</h3>
            <p className="text-[11px] text-slate-400">
              Hardware Max: {state.maxHardwareHz}Hz • Recommended: {bottleneckReport.recommendedFps} FPS
            </p>
          </div>
          <div className="w-6 h-6 rounded-full bg-cyan-950 border border-cyan-800/60 flex items-center justify-center text-cyan-400">
            <Info className="w-3.5 h-3.5" />
          </div>
        </div>

        {resolveNumericFps(selectedFps, state.maxHardwareHz) > (state.maxHardwareHz || 60) && (
          <div className="mb-3 p-2.5 rounded-xl bg-amber-950/60 border border-amber-500/60 text-amber-200 text-[10px] font-mono">
            Display panel supports up to {state.maxHardwareHz}Hz. Android caps visible output at hardware max; engine focuses on frame pacing stability.
          </div>
        )}

        {/* Universal FPS Radio List */}
        <div className="space-y-2.5">
          {(
            [
              { mode: '30' as FPSMode, label: '30 FPS - Power Saver', tag: 'Ultra Low Battery', accent: 'slate', minHz: 30, tier: null },
              { mode: '45' as FPSMode, label: '45 FPS - Balanced', tag: 'Mid-Range Stable', accent: 'sky', minHz: 45, tier: null },
              { mode: '60' as FPSMode, label: '60 FPS - Smooth', tag: 'Low Battery Drain', accent: 'emerald', minHz: 60, tier: '60' as const },
              { mode: '90' as FPSMode, label: '90 FPS - Ultra', tag: 'Competitive', accent: 'cyan', minHz: 90, tier: '90' as const },
              { mode: '120' as FPSMode, label: '120 FPS - Extreme', tag: 'Max Hz', accent: 'pink', minHz: 120, tier: '120' as const },
              { mode: 'higher' as FPSMode, label: `Higher FPS (${state.maxHardwareHz}Hz Max)`, tag: 'Hardware Adaptive', accent: 'amber', minHz: 60, tier: null },
            ] as const
          ).map((opt) => {
            const isSelected = selectedFps === opt.mode;
            const supported = (state.maxHardwareHz || 60) >= opt.minHz;
            const unlocked = opt.tier ? isFpsTierUnlocked(opt.mode) : true;

            return (
              <div
                key={opt.mode}
                onClick={() => handleSelectFps(opt.mode)}
                className={`p-3 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition-all ${
                  isSelected
                    ? opt.mode === '120'
                      ? 'bg-[#1e0724] border-pink-400 shadow-[0_0_15px_rgba(236,72,153,0.4)]'
                      : 'bg-cyan-950/40 border-cyan-400/80 shadow-md shadow-cyan-950/40'
                    : 'bg-[#050c1f] border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center space-x-3 min-w-0">
                  <div
                    className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                      isSelected ? 'border-cyan-400 bg-cyan-400' : 'border-slate-600'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 text-black stroke-[3]" />}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center space-x-1.5">
                      <span className="font-orbitron font-bold text-xs text-slate-100 truncate">
                        {opt.label}
                      </span>
                      {opt.mode === '120' && (
                        <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
                      )}
                    </div>
                    <span
                      className={`text-[9px] font-mono block mt-0.5 ${
                        supported ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {supported ? 'SUPPORTED' : `UNSUPPORTED ON DEVICE (${state.maxHardwareHz}Hz max)`}
                    </span>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 shrink-0">
                  {opt.tier ? (
                    unlocked ? (
                      <span className="text-[9px] font-mono font-bold text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-700/50">
                        UNLOCKED
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          haptics.selection();
                          sound.playClick();
                          setCurrentScreen('reward_ad');
                        }}
                        className="text-[9px] font-mono font-bold text-amber-300 bg-amber-950/80 px-2 py-0.5 rounded border border-amber-600/60 hover:border-amber-400 cursor-pointer"
                      >
                        Ad Unlockable
                      </button>
                    )
                  ) : (
                    <span className="text-[9px] font-mono text-cyan-300 bg-cyan-950/80 px-2 py-0.5 rounded border border-cyan-800/40">
                      {opt.tag}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Graphics Toggles List */}
      <div className="bg-[#071129]/90 border border-cyan-900/50 rounded-2xl p-4 shadow-xl space-y-3.5">
        <h3 className="font-orbitron font-bold text-xs text-cyan-300 uppercase tracking-wider">
          Rendering & Performance Toggles
        </h3>

        {/* Graphics Optimization */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200">Graphics Optimization</h4>
              <p className="text-[10px] text-slate-400">Enable full graphics shaders</p>
            </div>
          </div>
          <button
            onClick={() => {
              haptics.selection();
              sound.playToggle(!graphicsOpt);
              setGraphicsOpt(!graphicsOpt);
            }}
            className={`w-10 h-5 rounded-full transition-colors relative p-0.5 ${
              graphicsOpt ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform ${graphicsOpt ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* Performance Mode */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-400">
              <Cpu className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200">Performance Mode</h4>
              <p className="text-[10px] text-slate-400">Prioritize foreground game CPU &amp; GPU scheduling</p>
            </div>
          </div>
          <button
            onClick={() => {
              haptics.selection();
              sound.playToggle(!perfMode);
              setPerfMode(!perfMode);
            }}
            className={`w-10 h-5 rounded-full transition-colors relative p-0.5 ${
              perfMode ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform ${perfMode ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* Reduce Lag */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-400">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200">Reduce Lag</h4>
              <p className="text-[10px] text-slate-400">Smooth frame pacing &amp; touch response</p>
            </div>
          </div>
          <button
            onClick={() => {
              haptics.selection();
              sound.playToggle(!reduceLag);
              setReduceLag(!reduceLag);
            }}
            className={`w-10 h-5 rounded-full transition-colors relative p-0.5 ${
              reduceLag ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform ${reduceLag ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* Improve Rendering */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-400">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200">Improve Rendering</h4>
              <p className="text-[10px] text-slate-400">Vulkan API shader cache optimization</p>
            </div>
          </div>
          <button
            onClick={() => {
              haptics.selection();
              sound.playToggle(!improveRendering);
              setImproveRendering(!improveRendering);
            }}
            className={`w-10 h-5 rounded-full transition-colors relative p-0.5 ${
              improveRendering ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform ${improveRendering ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* #6 CPU Turbo */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-amber-950/70 border border-amber-700/50 flex items-center justify-center text-amber-400">
              <Gauge className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200">CPU Turbo (ADPF Hint)</h4>
              <p className="text-[10px] text-slate-400">Boost foreground game thread clock priority</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !(state.cpuTurboMode !== false);
              updateSetting('cpuTurboMode', next);
              setSnackBarMessage(next ? 'CPU Turbo ON' : 'CPU Turbo OFF');
            }}
            className={`w-10 h-5 rounded-full transition-colors relative p-0.5 cursor-pointer ${
              state.cpuTurboMode !== false ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform ${state.cpuTurboMode !== false ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* #7 GPU Boost */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-700/50 flex items-center justify-center text-cyan-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200">GPU Boost (Vulkan / OpenGL)</h4>
              <p className="text-[10px] text-slate-400">Low-latency shader cache &amp; frame pacing</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !(state.gpuBoostMode !== false);
              updateSetting('gpuBoostMode', next);
              setSnackBarMessage(next ? 'GPU Boost ON' : 'GPU Boost OFF');
            }}
            className={`w-10 h-5 rounded-full transition-colors relative p-0.5 cursor-pointer ${
              state.gpuBoostMode !== false ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform ${state.gpuBoostMode !== false ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* #12 Voice Chat Clear Mode */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-lg bg-purple-950/70 border border-purple-700/50 flex items-center justify-center text-purple-300">
              <Mic className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-200">Voice Chat Clear Mode</h4>
              <p className="text-[10px] text-slate-400">Team mic noise cut &amp; echo cancellation</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => toggleVoiceChatClearMode()}
            className={`w-10 h-5 rounded-full transition-colors relative p-0.5 cursor-pointer ${
              state.voiceChatClearMode ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-4 h-4 rounded-full bg-white transition-transform ${state.voiceChatClearMode ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>
      </div>

      {/* #13 Auto Sensitivity Suggester Shortcut Card */}
      <div className="bg-gradient-to-r from-[#0c1133] to-[#071129] border border-purple-500/45 rounded-2xl p-3.5 flex items-center justify-between gap-2">
        <div className="flex items-center space-x-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-purple-500/20 border border-purple-400/60 flex items-center justify-center text-purple-300 shrink-0">
            <Crosshair className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="font-orbitron font-bold text-xs text-white truncate">
              Auto Sensitivity Suggester
            </h4>
            <p className="text-[10px] font-mono text-purple-200/80 truncate">
              Tuned for {displayInfo.densityDpi || 420} DPI · {state.maxHardwareHz}Hz
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            haptics.selection();
            sound.playClick();
            setCurrentScreen('game_vault');
          }}
          className="px-3 py-2 rounded-xl bg-purple-500/25 border border-purple-400/70 text-purple-200 text-[10px] font-orbitron font-bold uppercase cursor-pointer shrink-0"
        >
          Open Vault
        </button>
      </div>

      {/* Promo Red Banner: Play Smooth No Lag No Delay */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-center shadow-lg shadow-red-950/60 flex items-center justify-center space-x-2">
        <Flame className="w-5 h-5 fill-white text-white animate-pulse" />
        <div>
          <span className="font-orbitron font-black text-sm text-white tracking-wide block">
            Play Smooth
          </span>
          <span className="text-[11px] font-bold text-amber-200 uppercase tracking-widest block -mt-0.5">
            No Lag • No Delay
          </span>
        </div>
      </div>

      {/* Button: Apply Settings */}
      <button
        onClick={handleApply}
        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-cyan-500 text-white font-orbitron font-extrabold text-sm tracking-wider uppercase shadow-[0_0_25px_rgba(0,191,255,0.7)] hover:shadow-[0_0_35px_rgba(0,191,255,0.9)] transition-all cursor-pointer flex items-center justify-center space-x-2 active:scale-98"
      >
        <span>Apply Settings</span>
        <Zap className="w-4 h-4 fill-white" />
      </button>
    </div>
  );
};

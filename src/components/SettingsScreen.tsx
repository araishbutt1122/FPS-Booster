import React, { useState, useRef, useEffect, lazy, Suspense } from 'react';
import { 
  Shield, 
  Rocket, 
  Cpu, 
  Wifi, 
  Lock, 
  Volume2, 
  VolumeX, 
  Languages, 
  Clock, 
  Smartphone, 
  Trash2, 
  CheckCircle2,
  Cloud,
  RefreshCw,
  FileBarChart2,
  BatteryCharging,
  Zap,
  Mic,
  Layers,
  CalendarClock,
  Sparkles,
  Camera,
  Edit3,
  Check,
  Trophy,
  User,
  Download,
  Share2,
  CreditCard,
} from 'lucide-react';
import { useBooster } from '../context/BoosterContext.tsx';
import { sound } from '../utils/audio.ts';
import { haptics } from '../utils/haptics.ts';
import { computeLevelAndRank } from '../utils/aiGameDetector.ts';

const CameraPhotoModal = lazy(() =>
  import('./CameraPhotoModal.tsx').then((m) => ({ default: m.CameraPhotoModal }))
);
import {
  APP_VERSION,
  getActiveStoreConfig,
  isNewerVersion,
  openPlatformStoreUri,
  shareStoreInviteLink,
} from '../utils/storePlatform.ts';

function formatBoostDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${rem}s`;
  if (mins > 0) return `${mins}m ${rem}s`;
  return `${rem}s`;
}

const AdminPanel = lazy(() =>
  import('./AdminPanel.tsx').then((m) => ({ default: m.AdminPanel }))
);

export const SettingsScreen: React.FC = () => {
  const { 
    state, 
    updateSetting, 
    toggleBatterySaver,
    setCurrentScreen, 
    setLanguage,
    cloudBackend,
    syncCloudBackend,
    deviceCapabilities,
    displayInfo,
    redetectRefreshRate,
    performanceReports,
    crashDiagnostics,
    submitManualPerformanceSnapshot,
    clearTemporaryCache,
    runRamCleanerPro,
    toggleVoiceChatClearMode,
    updateScheduleBoost,
    cloudSettingsStatus,
    userProfile,
    updateUserProfile,
    uploadUserAvatar,
  } = useBooster();

  const [toast, setToast] = useState<string | null>(null);
  const [showCacheConfirmModal, setShowCacheConfirmModal] = useState(false);
  const [showAdminPin, setShowAdminPin] = useState(false);
  const [adminPin, setAdminPin] = useState('');
  const [adminPinError, setAdminPinError] = useState(false);
  const [isAdminOpen, setIsAdminOpen] = useState(false);
  const [isProbingDisplay, setIsProbingDisplay] = useState(false);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);
  const [isEditingName, setIsEditingName] = useState(false);
  const [draftDisplayName, setDraftDisplayName] = useState(userProfile.displayName);
  const logoTapRef = useRef({ count: 0, lastTime: 0 });

  useEffect(() => {
    setDraftDisplayName(userProfile.displayName);
  }, [userProfile.displayName]);

  const profileLevelInfo = computeLevelAndRank(userProfile.xp || 0);
  const totalBoostedSec =
    userProfile.totalBoostSeconds ?? (userProfile.totalBoostMinutes || 0) * 60;

  useEffect(() => {
    let active = true;
    setIsProbingDisplay(true);
    redetectRefreshRate()
      .catch(() => {})
      .finally(() => {
        if (active) setIsProbingDisplay(false);
      });
    return () => {
      active = false;
    };
  }, [redetectRefreshRate]);

  const handleFooterLogoTap = () => {
    const now = Date.now();
    if (now - logoTapRef.current.lastTime < 2500) {
      logoTapRef.current.count += 1;
    } else {
      logoTapRef.current.count = 1;
    }
    logoTapRef.current.lastTime = now;

    if (logoTapRef.current.count >= 5) {
      logoTapRef.current.count = 0;
      sound.playBoost();
      setShowAdminPin(true);
    }
  };

  const handleAdminSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPin === '7890') {
      sound.playSuccess();
      setShowAdminPin(false);
      setAdminPin('');
      setAdminPinError(false);
      setIsAdminOpen(true);
    } else {
      sound.playClick();
      setAdminPinError(true);
    }
  };

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const isUr = state.language === 'ur';
  const activeStore = getActiveStoreConfig();
  const hasStoreUpdate =
    Boolean(cloudBackend.remoteConfig.hasImportantUpdate) ||
    isNewerVersion(cloudBackend.remoteConfig.configVersion, APP_VERSION);

  return (
    <div className="flex-1 overflow-y-auto px-4 pb-6 pt-1 space-y-4">
      {/* Toast */}
      {toast && (
        <div className="fixed top-14 left-1/2 -translate-x-1/2 z-50 bg-cyan-900 border border-cyan-400 text-white px-5 py-2 rounded-full text-xs font-bold shadow-2xl flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* User Profile Section: Custom Display Name, Camera Photo, Booster Rank & Accumulated Boost Time */}
      <section className="p-4 rounded-2xl border bg-gradient-to-br from-[#081a3e] via-[#06122c] to-[#040a1a] border-cyan-500/45 shadow-xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2 min-w-0">
            <User className="w-4 h-4 text-cyan-400 shrink-0" />
            <h3 className="font-orbitron font-bold text-xs text-cyan-300 uppercase tracking-wider truncate">
              User Profile
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setCurrentScreen('profile');
            }}
            className="px-2.5 py-1 rounded-lg bg-cyan-950 border border-cyan-700/60 hover:border-cyan-400 text-cyan-200 text-[10px] font-mono font-bold flex items-center space-x-1 cursor-pointer shrink-0"
          >
            <Trophy className="w-3 h-3 text-amber-400" />
            <span>Rank &amp; Leaderboard</span>
          </button>
        </div>

        <div className="flex items-center space-x-3">
          <div className="relative shrink-0">
            <img
              src={userProfile.photoUrl || '/assets/anime_hero.png'}
              alt={userProfile.displayName}
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/assets/anime_hero.png';
              }}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-cyan-400 shadow-lg shadow-cyan-500/25 bg-[#040c1f]"
            />
            <button
              type="button"
              onClick={() => {
                haptics.selection();
                sound.playClick();
                setIsCameraModalOpen(true);
              }}
              aria-label="Capture or Upload Profile Photo"
              className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-cyan-400 text-black flex items-center justify-center border-2 border-[#06122c] cursor-pointer shadow"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            {isEditingName ? (
              <div className="flex items-center space-x-1.5">
                <input
                  type="text"
                  maxLength={48}
                  value={draftDisplayName}
                  onChange={(e) => setDraftDisplayName(e.target.value)}
                  onKeyDown={async (e) => {
                    if (e.key === 'Enter') {
                      setIsEditingName(false);
                      await updateUserProfile({ displayName: draftDisplayName });
                      showToast('Display Name Updated');
                    }
                  }}
                  aria-label="Edit display name"
                  className="flex-1 min-w-0 bg-[#030917] border border-cyan-400 rounded-lg px-2.5 py-1 text-xs font-orbitron font-bold text-white focus:outline-none"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={async () => {
                    setIsEditingName(false);
                    await updateUserProfile({ displayName: draftDisplayName });
                    showToast('Display Name Updated');
                  }}
                  aria-label="Save display name"
                  className="p-1.5 rounded-lg bg-emerald-400 text-black cursor-pointer shrink-0"
                >
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center space-x-1.5 min-w-0">
                <h4 className="font-orbitron font-black text-sm text-white truncate">
                  {userProfile.displayName}
                </h4>
                <button
                  type="button"
                  onClick={() => setIsEditingName(true)}
                  aria-label="Edit display name"
                  className="p-1 text-cyan-400 hover:text-cyan-200 cursor-pointer shrink-0"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <div className="flex items-center flex-wrap gap-1.5">
              <span
                className="text-[10px] font-orbitron font-bold px-2 py-0.5 rounded-full border"
                style={{
                  color: profileLevelInfo.badgeColor,
                  borderColor: `${profileLevelInfo.badgeColor}66`,
                  backgroundColor: '#030b1d',
                }}
              >
                {profileLevelInfo.rank}
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-700/60 text-cyan-300">
                Lv.{profileLevelInfo.level}
              </span>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-950/90 border border-amber-500/50 text-amber-300">
                {userProfile.coins} Coins
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-1">
          <div className="bg-[#040c1f] border border-cyan-950 rounded-xl px-2.5 py-2">
            <span className="text-slate-400 block">TOTAL BOOST TIME</span>
            <span className="font-orbitron font-bold text-xs text-emerald-300 tabular-nums">
              {formatBoostDuration(totalBoostedSec)}
            </span>
          </div>
          <div className="bg-[#040c1f] border border-cyan-950 rounded-xl px-2.5 py-2">
            <span className="text-slate-400 block">COMPLETED BOOSTS</span>
            <span className="font-orbitron font-bold text-xs text-cyan-300 tabular-nums">
              {userProfile.totalBoosts} Sessions
            </span>
          </div>
        </div>
      </section>

      {/* Ad-Earned Boost Timer Header Card */}
      <div 
        onClick={() => {
          sound.playClick();
          setCurrentScreen('reward_ad');
        }}
        className="p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 bg-gradient-to-r from-[#071a2f] via-[#062426] to-[#040e24] border-emerald-500/45 shadow-lg"
      >
        <div className="flex items-center space-x-3 min-w-0 flex-1">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-black shadow-md shadow-emerald-500/30 shrink-0">
            <Clock className="w-6 h-6" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center flex-wrap gap-1.5">
              <h3 className="font-orbitron font-extrabold text-sm text-white">
                {isUr ? 'Ad-Earned Boost Timer' : 'Ad-Earned Boost Timer'}
              </h3>
              <span className="text-[10px] bg-emerald-400 text-black px-1.5 py-0.5 rounded font-mono font-bold whitespace-nowrap tabular-nums">
                {Math.floor((state.boostTimeRemainingSec || 0) / 60)}m LEFT
              </span>
            </div>
            <p className="text-[11px] text-cyan-200 mt-0.5">
              {isUr
                ? 'Ad dekh kar muft Boost Time aur FPS Unlock karein'
                : '100% Free • Watch short ads to start Boost & unlock FPS tiers'}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="px-3 py-1.5 rounded-xl bg-emerald-400 text-black font-orbitron font-bold text-xs uppercase shadow-md hover:bg-emerald-300 shrink-0 cursor-pointer"
        >
          EARN TIME
        </button>
      </div>

      {/* Main Settings Toggles (ON = Green, OFF = Grey) */}
      <div className="bg-[#071129]/90 border border-cyan-900/50 rounded-2xl p-4 shadow-xl space-y-4">
        <h3 className="font-orbitron font-bold text-xs text-cyan-300 uppercase tracking-wider">
          {isUr ? 'Booster Automation Aur Power' : 'Booster Automation & Power'}
        </h3>

        {/* Battery Saver Toggle */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
              state.batterySaverMode
                ? 'bg-emerald-950 border-emerald-500/60 text-emerald-400'
                : 'bg-cyan-950 border-cyan-800/50 text-cyan-400'
            }`}>
              <BatteryCharging className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-1.5">
                <h4 className="text-xs font-bold text-slate-200">
                  {isUr ? 'Battery Saver Mode' : 'Battery Saver'}
                </h4>
                {state.batterySaverMode && (
                  <span className="text-[9px] font-mono font-bold px-1.5 py-0.5 rounded bg-emerald-950 text-emerald-300 border border-emerald-600/50">
                    DIMMED
                  </span>
                )}
              </div>
              <p className="text-[10px] text-slate-400">
                {isUr
                  ? 'Background polling kam karein aur screen brightness low karein'
                  : 'Throttle non-essential background tasks & lower screen brightness'}
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Toggle Battery Saver"
            onClick={async () => {
              await toggleBatterySaver();
              showToast(
                !state.batterySaverMode
                  ? 'Battery Saver ON • Throttled & Dimmed'
                  : 'Battery Saver OFF • Normal Power'
              );
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
              state.batterySaverMode ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transition-transform ${state.batterySaverMode ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* Auto Boost */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-400 shrink-0">
              <Rocket className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-200">
                {isUr ? 'Auto Boost' : 'Auto Boost'}
              </h4>
              <p className="text-[10px] text-slate-400">
                {isUr ? 'Game start hote hi khud boost shuru ho' : 'Boost automatically when game package starts'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              const next = !state.autoBoostOnGameLaunch;
              updateSetting('autoBoostOnGameLaunch', next);
              showToast(next ? 'Auto Boost Enabled' : 'Auto Boost Disabled');
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
              state.autoBoostOnGameLaunch ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transition-transform ${state.autoBoostOnGameLaunch ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* RAM Cleaner */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-400 shrink-0">
              <Cpu className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-200">
                {isUr ? 'RAM Cleaner' : 'RAM Cleaner'}
              </h4>
              <p className="text-[10px] text-slate-400">
                {isUr ? 'Game se pehle RAM cache saaf karein' : 'Deep clean RAM cache before starting games'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              const next = !state.deepRamClean;
              updateSetting('deepRamClean', next);
              showToast(next ? 'Deep RAM Clean Enabled' : 'Deep RAM Clean Disabled');
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
              state.deepRamClean ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transition-transform ${state.deepRamClean ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* Network Optimizer */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-400 shrink-0">
              <Wifi className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-200">
                {isUr ? 'Network Optimizer' : 'Network Optimizer'}
              </h4>
              <p className="text-[10px] text-slate-400">
                {isUr ? 'Behtar game server route aur kam jitter' : 'Prioritize game packets, lower ping & jitter'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              const next = !state.networkOptimizer;
              updateSetting('networkOptimizer', next);
              showToast(next ? 'Network Priority Enabled' : 'Network Priority Disabled');
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
              state.networkOptimizer ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transition-transform ${state.networkOptimizer ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* App Lock */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-400 shrink-0">
              <Lock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-200">
                {isUr ? 'App Lock' : 'App Lock'}
              </h4>
              <p className="text-[10px] text-slate-400">
                {isUr ? 'Booster settings ko lock karein' : 'Lock booster settings and FPS profile'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              const next = !state.appLock;
              updateSetting('appLock', next);
              showToast(next ? 'App Lock Protected' : 'App Lock Disabled');
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
              state.appLock ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transition-transform ${state.appLock ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* Sound & Haptics */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-400 shrink-0">
              {state.soundAndHaptics ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-400" />}
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-200">
                {isUr ? 'Sound Effects' : 'UI Sound & Feedback'}
              </h4>
              <p className="text-[10px] text-slate-400">
                {isUr ? 'Button aur boost sounds on/off karein' : 'Toggle button clicks & boost audio'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              const next = !state.soundAndHaptics;
              updateSetting('soundAndHaptics', next);
              showToast(next ? 'UI Sound Enabled' : 'UI Sound Muted');
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
              state.soundAndHaptics ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transition-transform ${state.soundAndHaptics ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* #4 Zero Lag Mode */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-emerald-950/70 border border-emerald-700/50 flex items-center justify-center text-emerald-400 shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-200">Zero Lag Mode</h4>
              <p className="text-[10px] text-slate-400">Block 100% background apps &amp; trim cached tasks on start</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !(state.zeroLagMode !== false);
              updateSetting('zeroLagMode', next);
              showToast(next ? 'Zero Lag Mode ON' : 'Zero Lag Mode OFF');
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
              state.zeroLagMode !== false ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transition-transform ${state.zeroLagMode !== false ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* #6 CPU Turbo & #7 GPU Boost */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              const next = !(state.cpuTurboMode !== false);
              updateSetting('cpuTurboMode', next);
              showToast(next ? 'CPU Turbo ON' : 'CPU Turbo OFF');
            }}
            className={`p-2.5 rounded-xl border text-left flex items-center justify-between cursor-pointer ${
              state.cpuTurboMode !== false
                ? 'bg-amber-950/45 border-amber-500/60 text-amber-200'
                : 'bg-[#050c1f] border-slate-800 text-slate-400'
            }`}
          >
            <span className="text-[11px] font-bold flex items-center space-x-1.5">
              <Cpu className="w-3.5 h-3.5" />
              <span>CPU Turbo</span>
            </span>
            <span className="text-[10px] font-mono font-bold">{state.cpuTurboMode !== false ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              const next = !(state.gpuBoostMode !== false);
              updateSetting('gpuBoostMode', next);
              showToast(next ? 'GPU Boost ON' : 'GPU Boost OFF');
            }}
            className={`p-2.5 rounded-xl border text-left flex items-center justify-between cursor-pointer ${
              state.gpuBoostMode !== false
                ? 'bg-cyan-950/55 border-cyan-500/60 text-cyan-200'
                : 'bg-[#050c1f] border-slate-800 text-slate-400'
            }`}
          >
            <span className="text-[11px] font-bold flex items-center space-x-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>GPU Boost</span>
            </span>
            <span className="text-[10px] font-mono font-bold">{state.gpuBoostMode !== false ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* #12 Voice Chat Clear Mode */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-purple-950/70 border border-purple-700/50 flex items-center justify-center text-purple-300 shrink-0">
              <Mic className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-200">Voice Chat Clear Mode</h4>
              <p className="text-[10px] text-slate-400">Android VoIP noise suppression &amp; mic clarity</p>
            </div>
          </div>
          <button
            type="button"
            onClick={async () => {
              await toggleVoiceChatClearMode();
              showToast(!state.voiceChatClearMode ? 'Voice Chat Clear ON' : 'Voice Chat Clear OFF');
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
              state.voiceChatClearMode ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transition-transform ${state.voiceChatClearMode ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* #16 Floating Widget */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-400 shrink-0">
              <Layers className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-200">Floating HUD Widget</h4>
              <p className="text-[10px] text-slate-400">Draggable mini live FPS · Ping · Temp pill</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !Boolean(state.floatingWidgetEnabled);
              updateSetting('floatingWidgetEnabled', next);
              showToast(next ? 'Floating HUD Enabled' : 'Floating HUD Hidden');
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
              state.floatingWidgetEnabled ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transition-transform ${state.floatingWidgetEnabled ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        {/* #5 RAM Cleaner Pro One-Tap Action */}
        <button
          type="button"
          onClick={async () => {
            const res = await runRamCleanerPro();
            showToast(
              res.freedMb > 0
                ? `RAM Cleaner Pro: Freed ${res.freedMb} MB`
                : `Memory Refreshed (${res.trimmedCount} tasks trimmed)`
            );
          }}
          className="w-full py-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/65 hover:bg-emerald-500/30 text-emerald-200 text-xs font-orbitron font-bold uppercase flex items-center justify-center space-x-2 cursor-pointer"
        >
          <Cpu className="w-4 h-4 text-emerald-300" />
          <span>Run RAM Cleaner Pro {(state.lastRamFreedMb ?? 0) > 0 ? `(Last: ${state.lastRamFreedMb} MB)` : ''}</span>
        </button>
      </div>

      {/* #15 Schedule Boost & #20 Cloud Save Shortcut */}
      <div className="bg-[#071129]/90 border border-cyan-900/50 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-300 shrink-0">
              <CalendarClock className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h4 className="text-xs font-bold text-slate-200">Schedule Boost (Night / Auto)</h4>
              <p className="text-[10px] text-slate-400">Auto-switch profile on scheduled hours &amp; restore morning</p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const next = !Boolean(state.scheduleBoost?.enabled);
              updateScheduleBoost({ enabled: next });
              showToast(next ? 'Schedule Boost Enabled' : 'Schedule Boost Disabled');
            }}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
              state.scheduleBoost?.enabled ? 'bg-emerald-500 shadow-[0_0_8px_#10b981]' : 'bg-slate-700'
            }`}
          >
            <div className={`w-5 h-5 rounded-full bg-white transition-transform ${state.scheduleBoost?.enabled ? 'translate-x-5' : 'translate-x-0'}`} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
          <label className="bg-[#050c1f] border border-cyan-950 rounded-xl p-2 flex items-center justify-between">
            <span className="text-slate-400">Start:</span>
            <select
              value={state.scheduleBoost?.startHour ?? 22}
              onChange={(e) => updateScheduleBoost({ startHour: Number(e.target.value) })}
              className="bg-transparent text-cyan-300 font-bold focus:outline-none"
            >
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h} className="bg-[#050A1A]">
                  {h.toString().padStart(2, '0')}:00
                </option>
              ))}
            </select>
          </label>
          <label className="bg-[#050c1f] border border-cyan-950 rounded-xl p-2 flex items-center justify-between">
            <span className="text-slate-400">Restore:</span>
            <select
              value={state.scheduleBoost?.endHour ?? 6}
              onChange={(e) => updateScheduleBoost({ endHour: Number(e.target.value) })}
              className="bg-transparent text-emerald-300 font-bold focus:outline-none"
            >
              {Array.from({ length: 24 }, (_, h) => (
                <option key={h} value={h} className="bg-[#050A1A]">
                  {h.toString().padStart(2, '0')}:00
                </option>
              ))}
            </select>
          </label>
        </div>

        <button
          type="button"
          onClick={() => {
            sound.playClick();
            setCurrentScreen('profile');
          }}
          className="w-full py-2 px-3 rounded-xl bg-cyan-950/75 border border-cyan-700/60 hover:border-cyan-400 text-cyan-200 text-[11px] font-mono font-bold flex items-center justify-between cursor-pointer"
        >
          <span className="flex items-center space-x-1.5">
            <Cloud className="w-3.5 h-3.5 text-cyan-400" />
            <span>Cloud Save Settings &amp; Global Rank</span>
          </span>
          <span className="text-emerald-300 text-[10px]">
            {cloudSettingsStatus.lastSavedAt ? 'Synced' : 'Open >'}
          </span>
        </button>
      </div>

      {/* Hardware & System Information */}
      <div className="bg-[#071129]/90 border border-cyan-900/50 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-orbitron font-bold text-xs text-cyan-300 uppercase tracking-wider flex items-center space-x-1.5 min-w-0">
            <Smartphone className="w-4 h-4 text-cyan-400 shrink-0" />
            <span className="truncate">{isUr ? 'Device Hardware Status' : 'Device Hardware Status'}</span>
          </h3>
          <button
            type="button"
            disabled={isProbingDisplay || displayInfo.isDetecting}
            onClick={async () => {
              haptics.impactLight();
              sound.playClick();
              setIsProbingDisplay(true);
              try {
                const info = await redetectRefreshRate();
                showToast(
                  `Detected ${info.maxHz} Hz (${info.widthPx}×${info.heightPx} · ${info.densityDpi} dpi)`
                );
              } finally {
                setIsProbingDisplay(false);
              }
            }}
            className="px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 text-[10px] font-mono font-bold flex items-center space-x-1 shrink-0 cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-3 h-3 ${isProbingDisplay || displayInfo.isDetecting ? 'animate-spin' : ''}`} />
            <span>{isProbingDisplay || displayInfo.isDetecting ? 'Detecting' : 'Re-scan'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between text-[10px] text-emerald-300 font-mono font-bold tabular-nums bg-[#050c1f] px-3 py-1.5 rounded-xl border border-cyan-950">
          <span>
            Detected: {Number(state.totalRamGb || 4).toFixed(1)} GB RAM · {displayInfo.maxHz}Hz Max
          </span>
          <span className="text-slate-400 font-normal">
            {displayInfo.widthPx}×{displayInfo.heightPx} · {displayInfo.densityDpi} dpi
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-[#050c1f] p-2.5 rounded-xl border border-cyan-950">
            <span className="text-[10px] text-slate-400 block font-mono">DETECTED REFRESH RATE</span>
            <span className="font-orbitron font-bold text-sm text-cyan-300 tabular-nums block">
              {displayInfo.maxHz} Hz Max
            </span>
            <span className="text-[9px] text-slate-400 font-mono block mt-0.5 tabular-nums">
              {displayInfo.activeHz !== displayInfo.maxHz
                ? `Active ${displayInfo.activeHz}Hz · `
                : ''}
              Modes: {displayInfo.supportedRates.join('/')}Hz
            </span>
          </div>

          <div className="bg-[#050c1f] p-2.5 rounded-xl border border-cyan-950">
            <span className="text-[10px] text-slate-400 block font-mono">DISPLAY METRICS</span>
            <span className="font-orbitron font-bold text-sm text-emerald-400 tabular-nums block">
              {displayInfo.widthPx}×{displayInfo.heightPx}
            </span>
            <span className="text-[9px] text-slate-400 font-mono block mt-0.5 truncate">
              {displayInfo.densityDpi} DPI · {displayInfo.isNativeAndroid ? 'Android DisplayMetrics' : 'Viewport Metrics'}
            </span>
          </div>

          <div className="bg-[#050c1f] p-2.5 rounded-xl border border-cyan-950">
            <span className="text-[10px] text-slate-400 block font-mono">AVAILABLE STORAGE</span>
            <span className="font-sans font-extrabold text-sm tracking-wide text-emerald-300 tabular-nums">
              {Number(state.storage?.freeGb ?? 28.4).toFixed(1)} / {Number(state.storage?.totalGb ?? 64).toFixed(1)} GB
            </span>
          </div>

          <div className="bg-[#050c1f] p-2.5 rounded-xl border border-cyan-950">
            <span className="text-[10px] text-slate-400 block font-mono">TOTAL RAM</span>
            <span className="font-sans font-extrabold text-sm tracking-wide text-cyan-300 tabular-nums">
              {Number(state.totalRamGb || 4).toFixed(1)} GB RAM
            </span>
          </div>
        </div>

        <div className="bg-[#050c1f] p-2.5 rounded-xl border border-cyan-950 flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] text-slate-400 font-mono block">APP TEMP CACHE</span>
            <span className="font-orbitron font-bold text-xs text-white">
              {state.storage?.appTempCacheKb ?? 0} KB
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              setShowCacheConfirmModal(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-cyan-950 border border-cyan-600/60 hover:border-cyan-400 text-cyan-300 text-[10px] font-mono font-bold flex items-center space-x-1 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Cache</span>
          </button>
        </div>

        <p className="text-[10px] text-slate-400 font-mono text-center pt-0.5">
          {isUr ? 'Performance aapke device ke hardware par munhasir hai' : 'Performance depends on device hardware & thermals'}
        </p>
      </div>

      {/* Cloud Gaming Backend & Diagnostics Card */}
      <div className="bg-[#071129]/90 border border-cyan-900/50 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-orbitron font-bold text-xs text-cyan-300 uppercase tracking-wider flex items-center space-x-1.5">
            <Cloud className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Cloud Backend &amp; Diagnostics</span>
          </h3>
          <button
            type="button"
            onClick={async () => {
              sound.playClick();
              await syncCloudBackend();
              showToast('Cloud Profiles & Server Health Checked');
            }}
            className="px-2.5 py-1 rounded-lg bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 text-[10px] font-mono font-bold flex items-center space-x-1 cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${cloudBackend.status === 'checking' ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2 text-[10px] font-mono">
          <div className="bg-[#050c1f] p-2.5 rounded-xl border border-cyan-950">
            <span className="text-slate-400 block">FIRESTORE STATUS</span>
            <span className={`font-bold text-xs ${
              cloudBackend.status === 'connected' ? 'text-emerald-400' :
              cloudBackend.status === 'checking' ? 'text-amber-300' : 'text-red-400'
            }`}>
              {cloudBackend.status === 'connected'
                ? `Connected (${cloudBackend.rttMs ?? '--'}ms)`
                : cloudBackend.status === 'checking'
                ? 'Checking...'
                : 'Offline Cache'}
            </span>
          </div>
          <div className="bg-[#050c1f] p-2.5 rounded-xl border border-cyan-950">
            <span className="text-slate-400 block">COMPATIBILITY TIER</span>
            <span className="font-bold text-xs text-cyan-300">
              {cloudBackend.deviceTier === 'WEB_PREVIEW' ? 'STANDARD' : cloudBackend.deviceTier} ({deviceCapabilities.cpuCores} Cores)
            </span>
          </div>
          <div className="bg-[#050c1f] p-2.5 rounded-xl border border-cyan-950">
            <span className="text-slate-400 block">ADPF / GAME MODE</span>
            <span className="font-bold text-xs text-slate-200">
              {deviceCapabilities.adpfSupported ? 'Supported' : 'Software Pacing'} / {deviceCapabilities.gameModeState}
            </span>
          </div>
          <div className="bg-[#050c1f] p-2.5 rounded-xl border border-cyan-950">
            <span className="text-slate-400 block">REPORTS / CRASHES</span>
            <span className="font-bold text-xs text-emerald-300">
              {performanceReports.length} Perf • {crashDiagnostics.length} Err
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={async () => {
            sound.playSuccess();
            await submitManualPerformanceSnapshot();
            showToast('Performance Snapshot Uploaded');
          }}
          className="w-full py-2 rounded-xl bg-cyan-950/80 border border-cyan-700/60 hover:border-cyan-400 text-cyan-200 text-[11px] font-mono font-bold flex items-center justify-center space-x-1.5 cursor-pointer"
        >
          <FileBarChart2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>Upload Performance Diagnostic Report</span>
        </button>
      </div>

      {/* Language Preferences */}
      <div className="bg-[#071129]/90 border border-cyan-900/50 rounded-2xl p-4 shadow-xl flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center space-x-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-400 shrink-0">
            <Languages className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h4 className="text-xs font-bold text-slate-200">Language / Zaban</h4>
            <p className="text-[10px] text-slate-400">
              {isUr ? 'Roman Urdu active hai' : 'English interface active'}
            </p>
          </div>
        </div>

        <div className="flex bg-slate-900 rounded-xl p-1 border border-cyan-900/60 shrink-0">
          <button
            type="button"
            onClick={() => {
              setLanguage('en');
              showToast('Language: English');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              state.language === 'en'
                ? 'bg-emerald-500 text-black shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            English
          </button>
          <button
            type="button"
            onClick={() => {
              setLanguage('ur');
              showToast('Zaban: Roman Urdu');
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              state.language === 'ur'
                ? 'bg-emerald-500 text-black shadow-[0_0_10px_rgba(16,185,129,0.5)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Roman Urdu
          </button>
        </div>
      </div>

      {/* In-App App Store, Updates & Native Pro Billing (Auto-Detected Active OS Only — Zero Website Links) */}
      <div className="bg-[#071129]/90 border border-cyan-900/50 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2 min-w-0">
            <Download className="w-4 h-4 text-cyan-400 shrink-0" />
            <h3 className="font-orbitron font-bold text-xs text-cyan-300 uppercase tracking-wider truncate">
              {activeStore.storeName} &amp; Updates
            </h3>
          </div>
          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-cyan-950 border border-cyan-700/60 text-cyan-300 shrink-0 tabular-nums">
            {activeStore.platformLabel} · {APP_VERSION}
          </span>
        </div>

        <div className="bg-[#050c1f] border border-cyan-950 rounded-xl p-2.5 text-[10px] font-mono space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">App Store ID:</span>
            <span className="text-slate-200 font-bold truncate">{activeStore.packageId}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-400">Billing Method:</span>
            <span className="text-emerald-300 font-bold">{activeStore.paymentMethod}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={async () => {
              haptics.impactMedium();
              sound.playClick();
              await openPlatformStoreUri(activeStore.key);
              showToast(`Opening ${activeStore.storeName}...`);
            }}
            className="min-h-[42px] py-2 px-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400/60 hover:bg-cyan-500/30 text-cyan-200 text-[10px] font-orbitron font-bold flex items-center justify-center space-x-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{hasStoreUpdate ? 'Update Available' : 'Store Updates'}</span>
          </button>

          <button
            type="button"
            onClick={async () => {
              haptics.selection();
              sound.playClick();
              const res = await shareStoreInviteLink(activeStore.key);
              showToast(
                res.method === 'native_share'
                  ? `Shared ${res.storeName} Link!`
                  : `${res.storeName} Link Copied!`
              );
            }}
            className="min-h-[42px] py-2 px-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400/60 hover:bg-emerald-500/30 text-emerald-200 text-[10px] font-orbitron font-bold flex items-center justify-center space-x-1.5 cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Share / Invite</span>
          </button>
        </div>

        <button
          type="button"
          onClick={async () => {
            haptics.impactMedium();
            sound.playClick();
            await openPlatformStoreUri(activeStore.key);
            showToast(`Pro Billing via ${activeStore.paymentBadge}`);
          }}
          className="w-full min-h-[42px] py-2 px-3 rounded-xl bg-[#040c1f] border border-amber-500/50 hover:border-amber-400 text-amber-200 text-[11px] font-mono font-bold flex items-center justify-between cursor-pointer"
        >
          <span className="flex items-center space-x-1.5">
            <CreditCard className="w-3.5 h-3.5 text-amber-400" />
            <span>Booster Pro Upgrade ({activeStore.paymentMethod})</span>
          </span>
          <span className="text-[10px] text-amber-300">{activeStore.storeName} &gt;</span>
        </button>
      </div>

      {/* Privacy Policy Option (Task 2) */}
      <div 
        onClick={() => {
          sound.playClick();
          setCurrentScreen('privacy_policy');
        }}
        className="bg-[#071129]/90 border border-cyan-900/50 hover:border-cyan-500/60 rounded-2xl p-4 shadow-xl flex items-center justify-between cursor-pointer active:scale-98 transition-all"
      >
        <div className="flex items-center space-x-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-950/80 border border-emerald-800/50 flex items-center justify-center text-emerald-400">
            <Shield className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-200">Privacy Policy</h4>
            <p className="text-[10px] text-slate-400">Global Game Booster Data &amp; Local Firewall Privacy Terms</p>
          </div>
        </div>
        <span className="text-[10px] text-cyan-400 font-mono font-bold bg-cyan-950 px-2.5 py-1 rounded-lg border border-cyan-800/60">
          Open &gt;
        </span>
      </div>

      {/* Footer Branding (Secret: 5-Tap for Admin) */}
      <div 
        onClick={handleFooterLogoTap}
        className="text-center py-3 cursor-pointer select-none group"
      >
        <p className="font-orbitron font-bold text-xs text-cyan-400 tracking-wider group-hover:text-cyan-300">
          BOOSTER PRO
        </p>
        <p className="text-[10px] text-slate-400 font-medium">
          One Booster. All Your Games. • 100% Free Ad-Supported
        </p>
        <span className="text-[9px] text-slate-500 font-mono block mt-0.5">
          {APP_VERSION} · {activeStore.storeName}
        </span>
      </div>

      {/* Admin PIN Modal */}
      {showAdminPin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-xs bg-[#071333] border border-amber-500/60 rounded-3xl p-5 shadow-2xl text-center space-y-3">
            <h3 className="font-orbitron font-bold text-sm text-white">Admin Security Access</h3>
            <p className="text-[11px] text-slate-300">Enter Admin PIN to open Diagnostics &amp; Cloud Portal</p>

            <form onSubmit={handleAdminSubmit} className="space-y-3">
              <input
                type="password"
                maxLength={4}
                autoFocus
                placeholder="Enter PIN"
                value={adminPin}
                onChange={(e) => setAdminPin(e.target.value)}
                className="w-full text-center tracking-widest text-lg font-mono py-2 rounded-xl bg-slate-900 border border-amber-500/40 text-white focus:outline-none focus:border-amber-400"
              />
              {adminPinError && (
                <p className="text-red-400 text-[10px] font-mono">Incorrect PIN!</p>
              )}
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setShowAdminPin(false)}
                  className="py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold font-orbitron"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="py-2 rounded-xl bg-amber-400 text-black text-xs font-bold font-orbitron shadow-md shadow-amber-400/30"
                >
                  Verify
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Explicit User Permission Modal for Clearing App Temp Cache */}
      {showCacheConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="w-full max-w-xs bg-[#071333] border border-cyan-500/60 rounded-3xl p-5 shadow-2xl space-y-3 text-center">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center mx-auto text-cyan-300">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="font-orbitron font-bold text-sm text-white">Clear App Temporary Cache?</h3>
            <p className="text-[11px] text-slate-300 leading-relaxed">
              Removes <strong className="text-cyan-300">{state.storage?.appTempCacheKb ?? 0} KB</strong> of temporary cache files inside Booster Pro only.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => setShowCacheConfirmModal(false)}
                className="py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold font-orbitron cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  setShowCacheConfirmModal(false);
                  const r = await clearTemporaryCache();
                  showToast(r.freedKb > 0 ? `Freed ${r.freedKb} KB Temp Cache` : 'Temp Cache Already Clean');
                }}
                className="py-2 rounded-xl bg-cyan-400 text-black text-xs font-bold font-orbitron cursor-pointer"
              >
                Confirm Clear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Camera Profile Photo Modal (Lazy-Loaded on Demand) */}
      {isCameraModalOpen && (
        <Suspense fallback={null}>
          <CameraPhotoModal
            isOpen={isCameraModalOpen}
            onClose={() => setIsCameraModalOpen(false)}
            onPhotoSelected={async (file: File) => {
              await uploadUserAvatar(file);
              showToast('Profile Photo Saved!');
            }}
          />
        </Suspense>
      )}

      {/* Admin Panel */}
      {isAdminOpen && (
        <Suspense fallback={null}>
          <AdminPanel onClose={() => setIsAdminOpen(false)} />
        </Suspense>
      )}
    </div>
  );
};

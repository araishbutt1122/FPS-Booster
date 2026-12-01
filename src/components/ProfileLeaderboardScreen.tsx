import React, { useEffect, useState, lazy, Suspense } from 'react';
import {
  Trophy,
  Crown,
  Coins,
  Cloud,
  Upload,
  Download,
  RefreshCw,
  Edit3,
  Check,
  Camera,
  UserCheck,
  LogOut,
  Zap,
  Shield,
  Flame,
} from 'lucide-react';
import { useBooster } from '../context/BoosterContext.tsx';
import { computeLevelAndRank, PRESET_GAMER_AVATARS, RANK_THRESHOLDS } from '../utils/aiGameDetector.ts';
import { sound } from '../utils/audio.ts';
import { haptics } from '../utils/haptics.ts';

const CameraPhotoModal = lazy(() =>
  import('./CameraPhotoModal.tsx').then((m) => ({ default: m.CameraPhotoModal }))
);

function formatBoostDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(s / 3600);
  const mins = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (hrs > 0) return `${hrs}h ${mins}m ${rem}s`;
  if (mins > 0) return `${mins}m ${rem}s`;
  return `${rem}s`;
}

export const ProfileLeaderboardScreen: React.FC = () => {
  const {
    userProfile,
    leaderboard,
    isLoadingLeaderboard,
    refreshLeaderboard,
    updateUserProfile,
    uploadUserAvatar,
    linkGoogleProfileAccount,
    unlinkGoogleAccount,
    cloudSettingsStatus,
    saveSettingsToCloud,
    restoreSettingsFromCloud,
  } = useBooster();

  const [isEditingName, setIsEditingName] = useState(false);
  const [draftName, setDraftName] = useState(userProfile.displayName);
  const [isCameraModalOpen, setIsCameraModalOpen] = useState(false);

  useEffect(() => {
    setDraftName(userProfile.displayName);
  }, [userProfile.displayName]);

  useEffect(() => {
    refreshLeaderboard();
  }, [refreshLeaderboard]);

  const levelInfo = computeLevelAndRank(userProfile.xp);
  const totalBoostedSec =
    userProfile.totalBoostSeconds ?? (userProfile.totalBoostMinutes || 0) * 60;

  const handleSaveName = async () => {
    setIsEditingName(false);
    await updateUserProfile({ displayName: draftName });
  };

  return (
    <div className="flex-1 overflow-y-auto px-4 pb-6 pt-1 space-y-4">
      {/* #18 User Profile / Level / Rank / Boost Coins Card */}
      <section className="rounded-3xl bg-gradient-to-br from-[#081a3e] via-[#06122c] to-[#040a1a] border border-cyan-500/45 p-4 shadow-xl space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="relative shrink-0">
              <img
                src={userProfile.photoUrl || '/assets/anime_hero.png'}
                alt={userProfile.displayName}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = '/assets/anime_hero.png';
                }}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-cyan-400 shadow-lg shadow-cyan-500/30 bg-[#040c1f]"
              />
              <button
                type="button"
                onClick={() => {
                  haptics.selection();
                  sound.playClick();
                  setIsCameraModalOpen(true);
                }}
                aria-label="Upload profile photo"
                className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-cyan-400 text-black flex items-center justify-center border-2 border-[#06122c] cursor-pointer shadow"
              >
                <Camera className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="min-w-0 space-y-1">
              {isEditingName ? (
                <div className="flex items-center space-x-1.5">
                  <input
                    type="text"
                    maxLength={48}
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveName();
                    }}
                    className="w-36 bg-[#030917] border border-cyan-400 rounded-lg px-2 py-1 text-xs font-orbitron font-bold text-white focus:outline-none"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={handleSaveName}
                    className="p-1.5 rounded-lg bg-emerald-400 text-black cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-1.5">
                  <h2 className="font-orbitron font-black text-sm text-white truncate">
                    {userProfile.displayName}
                  </h2>
                  <button
                    type="button"
                    onClick={() => setIsEditingName(true)}
                    aria-label="Edit gamer name"
                    className="p-1 text-cyan-400 hover:text-cyan-200 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="flex items-center flex-wrap gap-1.5">
                <span
                  className="text-[10px] font-orbitron font-bold px-2 py-0.5 rounded-full border"
                  style={{
                    color: levelInfo.badgeColor,
                    borderColor: `${levelInfo.badgeColor}66`,
                    backgroundColor: '#030b1d',
                  }}
                >
                  {levelInfo.rank}
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-600/50 text-cyan-300">
                  Lv.{levelInfo.level}
                </span>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-950/90 border border-amber-500/50 text-amber-300 flex items-center space-x-1">
                  <Coins className="w-3 h-3 text-amber-400" />
                  <span>{userProfile.coins}</span>
                </span>
              </div>
            </div>
          </div>

          {userProfile.authProvider === 'google' ? (
            <button
              type="button"
              onClick={unlinkGoogleAccount}
              className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 text-[10px] font-mono flex items-center space-x-1 cursor-pointer shrink-0"
            >
              <LogOut className="w-3 h-3" />
              <span>Linked</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => linkGoogleProfileAccount()}
              className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 border border-cyan-400/60 text-cyan-200 text-[10px] font-mono font-bold flex items-center space-x-1 cursor-pointer shrink-0"
            >
              <UserCheck className="w-3 h-3" />
              <span>Link Google</span>
            </button>
          )}
        </div>

        {/* XP Progress Bar */}
        <div className="space-y-1">
          <div className="flex items-center justify-between text-[10px] font-mono text-slate-300">
            <span>XP: {userProfile.xp} / {levelInfo.nextLevelXp}</span>
            <span className="text-emerald-300 tabular-nums">
              {userProfile.totalBoosts} Boosts · {formatBoostDuration(totalBoostedSec)} Boosted
            </span>
          </div>
          <div className="w-full h-2 rounded-full bg-[#030917] border border-cyan-950 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-emerald-400 to-amber-300 transition-all duration-300"
              style={{ width: `${levelInfo.progressPct}%` }}
            />
          </div>
        </div>

        {/* Preset Gamer Avatar Quick Picker */}
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="text-[10px] font-mono text-slate-400">Quick Avatar:</span>
          <div className="flex items-center space-x-2">
            {PRESET_GAMER_AVATARS.map((av) => (
              <button
                key={av.id}
                type="button"
                onClick={() => updateUserProfile({ photoUrl: av.url })}
                className={`p-0.5 rounded-xl border transition-all cursor-pointer ${
                  userProfile.photoUrl === av.url
                    ? 'border-cyan-400 scale-105 shadow shadow-cyan-500/40'
                    : 'border-slate-700 opacity-75 hover:opacity-100'
                }`}
                title={av.label}
              >
                <img
                  src={av.url}
                  alt={av.label}
                  className="w-8 h-8 rounded-lg object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Rank Ladder Chips */}
        <div className="flex items-center space-x-1 overflow-x-auto pb-0.5">
          {RANK_THRESHOLDS.map((r) => {
            const achieved = userProfile.xp >= r.minXp;
            return (
              <span
                key={r.rank}
                className={`text-[9px] font-mono px-2 py-0.5 rounded-lg border whitespace-nowrap shrink-0 ${
                  achieved
                    ? 'bg-[#040c1f] border-cyan-500/50 text-white font-bold'
                    : 'bg-[#030816] border-slate-800 text-slate-500'
                }`}
              >
                {r.rank} ({r.minXp})
              </span>
            );
          })}
        </div>
      </section>

      {/* #20 Cloud Save Settings (Backup & Cross-Device Restore) */}
      <section className="rounded-2xl bg-[#071129]/95 border border-cyan-900/60 p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-cyan-950 border border-cyan-700/60 flex items-center justify-center text-cyan-300 shrink-0">
              <Cloud className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="font-orbitron font-bold text-xs text-white uppercase">
                Cloud Save Settings
              </h3>
              <p className="text-[10px] font-mono text-slate-400 truncate">
                {cloudSettingsStatus.lastSavedAt
                  ? `Last Backup: ${new Date(cloudSettingsStatus.lastSavedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
                  : 'Sync FPS, Firewall, Favorites & Schedules across phones'}
              </p>
            </div>
          </div>
          <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={cloudSettingsStatus.isSyncing}
            onClick={() => {
              haptics.impactMedium();
              sound.playBoost();
              saveSettingsToCloud();
            }}
            className="py-2.5 px-3 rounded-xl bg-cyan-500/20 border border-cyan-400/70 hover:bg-cyan-500/30 text-cyan-200 text-xs font-orbitron font-bold flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Save to Cloud</span>
          </button>

          <button
            type="button"
            disabled={cloudSettingsStatus.isSyncing}
            onClick={() => {
              haptics.impactMedium();
              sound.playClick();
              restoreSettingsFromCloud();
            }}
            className="py-2.5 px-3 rounded-xl bg-emerald-500/20 border border-emerald-400/70 hover:bg-emerald-500/30 text-emerald-200 text-xs font-orbitron font-bold flex items-center justify-center space-x-1.5 cursor-pointer disabled:opacity-60"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Restore Backup</span>
          </button>
        </div>
      </section>

      {/* #19 Global Leaderboard */}
      <section className="rounded-2xl bg-[#071129]/95 border border-cyan-900/60 p-4 shadow-xl space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Trophy className="w-4 h-4 text-amber-400" />
            <h3 className="font-orbitron font-bold text-xs text-white uppercase tracking-wider">
              Global Booster Leaderboard
            </h3>
          </div>
          <button
            type="button"
            disabled={isLoadingLeaderboard}
            onClick={() => {
              haptics.selection();
              sound.playClick();
              refreshLeaderboard();
            }}
            className="px-2.5 py-1 rounded-lg bg-cyan-950 border border-cyan-700/60 text-cyan-300 text-[10px] font-mono font-bold flex items-center space-x-1 cursor-pointer"
          >
            <RefreshCw className={`w-3 h-3 ${isLoadingLeaderboard ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {leaderboard.length === 0 ? (
          <div className="bg-[#040c1f] border border-cyan-950 rounded-2xl p-4 text-center space-y-2">
            <Crown className="w-6 h-6 text-amber-400 mx-auto" />
            <p className="text-xs font-orbitron font-bold text-white">
              Claim #1 on Booster Pro Global Rank!
            </p>
            <p className="text-[10px] font-mono text-slate-400">
              Tap Boost ON or edit your gamer name above to publish your Level, Rank &amp; Coins live.
            </p>
            <button
              type="button"
              onClick={() => updateUserProfile({ displayName: userProfile.displayName })}
              className="px-3 py-1.5 rounded-xl bg-amber-400 text-black text-[10px] font-orbitron font-bold cursor-pointer"
            >
              Join Global Leaderboard
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {leaderboard.map((row, idx) => {
              const isSelf = row.userId === userProfile.userId;
              return (
                <div
                  key={row.userId}
                  className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 ${
                    isSelf
                      ? 'bg-cyan-950/60 border-cyan-400/75'
                      : 'bg-[#040c1f] border-cyan-950'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-lg font-orbitron font-black text-[11px] flex items-center justify-center shrink-0 ${
                        idx === 0
                          ? 'bg-amber-400 text-black'
                          : idx === 1
                          ? 'bg-slate-300 text-black'
                          : idx === 2
                          ? 'bg-amber-700 text-white'
                          : 'bg-slate-900 text-slate-400'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <img
                      src={row.photoUrl || '/assets/anime_hero.png'}
                      alt={row.displayName}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = '/assets/anime_hero.png';
                      }}
                      className="w-9 h-9 rounded-xl object-cover border border-cyan-500/40 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center space-x-1">
                        <span className="font-orbitron font-bold text-xs text-white truncate">
                          {row.displayName}
                        </span>
                        {isSelf && (
                          <span className="text-[8px] font-mono bg-emerald-400 text-black font-bold px-1 rounded">
                            YOU
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] font-mono text-slate-400 truncate">
                        {row.rank} · Lv.{row.level} · {row.totalBoosts} Boosts
                      </p>
                    </div>
                  </div>

                  <div className="text-right font-mono shrink-0">
                    <span className="text-xs font-bold text-cyan-300 flex items-center justify-end space-x-0.5 tabular-nums">
                      <Zap className="w-3 h-3 text-cyan-400" />
                      <span>{row.xp} XP</span>
                    </span>
                    <span className="text-[10px] text-amber-300 flex items-center justify-end space-x-0.5 tabular-nums">
                      <Flame className="w-2.5 h-2.5" />
                      <span>{row.coins} Coins</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {isCameraModalOpen && (
        <Suspense fallback={null}>
          <CameraPhotoModal
            isOpen={isCameraModalOpen}
            onClose={() => setIsCameraModalOpen(false)}
            onPhotoSelected={uploadUserAvatar}
          />
        </Suspense>
      )}
    </div>
  );
};

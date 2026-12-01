import React, { useState, useEffect, useRef, lazy, Suspense } from 'react';
import { BoosterProvider, useBooster } from './context/BoosterContext.tsx';
import { TopAppBar, BottomNavBar } from './components/Navigation.tsx';
import { HomeScreen } from './components/HomeScreen.tsx';

const FpsGraphicsScreen = lazy(() =>
  import('./components/FpsGraphicsScreen.tsx').then((m) => ({ default: m.FpsGraphicsScreen }))
);
const BlockAppsScreen = lazy(() =>
  import('./components/BlockAppsScreen.tsx').then((m) => ({ default: m.BlockAppsScreen }))
);
const GamingDashboard = lazy(() =>
  import('./components/GamingDashboard.tsx').then((m) => ({ default: m.GamingDashboard }))
);
const SettingsScreen = lazy(() =>
  import('./components/SettingsScreen.tsx').then((m) => ({ default: m.SettingsScreen }))
);
const RewardAdScreen = lazy(() =>
  import('./components/RewardAdScreen.tsx').then((m) => ({ default: m.RewardAdScreen }))
);
const GameVaultScreen = lazy(() =>
  import('./components/GameVaultScreen.tsx').then((m) => ({ default: m.GameVaultScreen }))
);
const PrivacyPolicyScreen = lazy(() =>
  import('./components/PrivacyPolicyScreen.tsx').then((m) => ({ default: m.PrivacyPolicyScreen }))
);
import { FloatingHudWidget } from './components/FloatingHudWidget.tsx';
import {
  Smartphone, 
  Crown, 
  Zap, 
  Shield, 
  Flame, 
  Maximize2,
  AlertTriangle,
  RotateCcw
} from 'lucide-react';
import { sound } from './utils/audio.ts';
import { haptics } from './utils/haptics.ts';
import { reportCrashToFirestore, auth } from './utils/firebase.ts';

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMsg: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMsg: error?.message || 'Unexpected UI error' };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    reportCrashToFirestore({
      id: `CRASH_${Date.now().toString(36)}`,
      userId: auth.currentUser?.uid || 'anonymous',
      message: error?.message || 'React ErrorBoundary Crash',
      stack: `${error?.stack || ''}\n${info?.componentStack || ''}`,
      screen: 'ErrorBoundary',
      platform: 'react',
      appVersion: 'v3.2.0',
      createdAt: Date.now(),
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#030611] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-sm w-full rounded-3xl bg-[#071129] border border-red-500/60 p-6 text-center space-y-4 shadow-2xl">
            <div className="w-14 h-14 rounded-2xl bg-red-950 border border-red-500/50 flex items-center justify-center mx-auto text-red-400">
              <AlertTriangle className="w-7 h-7" />
            </div>
            <h2 className="font-orbitron font-bold text-base text-white">
              Session Recovery Triggered
            </h2>
            <p className="text-xs text-slate-300 font-mono">
              Crash diagnostic logged safely: {this.state.errorMsg}
            </p>
            <button
              onClick={() => this.setState({ hasError: false, errorMsg: '' })}
              className="w-full py-3 rounded-2xl bg-cyan-500 text-black font-orbitron font-bold text-xs uppercase flex items-center justify-center space-x-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restore App</span>
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const MainAppContent: React.FC = () => {
  const { currentScreen, setCurrentScreen, state, logCrashDiagnostic } = useBooster();
  const [deviceFrame, setDeviceFrame] = useState(true);
  const currentScreenRef = useRef(currentScreen);
  currentScreenRef.current = currentScreen;

  useEffect(() => {
    const assetUrls = [
      '/icon.png',
      '/assets/anime_hero.png',
      '/assets/character_home.png',
      '/assets/shield_glow.png',
    ];
    assetUrls.forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });

    const prefetchScreens = () => {
      void import('./components/GameVaultScreen.tsx');
      void import('./components/BlockAppsScreen.tsx');
      void import('./components/RewardAdScreen.tsx');
      void import('./components/SettingsScreen.tsx');
      void import('./components/GamingDashboard.tsx');
      void import('./components/FpsGraphicsScreen.tsx');
      void import('./components/ProfileLeaderboardScreen.tsx');
      void import('./components/PrivacyPolicyScreen.tsx');
    };

    const win = window as unknown as {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof win.requestIdleCallback === 'function') {
      const idleId = win.requestIdleCallback(prefetchScreens, { timeout: 1200 });
      return () => {
        if (typeof win.cancelIdleCallback === 'function') {
          win.cancelIdleCallback(idleId);
        }
      };
    }
    const timer = window.setTimeout(prefetchScreens, 300);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const onWindowError = (event: ErrorEvent) => {
      if (!event?.message) return;
      logCrashDiagnostic(event.message, event.error?.stack, currentScreenRef.current);
    };
    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason =
        event.reason instanceof Error ? event.reason.message : String(event.reason || 'Unhandled Rejection');
      if (reason.includes('permission-denied')) return;
      logCrashDiagnostic(reason, event.reason?.stack, currentScreenRef.current);
    };
    window.addEventListener('error', onWindowError);
    window.addEventListener('unhandledrejection', onUnhandledRejection);
    return () => {
      window.removeEventListener('error', onWindowError);
      window.removeEventListener('unhandledrejection', onUnhandledRejection);
    };
  }, []);

  const renderActiveScreen = () => {
    switch (currentScreen) {
      case 'home':
        return <HomeScreen />;
      case 'fps_graphics':
        return <FpsGraphicsScreen />;
      case 'block_apps':
        return <BlockAppsScreen />;
      case 'dashboard':
        return <GamingDashboard />;
      case 'settings':
        return <SettingsScreen />;
      case 'reward_ad':
        return <RewardAdScreen />;
      case 'game_vault':
        return <GameVaultScreen />;
      case 'profile':
        return <ProfileLeaderboardScreen />;
      case 'privacy_policy':
        return <PrivacyPolicyScreen />;
      default:
        return <HomeScreen />;
    }
  };

  return (
    <div className="min-h-screen bg-[#030611] text-slate-100 flex flex-col items-center justify-center relative overflow-hidden select-none">
      {/* Background Cyber Ambient Lights */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-cyan-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-sky-900/10 rounded-full blur-[150px] pointer-events-none" />

      {/* Top Test Navigation Strip (Quick jump between 7 screens) */}
      <header className="w-full max-w-4xl px-4 py-2 z-40 hidden sm:flex items-center justify-between text-xs">
        <div className="flex items-center space-x-2">
          <div className="w-6 h-6 rounded-lg bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-400 shadow-sm">
            <Zap className="w-3.5 h-3.5" />
          </div>
          <span className="font-orbitron font-extrabold text-sm tracking-wide text-white">
            BOOSTER PRO
          </span>
          <span className="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-800 px-2 py-0.5 rounded font-mono">
            {state.maxHardwareHz}Hz VSYNC
          </span>
        </div>

        {/* Quick Screen Switcher */}
        <div className="flex items-center space-x-1 bg-slate-900/90 border border-cyan-900/60 p-1 rounded-xl shadow-lg">
          <button
            onClick={() => { haptics.selection(); sound.playClick(); setCurrentScreen('home'); }}
            className={`px-2 py-1 rounded-lg font-mono text-[11px] transition-all ${
              currentScreen === 'home' ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Home
          </button>
          <button
            onClick={() => { haptics.selection(); sound.playClick(); setCurrentScreen('game_vault'); }}
            className={`px-2 py-1 rounded-lg font-mono text-[11px] transition-all ${
              currentScreen === 'game_vault' ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Vault
          </button>
          <button
            onClick={() => { haptics.selection(); sound.playClick(); setCurrentScreen('fps_graphics'); }}
            className={`px-2 py-1 rounded-lg font-mono text-[11px] transition-all ${
              currentScreen === 'fps_graphics' ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            FPS
          </button>
          <button
            onClick={() => { haptics.selection(); sound.playClick(); setCurrentScreen('block_apps'); }}
            className={`px-2 py-1 rounded-lg font-mono text-[11px] transition-all ${
              currentScreen === 'block_apps' ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Firewall
          </button>
          <button
            onClick={() => { haptics.selection(); sound.playClick(); setCurrentScreen('dashboard'); }}
            className={`px-2 py-1 rounded-lg font-mono text-[11px] transition-all ${
              currentScreen === 'dashboard' ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            HUD
          </button>
          <button
            onClick={() => { haptics.selection(); sound.playClick(); setCurrentScreen('reward_ad'); }}
            className={`px-2 py-1 rounded-lg font-mono text-[11px] transition-all ${
              currentScreen === 'reward_ad' ? 'bg-emerald-400 text-black font-bold' : 'text-emerald-300/80 hover:text-emerald-200'
            }`}
          >
            Ad
          </button>
          <button
            onClick={() => { haptics.selection(); sound.playClick(); setCurrentScreen('profile'); }}
            className={`px-2 py-1 rounded-lg font-mono text-[11px] transition-all ${
              currentScreen === 'profile' ? 'bg-amber-400 text-black font-bold' : 'text-amber-300/85 hover:text-amber-200'
            }`}
          >
            Rank
          </button>
          <button
            onClick={() => { haptics.selection(); sound.playClick(); setCurrentScreen('settings'); }}
            className={`px-2 py-1 rounded-lg font-mono text-[11px] transition-all ${
              currentScreen === 'settings' ? 'bg-cyan-500 text-black font-bold' : 'text-slate-400 hover:text-white'
            }`}
          >
            Settings
          </button>

          {/* Toggle Device Frame / Fullscreen view */}
          <button
            onClick={() => { haptics.impactLight(); setDeviceFrame(!deviceFrame); }}
            className="p-1.5 text-slate-400 hover:text-cyan-300 ml-1 rounded-lg hover:bg-slate-800"
            title={deviceFrame ? 'Expand to Fullscreen' : 'Show Phone Chassis'}
          >
            {deviceFrame ? <Maximize2 className="w-3.5 h-3.5" /> : <Smartphone className="w-3.5 h-3.5" />}
          </button>
        </div>
      </header>

      {/* Main Container / Mobile Chassis */}
      <main className={`relative z-10 w-full transition-all duration-300 flex flex-col ${
        state.batterySaverMode ? 'brightness-[0.78]' : 'brightness-100'
      } ${
        deviceFrame 
          ? 'max-w-[420px] h-[100dvh] sm:h-[840px] sm:max-h-[92vh] sm:rounded-[42px] sm:border-[8px] sm:border-[#141b2e] sm:shadow-[0_0_50px_rgba(0,191,255,0.25),0_0_100px_rgba(0,0,0,0.9)] overflow-hidden bg-[#050A1A]' 
          : 'max-w-md h-[100dvh] bg-[#050A1A]'
      }`}>
        {/* Subtle Cyber Corner Accents for Phone Chassis */}
        <div className="hidden sm:block absolute top-0 left-1/2 -translate-x-1/2 w-32 h-4 bg-[#141b2e] rounded-b-xl z-50 pointer-events-none">
          <div className="w-3 h-3 rounded-full bg-[#050A1A] mx-auto mt-0.5 border border-slate-700" />
        </div>

        {/* Immersive Top App Bar */}
        <TopAppBar />

        {/* Dynamic Screen View */}
        <div className="flex-1 flex flex-col overflow-hidden relative">
          <Suspense fallback={null}>
            {renderActiveScreen()}
          </Suspense>
        </div>

        {/* #16 Draggable Live Floating HUD Widget */}
        {state.floatingWidgetEnabled && <FloatingHudWidget />}

        {/* Bottom Nav Bar (Monitor, Block Apps, Boost, Ad Time, Settings) */}
        <BottomNavBar />
      </main>

      {/* Footer Feature Pills (Matching Reference Image Bottom Feature Row) */}
      <footer className="w-full max-w-4xl px-4 py-2 hidden sm:flex items-center justify-center space-x-2 text-[10px] text-slate-400 font-mono z-30">
        <span className="flex items-center space-x-1 text-cyan-400">
          <Zap className="w-3 h-3" />
          <span>Device-Best FPS Optimizer</span>
        </span>
        <span>•</span>
        <span className="flex items-center space-x-1 text-emerald-400">
          <Flame className="w-3 h-3" />
          <span>Full Graphics Optimization</span>
        </span>
        <span>•</span>
        <span className="flex items-center space-x-1 text-cyan-400">
          <Shield className="w-3 h-3" />
          <span>VPN Firewall Protection</span>
        </span>
        <span>•</span>
        <span className="flex items-center space-x-1 text-amber-400">
          <Crown className="w-3 h-3" />
          <span>Ad-Earned Boost Time • 100% Free Edition</span>
        </span>
      </footer>
    </div>
  );
};

export default function App() {
  return (
    <AppErrorBoundary>
      <BoosterProvider>
        <MainAppContent />
      </BoosterProvider>
    </AppErrorBoundary>
  );
}

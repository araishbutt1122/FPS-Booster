import React, { useRef, useState } from 'react';
import { GripHorizontal, Zap, Square, X } from 'lucide-react';
import { useBooster } from '../context/BoosterContext.tsx';
import { haptics } from '../utils/haptics.ts';
import { sound } from '../utils/audio.ts';

export const FloatingHudWidget: React.FC = () => {
  const { state, masterBoostActive, handleToggleBoost, updateSetting } = useBooster();
  const [pos, setPos] = useState({ x: 14, y: 66 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);

  if (!state.floatingWidgetEnabled) return null;

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origX: pos.x,
      origY: pos.y,
    };
    (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPos({
      x: Math.max(8, Math.min(220, dragRef.current.origX + dx)),
      y: Math.max(48, Math.min(540, dragRef.current.origY + dy)),
    });
  };

  const onPointerUp = () => {
    dragRef.current = null;
  };

  return (
    <div
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
      className="absolute top-0 left-0 z-40 touch-none select-none"
      aria-label="Floating Live Gaming HUD Widget"
    >
      <div className="flex items-center space-x-1.5 bg-[#040e26]/95 backdrop-blur-md border border-cyan-400/75 rounded-2xl px-2.5 py-1.5 shadow-[0_0_20px_rgba(0,191,255,0.45)] text-[10px] font-mono">
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          className="cursor-grab active:cursor-grabbing text-cyan-400 pr-1 border-r border-cyan-900/70"
          title="Drag Floating HUD"
        >
          <GripHorizontal className="w-3.5 h-3.5" />
        </div>

        <span className="font-orbitron font-bold text-cyan-300 tabular-nums">
          {state.currentFps} FPS
        </span>
        <span className="text-slate-600">·</span>
        <span
          className={`font-bold tabular-nums ${
            state.pingMs > 0 && state.pingMs <= 40
              ? 'text-emerald-300'
              : state.pingMs > 100
              ? 'text-red-400'
              : 'text-amber-300'
          }`}
        >
          {state.pingMs > 0 ? `${state.pingMs}ms` : '--ms'}
        </span>
        <span className="text-slate-600">·</span>
        <span className="text-amber-300 tabular-nums">{state.temperatureC.toFixed(0)}°C</span>

        <button
          type="button"
          onClick={() => {
            haptics.impactLight();
            handleToggleBoost();
          }}
          className={`ml-1 px-1.5 py-0.5 rounded-lg font-orbitron font-bold text-[9px] flex items-center space-x-0.5 cursor-pointer ${
            masterBoostActive ? 'bg-red-500 text-white' : 'bg-cyan-400 text-black'
          }`}
        >
          {masterBoostActive ? <Square className="w-2.5 h-2.5 fill-white" /> : <Zap className="w-2.5 h-2.5 fill-black" />}
          <span>{masterBoostActive ? 'OFF' : 'ON'}</span>
        </button>

        <button
          type="button"
          aria-label="Close Floating Widget"
          onClick={() => {
            sound.playClick();
            updateSetting('floatingWidgetEnabled', false);
          }}
          className="text-slate-400 hover:text-white pl-0.5 cursor-pointer"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};

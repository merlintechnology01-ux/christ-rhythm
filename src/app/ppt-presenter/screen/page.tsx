'use client';

import { useEffect, useState } from 'react';

type PresenterState = {
  primaryText: string;
  secondaryText: string;
  songTitle: string;
  cueIndex: number;
  totalCues: number;
  blank: boolean;
  fontFamily: string;
  fontSize: number;
  textColor: string;
  bgColor: string;
  bgGradient: string;
  bgImage: string;
  dimPercent: number;
};

const DEFAULT_STATE: PresenterState = {
  primaryText: 'Christ Rhythm Presenter',
  secondaryText: 'Waiting for slide from Control Panel...',
  songTitle: '',
  cueIndex: 0,
  totalCues: 0,
  blank: false,
  fontFamily: 'system-ui, sans-serif',
  fontSize: 42,
  textColor: '#ffffff',
  bgColor: '#07131c',
  bgGradient: 'linear-gradient(135deg, #07131c 0%, #0b2230 55%, #134e4a 100%)',
  bgImage: '',
  dimPercent: 35,
};

const SYNC_KEY = 'cr_presenter_state_v1';

export default function PresenterScreenPage() {
  const [state, setState] = useState<PresenterState>(DEFAULT_STATE);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SYNC_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') setState({ ...DEFAULT_STATE, ...parsed });
      }
    } catch {}

    let channel: BroadcastChannel | null = null;
    try {
      channel = new BroadcastChannel('cr-presenter-sync');
      channel.onmessage = (ev) => {
        if (ev?.data?.type === 'STATE' && ev.data.payload) {
          setState({ ...DEFAULT_STATE, ...ev.data.payload });
        }
      };
    } catch {}

    const onStorage = (e: StorageEvent) => {
      if (e.key === SYNC_KEY && e.newValue) {
        try {
          setState({ ...DEFAULT_STATE, ...JSON.parse(e.newValue) });
        } catch {}
      }
    };
    window.addEventListener('storage', onStorage);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'f' || e.key === 'F') {
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        channel?.postMessage({ type: 'CMD', cmd: 'NEXT' });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        channel?.postMessage({ type: 'CMD', cmd: 'PREV' });
      } else if (e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        channel?.postMessage({ type: 'CMD', cmd: 'BLANK' });
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('keydown', onKeyDown);
      channel?.close();
    };
  }, []);

  const bgStyle: React.CSSProperties = state.bgImage
    ? {
        backgroundImage: `url(${state.bgImage})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }
    : state.bgGradient
      ? { background: state.bgGradient }
      : { backgroundColor: state.bgColor };

  if (state.blank) {
    return (
      <div className="fixed inset-0 bg-black flex items-end justify-center pb-4 select-none">
        <span className="text-[10px] text-white/15 tracking-widest uppercase">
          Blank • Press B to restore
        </span>
      </div>
    );
  }

  return (
    <div
      style={bgStyle}
      className="fixed inset-0 flex flex-col items-center justify-center p-10 text-center overflow-hidden select-none"
    >
      {/* Dim overlay so lyrics remain crystal clear */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ backgroundColor: `rgba(0,0,0,${Math.max(0, Math.min(85, state.dimPercent)) / 100})` }}
      />

      {/* Lyrics text */}
      <div className="relative z-10 max-w-6xl w-full space-y-5">
        <div
          style={{
            fontFamily: state.fontFamily,
            fontSize: `${state.fontSize}px`,
            color: state.textColor,
            lineHeight: 1.35,
            textShadow: '0 4px 20px rgba(0,0,0,0.65)',
          }}
          className="font-extrabold whitespace-pre-wrap"
        >
          {state.primaryText}
        </div>

        {state.secondaryText ? (
          <div
            style={{
              fontFamily: state.fontFamily,
              fontSize: `${Math.max(18, Math.round(state.fontSize * 0.68))}px`,
              color: state.textColor,
              opacity: 0.9,
              lineHeight: 1.35,
              textShadow: '0 3px 16px rgba(0,0,0,0.65)',
            }}
            className="font-semibold whitespace-pre-wrap"
          >
            {state.secondaryText}
          </div>
        ) : null}
      </div>

      {/* Subtle brand footer */}
      <div className="absolute bottom-4 inset-x-0 z-10 flex items-center justify-between px-8 text-xs font-bold tracking-widest text-white/60 uppercase">
        <span>{state.songTitle}</span>
        <span>Christ Rhythm • www.christ-rhythm.com</span>
        <span>{state.totalCues > 0 ? `${state.cueIndex + 1} / ${state.totalCues}` : ''}</span>
      </div>
    </div>
  );
}

import React from 'react';
import { getLanguageDirection, t } from '../game/i18n';
import type { AppLanguage } from '../game/types';

interface TitleScreenProps {
  language: AppLanguage;
  onStart: () => void;
  onOpenSettings: () => void;
  onInteractAudio?: () => void;
}

const IraqMapShieldCrest: React.FC<{ className?: string }> = ({ className = 'w-16 h-18' }) => (
  <svg
    viewBox="0 0 92 104"
    className={className}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="titleShieldGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fef08a" />
        <stop offset="42%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#92400e" />
      </linearGradient>
      <linearGradient id="titleMapGold" x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stopColor="#fde047" />
        <stop offset="55%" stopColor="#eab308" />
        <stop offset="100%" stopColor="#b45309" />
      </linearGradient>
      <linearGradient id="titleShieldBg" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#161920" />
        <stop offset="100%" stopColor="#090b0f" />
      </linearGradient>
    </defs>

    {/* Outer heavy gold shield silhouette */}
    <path
      d="M46 4 L84 18 L84 54 C84 74 66 89 46 99 C26 89 8 74 8 54 L8 18 Z"
      fill="url(#titleShieldBg)"
      stroke="url(#titleShieldGold)"
      strokeWidth="4.2"
      strokeLinejoin="round"
    />
    {/* Crisp inner bevel rim */}
    <path
      d="M46 11 L77 23 L77 53 C77 69 62 82 46 91 C30 82 15 69 15 53 L15 23 Z"
      fill="none"
      stroke="rgba(253, 224, 71, 0.35)"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />

    {/* Sculpted Iraq Map Silhouette + Tigris/Euphrates detail */}
    <path
      d="M35 23 L48 24 L56 29 L55 37 L63 45 L62 55 L68 63 L66 71 L58 75 L46 72 L36 62 L24 52 L28 43 L34 36 L32 28 Z"
      fill="url(#titleMapGold)"
      stroke="#fef9c3"
      strokeWidth="0.9"
      strokeLinejoin="round"
    />
    <path
      d="M44 27 C45 36, 48 45, 51 54 C54 61, 59 67, 63 70"
      fill="none"
      stroke="rgba(12, 15, 22, 0.6)"
      strokeWidth="1.35"
      strokeLinecap="round"
    />
    <path
      d="M36 33 C39 42, 44 52, 54 65"
      fill="none"
      stroke="rgba(12, 15, 22, 0.5)"
      strokeWidth="1.15"
      strokeLinecap="round"
    />
  </svg>
);

const GearIconSvg: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
    <path d="M19.14 12.94c.04-.31.06-.63.06-.94s-.02-.63-.06-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96a7.02 7.02 0 0 0-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.04.31-.06.63-.06.94s.02.63.06.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58ZM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6Z" />
  </svg>
);

export const TitleScreen: React.FC<TitleScreenProps> = ({
  language,
  onStart,
  onOpenSettings,
  onInteractAudio,
}) => {
  const dir = getLanguageDirection(language);
  const isLtr = dir === 'ltr';
  const titleText = t(language, 'titleGameName');
  const startLabel = t(language, 'startGame');
  const settingsLabel = t(language, 'settings');

  // Chamfer polygon matches reference image angled left corner on RTL and mirrored on LTR
  const primaryPts = isLtr ? '1.5,1.5 336,1.5 358,58.5 1.5,58.5' : '22,1.5 358.5,1.5 358.5,58.5 1.5,58.5';

  return (
    <div
      dir={dir}
      onPointerDown={onInteractAudio}
      className="title-screen-wrap pointer-events-auto absolute inset-0 z-20 overflow-hidden bg-[#0b0e14]"
    >
      {/* Full-bleed attached sunset Baghdad street & Iraqi military parade artwork */}
      <img
        src="/assets/aistudio/file_00000000f69c821087f1678671b6d30c_324c087a.png"
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        draggable={false}
        className="absolute inset-0 w-full h-full object-cover object-[24%_center] sm:object-center select-none pointer-events-none"
      />

      {/* Seamless canopy shadow on right foliage side so live localized Hero + Buttons sit crisp with zero ghosting */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden sm:block"
        style={{
          background:
            'linear-gradient(270deg, rgba(10,12,16,0.94) 0%, rgba(11,13,17,0.88) 23%, rgba(12,14,18,0.62) 33%, rgba(12,14,18,0.14) 44%, rgba(0,0,0,0) 56%)',
        }}
      />

      {/* Mobile portrait legibility scrim */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 sm:hidden"
        style={{
          background:
            'linear-gradient(180deg, rgba(8,10,14,0.86) 0%, rgba(8,10,14,0.34) 26%, rgba(8,10,14,0.12) 55%, rgba(8,10,14,0.92) 86%, rgba(8,10,14,0.98) 100%)',
        }}
      />

      {/* Interactive Right-Edge Overlay Container (matches exact reference layout) */}
      <div className="relative z-10 w-full h-full flex flex-col justify-between sm:items-end px-4 py-5 sm:px-8 sm:py-8 md:px-12 md:py-12">
        {/* TOP-RIGHT: Gold Double-Bar Accent + Iraq Shield Emblem + Hero Title */}
        <div
          className="title-enter-1 relative flex items-center justify-between sm:justify-end gap-3 sm:gap-4 w-full sm:w-auto sm:mt-4 md:mt-8 max-w-full sm:max-w-[460px]"
          dir="rtl"
        >
          {/* Decorative thin gold horizontal stripes extending cleanly beside crest */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 hidden sm:flex flex-col gap-1.5 z-0"
          >
            <div className="h-[2.5px] w-full bg-gradient-to-r from-transparent via-amber-400/90 to-amber-300" />
            <div className="h-[1px] w-full bg-gradient-to-r from-transparent via-amber-500/55 to-amber-400/80" />
          </div>

          <h1
            className={`relative z-10 font-display-ar font-black tracking-tight text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.96)] leading-[1.08] ${
              isLtr
                ? 'text-2xl sm:text-3xl md:text-[2.35rem] text-left'
                : 'text-3xl sm:text-[2.4rem] md:text-[2.85rem] text-right'
            }`}
            style={{
              backgroundImage: 'linear-gradient(180deg, #ffffff 15%, #e2e8f0 70%, #94a3b8 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              filter: 'drop-shadow(0 3px 12px rgba(0,0,0,0.95))',
            }}
          >
            {titleText}
          </h1>

          <div className="relative z-10 shrink-0 rounded-xl bg-[#0b0d13]/85 p-0.5 shadow-[0_8px_28px_rgba(0,0,0,0.85)]">
            <IraqMapShieldCrest className="title-logo-svg w-14 h-16 sm:w-[70px] sm:h-[78px] md:w-[78px] md:h-[88px]" />
          </div>
        </div>

        {/* LOWER-RIGHT: Two Wide Chamfered Action Bars (Start Game + Settings) */}
        <div
          className="title-enter-2 w-full sm:w-[300px] md:w-[348px] flex flex-col gap-2.5 sm:gap-3.5 sm:mb-8 md:mb-14"
        >
          {/* Primary Gold Chamfered CTA */}
          <button
            type="button"
            data-start="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onInteractAudio?.();
              onStart();
            }}
            className="group relative w-full h-12 sm:h-[52px] md:h-[58px] flex items-center justify-between px-6 sm:px-7 cursor-pointer transition-transform duration-150 hover:scale-[1.015] active:scale-[0.985]"
          >
            <svg
              viewBox="0 0 360 60"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_8px_22px_rgba(245,158,11,0.38)]"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="startBarGold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fde047" />
                  <stop offset="48%" stopColor="#f59e0b" />
                  <stop offset="100%" stopColor="#b45309" />
                </linearGradient>
              </defs>
              <polygon
                points={primaryPts}
                fill="url(#startBarGold)"
                stroke="#fef08a"
                strokeWidth="1.6"
              />
            </svg>

            <span className="relative z-10 flex items-center justify-center gap-3 w-full">
              <svg
                viewBox="0 0 24 24"
                className={`w-5 h-5 sm:w-6 sm:h-6 text-[#090b0f] shrink-0 transition-transform duration-150 ${
                  isLtr ? 'order-1 group-hover:translate-x-0.5' : 'order-1 group-hover:-translate-x-0.5'
                }`}
                fill="currentColor"
                aria-hidden="true"
              >
                <polygon points={isLtr ? '6,4 20,12 6,20' : '6,4 20,12 6,20'} />
              </svg>
              <span className="font-display-ar text-base sm:text-xl font-black text-[#090b0f] tracking-wide order-2">
                {startLabel}
              </span>
            </span>
          </button>

          {/* Secondary Dark Charcoal Silver-Bordered Chamfered Button */}
          <button
            type="button"
            data-open-settings="true"
            onClick={(e) => {
              e.currentTarget.blur();
              onInteractAudio?.();
              onOpenSettings();
            }}
            className="group relative w-full h-12 sm:h-[52px] md:h-[58px] flex items-center justify-between px-6 sm:px-7 cursor-pointer transition-transform duration-150 hover:scale-[1.015] active:scale-[0.985]"
          >
            <svg
              viewBox="0 0 360 60"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 w-full h-full drop-shadow-[0_8px_18px_rgba(0,0,0,0.72)]"
              aria-hidden="true"
            >
              <polygon
                points={primaryPts}
                fill="rgba(16, 19, 25, 0.94)"
                stroke="rgba(226, 232, 240, 0.48)"
                strokeWidth="1.5"
              />
            </svg>

            <span className="relative z-10 flex items-center justify-center gap-3 w-full text-slate-100 group-hover:text-amber-200 transition-colors">
              <GearIconSvg className="w-5 h-5 sm:w-6 sm:h-6 shrink-0 transition-transform duration-300 group-hover:rotate-45 order-1" />
              <span className="font-display-ar text-base sm:text-xl font-bold tracking-wide order-2">
                {settingsLabel}
              </span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

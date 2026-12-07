import React, { useState } from 'react';
import { applyPresetToGraphicsSettings } from '../game/hardware';
import { getLanguageDirection, LANGUAGE_OPTIONS, t } from '../game/i18n';
import type {
  FxDensityPreset,
  GraphicsQualityPreset,
  GraphicsSettings,
  HardwareProfile,
  ShadowQuality,
  TargetFpsLimit,
  TimeOfDay,
  UserGameSettings,
  ViewDistancePreset,
} from '../game/types';

type SettingsTab = 'general' | 'graphics' | 'camera';

interface HardwareSettingsModalProps {
  visible: boolean;
  hardware: HardwareProfile;
  settings: GraphicsSettings;
  userSettings: UserGameSettings;
  muted: boolean;
  timeOfDay: TimeOfDay;
  onApplySettings: (partial: Partial<GraphicsSettings>) => void;
  onUpdateUserSettings: (partial: Partial<UserGameSettings>) => void;
  onToggleMute: () => void;
  onSetTimeOfDay: (tod: TimeOfDay) => void;
  onAutoTune: () => void;
  onClose: () => void;
}

export const HardwareSettingsModal: React.FC<HardwareSettingsModalProps> = ({
  visible,
  hardware,
  settings,
  userSettings,
  muted,
  timeOfDay,
  onApplySettings,
  onUpdateUserSettings,
  onToggleMute,
  onSetTimeOfDay,
  onAutoTune,
  onClose,
}) => {
  const [tab, setTab] = useState<SettingsTab>('general');

  if (!visible) return null;

  const lang = userSettings.language;
  const dir = getLanguageDirection(lang);

  const renderWidth = Math.round(hardware.viewportWidth * settings.resolutionScale);
  const renderHeight = Math.round(hardware.viewportHeight * settings.resolutionScale);

  const presets: Array<{ id: GraphicsQualityPreset; label: string; hint: string }> = [
    { id: 'performance', label: t(lang, 'presetPerformance'), hint: t(lang, 'presetPerformanceHint') },
    { id: 'balanced', label: t(lang, 'presetBalanced'), hint: t(lang, 'presetBalancedHint') },
    { id: 'realistic', label: t(lang, 'presetRealistic'), hint: t(lang, 'presetRealisticHint') },
  ];

  const viewOptions: Array<{ id: ViewDistancePreset; label: string }> = [
    { id: 'near', label: t(lang, 'viewNear') },
    { id: 'medium', label: t(lang, 'viewMedium') },
    { id: 'far', label: t(lang, 'viewFar') },
  ];

  const shadowOptions: Array<{ id: ShadowQuality; label: string }> = [
    { id: 'off', label: t(lang, 'shadowOff') },
    { id: 'low', label: t(lang, 'shadowLow') },
    { id: 'high', label: t(lang, 'shadowHigh') },
  ];

  const fxOptions: Array<{ id: FxDensityPreset; label: string }> = [
    { id: 'minimal', label: t(lang, 'fxMinimal') },
    { id: 'full', label: t(lang, 'fxFull') },
  ];

  const todOptions: Array<{ id: TimeOfDay; label: string }> = [
    { id: 'day', label: t(lang, 'todDay') },
    { id: 'sunset', label: t(lang, 'todSunset') },
    { id: 'night', label: t(lang, 'todNight') },
  ];

  const tabs: Array<{ id: SettingsTab; label: string }> = [
    { id: 'general', label: t(lang, 'tabGeneralAudio') },
    { id: 'graphics', label: t(lang, 'tabGraphicsSmooth') },
    { id: 'camera', label: t(lang, 'tabCameraWorld') },
  ];

  return (
    <div
      dir={dir}
      data-hud-interactive="true"
      data-hardware-settings-modal="true"
      className="pointer-events-auto absolute inset-0 z-50 flex items-center justify-center bg-[#06080d]/85 p-2 sm:p-4"
      onClick={onClose}
    >
      <div
        className="tactical-card w-full max-w-[700px] max-h-[366px] sm:max-h-[88vh] rounded-xl shadow-2xl flex flex-col overflow-hidden text-white"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[#0d0f17]/95 border-b border-white/12 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <svg viewBox="0 0 24 24" className="w-4 h-4 text-amber-300 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.09a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.09a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
            </svg>
            <h2 className="font-display-ar text-xs sm:text-sm font-bold text-slate-100 truncate">
              {t(lang, 'settingsTitle')}
            </h2>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-settings-autotune="true"
              onClick={onAutoTune}
              className="px-2.5 py-1 rounded-md bg-emerald-500/95 hover:bg-emerald-400 text-slate-950 text-[10px] sm:text-xs font-bold cursor-pointer transition-colors"
            >
              {t(lang, 'autoTune')}
            </button>
            <button
              type="button"
              data-settings-close="true"
              aria-label={t(lang, 'close')}
              onClick={onClose}
              className="px-2.5 py-1 rounded-md bg-white/10 hover:bg-white/20 border border-white/15 text-slate-100 text-[10px] sm:text-xs font-bold cursor-pointer transition-colors"
            >
              {t(lang, 'close')} ×
            </button>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="grid grid-cols-3 gap-1.5 px-2.5 py-1.5 bg-[#0b0d14] border-b border-white/10 shrink-0">
          {tabs.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                data-settings-tab={item.id}
                onClick={() => setTab(item.id)}
                className={`py-1.5 px-2 rounded-md border text-[11px] sm:text-xs font-bold cursor-pointer transition-colors ${
                  active
                    ? 'bg-amber-400 border-amber-200 text-slate-950'
                    : 'bg-[#141821] hover:bg-white/10 border-white/12 text-slate-200'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Scrollable Content */}
        <div className="p-2.5 sm:p-3.5 overflow-y-auto space-y-2.5 flex-1 min-h-0">
          {tab === 'general' && (
            <>
              {/* 4-Language Selector */}
              <div className="bg-[#0d0f17]/75 border border-white/10 rounded-lg p-2 sm:p-2.5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-xs font-bold text-amber-300">{t(lang, 'languageLabel')}</span>
                  <span className="text-[10px] text-slate-400">{t(lang, 'languageHint')}</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {LANGUAGE_OPTIONS.map((opt) => {
                    const active = lang === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-settings-lang={opt.id}
                        onClick={() => onUpdateUserSettings({ language: opt.id })}
                        className={`py-2 px-2.5 rounded-lg border text-xs sm:text-sm font-bold cursor-pointer transition-colors ${
                          active
                            ? 'bg-amber-400 border-amber-200 text-slate-950 shadow-sm'
                            : 'bg-[#12151C] hover:bg-white/10 border-white/15 text-slate-100'
                        }`}
                      >
                        {opt.nativeName}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Audio Controls (Master, Murad Alamdar Title Theme, Daytime Birdsong, SFX) */}
              <div className="bg-[#0d0f17]/75 border border-white/10 rounded-lg p-2 sm:p-2.5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-emerald-300">{t(lang, 'audioSectionTitle')}</span>
                  <button
                    type="button"
                    data-settings-mute="true"
                    onClick={onToggleMute}
                    className={`px-2.5 py-1 rounded-md border text-[11px] font-bold cursor-pointer transition-colors ${
                      muted
                        ? 'bg-rose-500/90 border-rose-300 text-white'
                        : 'bg-emerald-500/90 border-emerald-300 text-slate-950'
                    }`}
                  >
                    {t(lang, 'masterMuteLabel')}: {muted ? t(lang, 'muteOn') : t(lang, 'muteOff')}
                  </button>
                </div>

                {/* Title Music (Murad Alamdar Heroic) */}
                <div className="bg-[#121620] border border-white/10 rounded-lg p-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center justify-between sm:justify-start gap-2.5">
                    <button
                      type="button"
                      data-settings-music="true"
                      onClick={() => onUpdateUserSettings({ musicEnabled: !userSettings.musicEnabled })}
                      className={`px-2.5 py-1 rounded border text-[11px] font-bold cursor-pointer shrink-0 ${
                        userSettings.musicEnabled
                          ? 'bg-amber-400 border-amber-200 text-slate-950'
                          : 'bg-slate-800 border-white/15 text-slate-300'
                      }`}
                    >
                      {userSettings.musicEnabled ? t(lang, 'enabled') : t(lang, 'disabled')}
                    </button>
                    <span className="text-xs font-bold text-slate-100">{t(lang, 'titleMusicLabel')}</span>
                  </div>
                  <div className="flex items-center gap-2 sm:w-44">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      data-settings-music-vol="true"
                      aria-label={t(lang, 'titleMusicLabel')}
                      value={Math.round(userSettings.musicVolume * 100)}
                      onChange={(e) => onUpdateUserSettings({ musicVolume: Number(e.target.value) / 100 })}
                      className="w-full accent-amber-400 cursor-pointer"
                    />
                    <span className="font-mono-tactical text-[11px] text-amber-300 w-9 text-end">
                      {Math.round(userSettings.musicVolume * 100)}%
                    </span>
                  </div>
                </div>

                {/* Daytime Birdsong */}
                <div className="bg-[#121620] border border-white/10 rounded-lg p-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center justify-between sm:justify-start gap-2.5">
                    <button
                      type="button"
                      data-settings-birdsong="true"
                      onClick={() => onUpdateUserSettings({ birdsongEnabled: !userSettings.birdsongEnabled })}
                      className={`px-2.5 py-1 rounded border text-[11px] font-bold cursor-pointer shrink-0 ${
                        userSettings.birdsongEnabled
                          ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                          : 'bg-slate-800 border-white/15 text-slate-300'
                      }`}
                    >
                      {userSettings.birdsongEnabled ? t(lang, 'enabled') : t(lang, 'disabled')}
                    </button>
                    <span className="text-xs font-bold text-slate-100">{t(lang, 'birdsongLabel')}</span>
                  </div>
                  <div className="flex items-center gap-2 sm:w-44">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      data-settings-birdsong-vol="true"
                      aria-label={t(lang, 'birdsongLabel')}
                      value={Math.round(userSettings.birdsongVolume * 100)}
                      onChange={(e) => onUpdateUserSettings({ birdsongVolume: Number(e.target.value) / 100 })}
                      className="w-full accent-emerald-400 cursor-pointer"
                    />
                    <span className="font-mono-tactical text-[11px] text-emerald-300 w-9 text-end">
                      {Math.round(userSettings.birdsongVolume * 100)}%
                    </span>
                  </div>
                </div>

                {/* SFX Volume */}
                <div className="bg-[#121620] border border-white/10 rounded-lg p-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-100">{t(lang, 'sfxVolumeLabel')}</span>
                  <div className="flex items-center gap-2 sm:w-44">
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      data-settings-sfx-vol="true"
                      aria-label={t(lang, 'sfxVolumeLabel')}
                      value={Math.round(userSettings.sfxVolume * 100)}
                      onChange={(e) => onUpdateUserSettings({ sfxVolume: Number(e.target.value) / 100 })}
                      className="w-full accent-sky-400 cursor-pointer"
                    />
                    <span className="font-mono-tactical text-[11px] text-sky-300 w-9 text-end">
                      {Math.round(userSettings.sfxVolume * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'graphics' && (
            <>
              {/* Detected Real Device Specs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                <div className="bg-[#0d0f17]/80 border border-white/10 rounded-lg px-2 py-1">
                  <div className="text-[9px] text-slate-400">{t(lang, 'hwActualRes')}</div>
                  <div
                    data-hw-resolution="true"
                    className="font-mono-tactical text-[10.5px] font-bold text-emerald-300"
                  >
                    {renderWidth}×{renderHeight}
                  </div>
                  <div className="text-[8.5px] text-slate-500 font-mono-tactical">
                    {t(lang, 'hwScreen')} {hardware.screenWidth}×{hardware.screenHeight} · {hardware.nativeDpr}x
                  </div>
                </div>

                <div className="bg-[#0d0f17]/80 border border-white/10 rounded-lg px-2 py-1">
                  <div className="text-[9px] text-slate-400">{t(lang, 'hwCpu')}</div>
                  <div
                    data-hw-cpu="true"
                    className="font-mono-tactical text-[10.5px] font-bold text-amber-300"
                  >
                    {hardware.cpuCores ? `${hardware.cpuCores} ${t(lang, 'hwCores')}` : t(lang, 'hwUnknown')}
                  </div>
                  <div className="text-[8.5px] text-slate-500">
                    {hardware.isMobileViewport ? t(lang, 'hwMobileMode') : t(lang, 'hwDesktopMode')}
                  </div>
                </div>

                <div className="bg-[#0d0f17]/80 border border-white/10 rounded-lg px-2 py-1">
                  <div className="text-[9px] text-slate-400">{t(lang, 'hwRam')}</div>
                  <div
                    data-hw-ram="true"
                    className="font-mono-tactical text-[10.5px] font-bold text-sky-300"
                  >
                    {hardware.deviceMemoryGb ? `${hardware.deviceMemoryGb} GB` : t(lang, 'hwUnknown')}
                  </div>
                  <div className="text-[8.5px] text-slate-500 font-mono-tactical">
                    MaxTex {hardware.maxTextureSize}
                  </div>
                </div>

                <div className="bg-[#0d0f17]/80 border border-white/10 rounded-lg px-2 py-1">
                  <div className="text-[9px] text-slate-400">{t(lang, 'hwGpu')}</div>
                  <div
                    data-hw-gpu="true"
                    title={hardware.gpuRenderer}
                    className="text-[10px] font-bold text-slate-200 truncate"
                  >
                    {hardware.gpuRenderer}
                  </div>
                  <div className="text-[8.5px] text-slate-500">
                    {hardware.isSoftwareGl ? t(lang, 'hwSoftGl') : t(lang, 'hwHardGl')}
                  </div>
                </div>
              </div>

              {/* Quality Preset */}
              <div className="bg-[#0d0f17]/65 border border-white/10 rounded-lg p-1.5">
                <div className="text-[10px] font-bold text-slate-300 mb-1">{t(lang, 'qualityPresetLabel')}</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {presets.map((p) => {
                    const active = settings.qualityPreset === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        data-settings-preset={p.id}
                        onClick={() => onApplySettings(applyPresetToGraphicsSettings(p.id, hardware))}
                        className={`px-2 py-1.5 rounded-md border text-center cursor-pointer transition-colors ${
                          active
                            ? 'bg-amber-400/95 border-amber-200 text-slate-950'
                            : 'bg-[#12151C] hover:bg-white/10 border-white/12 text-slate-200'
                        }`}
                      >
                        <div className="text-[11px] font-bold leading-tight">{p.label}</div>
                        <div className={`text-[8.5px] leading-tight mt-0.5 ${active ? 'text-slate-900' : 'text-slate-400'}`}>
                          {p.hint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Supported Resolution Scales & FPS Cap */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <div className="bg-[#0d0f17]/65 border border-white/10 rounded-lg p-1.5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-slate-300">{t(lang, 'renderScaleLabel')}</span>
                    <span className="text-[8.5px] font-mono-tactical text-slate-400">
                      DPR ≤ {hardware.nativeDpr}x
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {hardware.supportedResolutionScales.map((scale) => {
                      const active = Math.abs(settings.resolutionScale - scale) < 0.03;
                      const pxW = Math.round(hardware.viewportWidth * scale);
                      const pxH = Math.round(hardware.viewportHeight * scale);
                      return (
                        <button
                          key={scale}
                          type="button"
                          data-settings-res={scale}
                          onClick={() => onApplySettings({ resolutionScale: scale })}
                          className={`px-2 py-1 rounded-md border text-[9.5px] font-mono-tactical font-bold cursor-pointer transition-colors ${
                            active
                              ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                              : 'bg-[#12151C] hover:bg-white/10 border-white/12 text-slate-200'
                          }`}
                        >
                          {Math.round(scale * 100)}% ({pxW}×{pxH})
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-[#0d0f17]/65 border border-white/10 rounded-lg p-1.5">
                  <div className="text-[10px] font-bold text-slate-300 mb-1">{t(lang, 'fpsLimitLabel')}</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {([30, 60] as TargetFpsLimit[]).map((fps) => {
                      const active = settings.targetFps === fps;
                      return (
                        <button
                          key={fps}
                          type="button"
                          data-settings-fps={fps}
                          onClick={() => onApplySettings({ targetFps: fps })}
                          className={`py-1.5 px-2 rounded-md border text-[10.5px] font-bold cursor-pointer transition-colors ${
                            active
                              ? 'bg-sky-400 border-sky-200 text-slate-950'
                              : 'bg-[#12151C] hover:bg-white/10 border-white/12 text-slate-200'
                          }`}
                        >
                          <span className="font-mono-tactical">{fps} FPS</span>{' '}
                          <span className="text-[9px] opacity-80">
                            · {fps === 30 ? t(lang, 'fpsSave') : t(lang, 'fpsSmooth')}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* View Distance, Shadows & Effects */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                <div className="bg-[#0d0f17]/65 border border-white/10 rounded-lg p-1.5">
                  <div className="text-[10px] font-bold text-slate-300 mb-1">{t(lang, 'viewDistanceLabel')}</div>
                  <div className="grid grid-cols-3 gap-1">
                    {viewOptions.map((v) => {
                      const active = settings.viewDistance === v.id;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          data-settings-view={v.id}
                          onClick={() => onApplySettings({ viewDistance: v.id })}
                          className={`py-1 rounded-md border text-[10px] font-bold cursor-pointer ${
                            active
                              ? 'bg-amber-400 border-amber-200 text-slate-950'
                              : 'bg-[#12151C] hover:bg-white/10 border-white/12 text-slate-200'
                          }`}
                        >
                          {v.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-[#0d0f17]/65 border border-white/10 rounded-lg p-1.5">
                  <div className="text-[10px] font-bold text-slate-300 mb-1">{t(lang, 'shadowsLabel')}</div>
                  <div className="grid grid-cols-3 gap-1">
                    {shadowOptions.map((s) => {
                      const disabled = hardware.isSoftwareGl && s.id !== 'off';
                      const active = settings.shadows === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          disabled={disabled}
                          data-settings-shadow={s.id}
                          onClick={() => onApplySettings({ shadows: s.id })}
                          className={`py-1 rounded-md border text-[10px] font-bold ${
                            disabled
                              ? 'bg-[#12151C]/40 border-white/5 text-slate-600 cursor-not-allowed'
                              : active
                              ? 'bg-emerald-400 border-emerald-200 text-slate-950 cursor-pointer'
                              : 'bg-[#12151C] hover:bg-white/10 border-white/12 text-slate-200 cursor-pointer'
                          }`}
                        >
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="bg-[#0d0f17]/65 border border-white/10 rounded-lg p-1.5">
                  <div className="text-[10px] font-bold text-slate-300 mb-1">{t(lang, 'fxDensityLabel')}</div>
                  <div className="grid grid-cols-2 gap-1">
                    {fxOptions.map((fx) => {
                      const active = settings.fxDensity === fx.id;
                      return (
                        <button
                          key={fx.id}
                          type="button"
                          data-settings-fx={fx.id}
                          onClick={() => onApplySettings({ fxDensity: fx.id })}
                          className={`py-1 rounded-md border text-[10px] font-bold cursor-pointer ${
                            active
                              ? 'bg-cyan-400 border-cyan-200 text-slate-950'
                              : 'bg-[#12151C] hover:bg-white/10 border-white/12 text-slate-200'
                          }`}
                        >
                          {fx.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}

          {tab === 'camera' && (
            <div className="space-y-2">
              {/* Camera FOV */}
              <div className="bg-[#0d0f17]/75 border border-white/10 rounded-lg p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-100">{t(lang, 'fovLabel')}</span>
                <div className="flex items-center gap-2 sm:w-56">
                  <input
                    type="range"
                    min={55}
                    max={90}
                    step={1}
                    data-settings-fov="true"
                    aria-label={t(lang, 'fovLabel')}
                    value={userSettings.baseFov}
                    onChange={(e) => onUpdateUserSettings({ baseFov: Number(e.target.value) })}
                    className="w-full accent-amber-400 cursor-pointer"
                  />
                  <span className="font-mono-tactical text-xs font-bold text-amber-300 w-10 text-end">
                    {userSettings.baseFov}°
                  </span>
                </div>
              </div>

              {/* Look & Aim Sensitivity */}
              <div className="bg-[#0d0f17]/75 border border-white/10 rounded-lg p-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-100">{t(lang, 'sensitivityLabel')}</span>
                <div className="flex items-center gap-2 sm:w-56">
                  <input
                    type="range"
                    min={0.4}
                    max={2.0}
                    step={0.1}
                    data-settings-sensitivity="true"
                    aria-label={t(lang, 'sensitivityLabel')}
                    value={userSettings.lookSensitivity}
                    onChange={(e) => onUpdateUserSettings({ lookSensitivity: Number(e.target.value) })}
                    className="w-full accent-sky-400 cursor-pointer"
                  />
                  <span className="font-mono-tactical text-xs font-bold text-sky-300 w-10 text-end">
                    {userSettings.lookSensitivity.toFixed(1)}x
                  </span>
                </div>
              </div>

              {/* Toggle Switches: Camera Shake & Radar */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  data-settings-shake="true"
                  onClick={() => onUpdateUserSettings({ cameraShakeEnabled: !userSettings.cameraShakeEnabled })}
                  className="bg-[#0d0f17]/75 hover:bg-white/10 border border-white/12 rounded-lg p-2.5 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                >
                  <span className="text-xs font-bold text-slate-100">{t(lang, 'cameraShakeLabel')}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      userSettings.cameraShakeEnabled
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {userSettings.cameraShakeEnabled ? t(lang, 'enabled') : t(lang, 'disabled')}
                  </span>
                </button>

                <button
                  type="button"
                  data-settings-radar="true"
                  onClick={() => onUpdateUserSettings({ showRadar: !userSettings.showRadar })}
                  className="bg-[#0d0f17]/75 hover:bg-white/10 border border-white/12 rounded-lg p-2.5 flex items-center justify-between gap-2 cursor-pointer transition-colors"
                >
                  <span className="text-xs font-bold text-slate-100">{t(lang, 'showRadarLabel')}</span>
                  <span
                    className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      userSettings.showRadar
                        ? 'bg-emerald-400 text-slate-950'
                        : 'bg-slate-800 text-slate-300'
                    }`}
                  >
                    {userSettings.showRadar ? t(lang, 'enabled') : t(lang, 'disabled')}
                  </span>
                </button>
              </div>

              {/* Time of Day Selector */}
              <div className="bg-[#0d0f17]/75 border border-white/10 rounded-lg p-2.5">
                <div className="text-xs font-bold text-slate-200 mb-1.5">{t(lang, 'timeOfDayLabel')}</div>
                <div className="grid grid-cols-3 gap-1.5">
                  {todOptions.map((opt) => {
                    const active = timeOfDay === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        data-settings-tod={opt.id}
                        onClick={() => onSetTimeOfDay(opt.id)}
                        className={`py-1.5 px-2 rounded-md border text-xs font-bold cursor-pointer transition-colors ${
                          active
                            ? 'bg-amber-400 border-amber-200 text-slate-950'
                            : 'bg-[#12151C] hover:bg-white/10 border-white/12 text-slate-200'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

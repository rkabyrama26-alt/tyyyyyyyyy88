import type {
  AppLanguage,
  GraphicsQualityPreset,
  GraphicsSettings,
  HardwareProfile,
  ShadowQuality,
  TargetFpsLimit,
  UserGameSettings,
  ViewDistancePreset,
} from './types';

const STORAGE_KEY = 'sky_aegis_graphics_v2';
const USER_SETTINGS_STORAGE_KEY = 'sky_aegis_user_settings_v1';

export const DEFAULT_USER_GAME_SETTINGS: UserGameSettings = {
  language: 'ar',
  musicEnabled: true,
  musicVolume: 0.72,
  birdsongEnabled: true,
  birdsongVolume: 0.68,
  sfxVolume: 0.85,
  baseFov: 65,
  lookSensitivity: 1.0,
  cameraShakeEnabled: true,
  showRadar: true,
};

function clampNum(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

export function sanitizeUserGameSettings(raw: Partial<UserGameSettings> | null | undefined): UserGameSettings {
  const src = raw ?? {};
  const language: AppLanguage =
    src.language === 'ar' || src.language === 'en' || src.language === 'fa' || src.language === 'ku'
      ? src.language
      : DEFAULT_USER_GAME_SETTINGS.language;

  return {
    language,
    musicEnabled:
      typeof src.musicEnabled === 'boolean' ? src.musicEnabled : DEFAULT_USER_GAME_SETTINGS.musicEnabled,
    musicVolume: Number(clampNum(src.musicVolume, 0, 1, DEFAULT_USER_GAME_SETTINGS.musicVolume).toFixed(2)),
    birdsongEnabled:
      typeof src.birdsongEnabled === 'boolean' ? src.birdsongEnabled : DEFAULT_USER_GAME_SETTINGS.birdsongEnabled,
    birdsongVolume: Number(clampNum(src.birdsongVolume, 0, 1, DEFAULT_USER_GAME_SETTINGS.birdsongVolume).toFixed(2)),
    sfxVolume: Number(clampNum(src.sfxVolume, 0, 1, DEFAULT_USER_GAME_SETTINGS.sfxVolume).toFixed(2)),
    baseFov: Math.round(clampNum(src.baseFov, 55, 90, DEFAULT_USER_GAME_SETTINGS.baseFov)),
    lookSensitivity: Number(
      clampNum(src.lookSensitivity, 0.4, 2.0, DEFAULT_USER_GAME_SETTINGS.lookSensitivity).toFixed(2),
    ),
    cameraShakeEnabled:
      typeof src.cameraShakeEnabled === 'boolean'
        ? src.cameraShakeEnabled
        : DEFAULT_USER_GAME_SETTINGS.cameraShakeEnabled,
    showRadar:
      typeof src.showRadar === 'boolean' ? src.showRadar : DEFAULT_USER_GAME_SETTINGS.showRadar,
  };
}

export function loadStoredUserGameSettings(): UserGameSettings {
  try {
    const rawStr = typeof localStorage !== 'undefined' ? localStorage.getItem(USER_SETTINGS_STORAGE_KEY) : null;
    if (!rawStr) return { ...DEFAULT_USER_GAME_SETTINGS };
    const parsed = JSON.parse(rawStr) as Partial<UserGameSettings>;
    return sanitizeUserGameSettings(parsed);
  } catch {
    return { ...DEFAULT_USER_GAME_SETTINGS };
  }
}

export function saveUserGameSettings(settings: UserGameSettings): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(USER_SETTINGS_STORAGE_KEY, JSON.stringify(sanitizeUserGameSettings(settings)));
    }
  } catch {
    // Ignore storage quota errors in private mode
  }
}

export const VIEW_DISTANCE_METERS: Record<ViewDistancePreset, { far: number; fog: number; lod: number }> = {
  near: { far: 2200, fog: 0.00042, lod: 130 },
  medium: { far: 3600, fog: 0.00028, lod: 205 },
  far: { far: 5400, fog: 0.00022, lod: 310 },
};

/**
 * Computes strictly device-supported resolution pixel-ratio steps so no fake
 * resolution higher than the device's physical display DPR is ever offered.
 */
export function getSupportedResolutionScales(nativeDpr: number, isSoftwareGl: boolean): number[] {
  const safeDpr = Math.max(1, Math.min(3, Number.isFinite(nativeDpr) ? nativeDpr : 1));
  if (isSoftwareGl) {
    return [0.65, 0.85, 1];
  }
  const candidates = [0.65, 0.85, 1, 1.25, 1.5, 2];
  const supported = candidates.filter((s) => s <= safeDpr + 0.01);
  if (!supported.includes(1)) supported.push(1);
  if (safeDpr > 1 && safeDpr < 2 && !supported.some((s) => Math.abs(s - safeDpr) < 0.08)) {
    supported.push(Number(safeDpr.toFixed(2)));
  }
  return Array.from(new Set(supported)).sort((a, b) => a - b);
}

/**
 * Inspects real runtime hardware (screen, DPR, CPU cores, deviceMemory, WebGL GPU renderer)
 * without fabricating unsupported specs.
 */
export function probeDeviceHardware(gl?: WebGLRenderingContext | WebGL2RenderingContext | null): HardwareProfile {
  const hasWindow = typeof window !== 'undefined';
  const hasNav = typeof navigator !== 'undefined';

  const viewportWidth = hasWindow ? Math.max(320, window.innerWidth || 844) : 844;
  const viewportHeight = hasWindow ? Math.max(180, window.innerHeight || 390) : 390;
  const screenWidth = hasWindow && window.screen ? window.screen.width : viewportWidth;
  const screenHeight = hasWindow && window.screen ? window.screen.height : viewportHeight;
  const nativeDpr = hasWindow ? Math.max(1, Math.min(3, window.devicePixelRatio || 1)) : 1;

  const cpuCores =
    hasNav && typeof navigator.hardwareConcurrency === 'number' && navigator.hardwareConcurrency > 0
      ? navigator.hardwareConcurrency
      : null;
  const rawMem = hasNav ? (navigator as unknown as { deviceMemory?: number }).deviceMemory : undefined;
  const deviceMemoryGb = typeof rawMem === 'number' && rawMem > 0 ? rawMem : null;

  let gpuRenderer = 'WebGL';
  let maxTextureSize = 4096;
  let isSoftwareGl = false;

  if (gl) {
    try {
      maxTextureSize = Number(gl.getParameter(gl.MAX_TEXTURE_SIZE)) || 4096;
      const dbg = gl.getExtension('WEBGL_debug_renderer_info');
      const rawRenderer = dbg
        ? String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '')
        : String(gl.getParameter(gl.RENDERER) || '');
      if (rawRenderer.trim()) {
        gpuRenderer = rawRenderer.trim();
      }
      isSoftwareGl = /swiftshader|llvmpipe|software|mesa offscreen|basic render/i.test(gpuRenderer);
    } catch {
      gpuRenderer = 'WebGL';
    }
  }

  const isMobileViewport =
    Math.min(viewportWidth, viewportHeight) <= 600 ||
    (hasNav && navigator.maxTouchPoints > 0);

  return {
    viewportWidth,
    viewportHeight,
    screenWidth,
    screenHeight,
    nativeDpr,
    cpuCores,
    deviceMemoryGb,
    gpuRenderer,
    isSoftwareGl,
    isMobileViewport,
    maxTextureSize,
    supportedResolutionScales: getSupportedResolutionScales(nativeDpr, isSoftwareGl),
  };
}

/**
 * Selects the optimal zero-lag graphics profile automatically tailored strictly to the detected hardware.
 */
export function autoRecommendGraphicsSettings(hw: HardwareProfile): GraphicsSettings {
  const scales = hw.supportedResolutionScales;
  const pickClosest = (target: number): number => {
    let best = scales[0] ?? 1;
    let bestDiff = Infinity;
    for (const s of scales) {
      const d = Math.abs(s - target);
      if (d < bestDiff) {
        bestDiff = d;
        best = s;
      }
    }
    return best;
  };

  if (hw.isSoftwareGl) {
    return {
      qualityPreset: 'performance',
      resolutionScale: pickClosest(0.85),
      targetFps: 30,
      viewDistance: 'near',
      shadows: 'off',
      fxDensity: 'minimal',
    };
  }

  const lowMem = hw.deviceMemoryGb !== null && hw.deviceMemoryGb <= 4;
  const lowCpu = hw.cpuCores !== null && hw.cpuCores <= 4;

  if (hw.isMobileViewport) {
    return {
      qualityPreset: 'performance',
      resolutionScale: pickClosest(lowMem || lowCpu ? 0.65 : 0.85),
      targetFps: 60,
      viewDistance: 'near',
      shadows: 'off',
      fxDensity: 'minimal',
    };
  }

  const highEndDesktop =
    (hw.cpuCores === null || hw.cpuCores >= 6) &&
    (hw.deviceMemoryGb === null || hw.deviceMemoryGb >= 8);

  return {
    qualityPreset: highEndDesktop ? 'balanced' : 'performance',
    resolutionScale: pickClosest(1.0),
    targetFps: 60,
    viewDistance: highEndDesktop ? 'medium' : 'near',
    shadows: 'off',
    fxDensity: highEndDesktop ? 'full' : 'minimal',
  };
}

export function applyPresetToGraphicsSettings(
  preset: GraphicsQualityPreset,
  hw: HardwareProfile,
): GraphicsSettings {
  const scales = hw.supportedResolutionScales;
  const maxScale = scales[scales.length - 1] ?? 1;
  const midScale = scales.includes(1) ? 1 : maxScale;
  const lowScale = scales[0] ?? 0.65;

  if (preset === 'performance') {
    return {
      qualityPreset: 'performance',
      resolutionScale: hw.isMobileViewport ? lowScale : midScale,
      targetFps: 60,
      viewDistance: 'near',
      shadows: 'off',
      fxDensity: 'minimal',
    };
  }

  if (preset === 'balanced') {
    return {
      qualityPreset: 'balanced',
      resolutionScale: midScale,
      targetFps: 60,
      viewDistance: 'medium',
      shadows: hw.isSoftwareGl ? 'off' : 'low',
      fxDensity: 'full',
    };
  }

  return {
    qualityPreset: 'realistic',
    resolutionScale: hw.isSoftwareGl ? midScale : maxScale,
    targetFps: 60,
    viewDistance: 'far',
    shadows: hw.isSoftwareGl ? 'off' : 'high',
    fxDensity: 'full',
  };
}

export function sanitizeGraphicsSettings(
  raw: Partial<GraphicsSettings>,
  hw: HardwareProfile,
): GraphicsSettings {
  const base = autoRecommendGraphicsSettings(hw);
  const scales = hw.supportedResolutionScales;
  const requestedScale = typeof raw.resolutionScale === 'number' ? raw.resolutionScale : base.resolutionScale;
  let snappedScale = scales[0] ?? 1;
  let minDiff = Infinity;
  for (const s of scales) {
    const d = Math.abs(s - requestedScale);
    if (d < minDiff) {
      minDiff = d;
      snappedScale = s;
    }
  }

  const qualityPreset: GraphicsQualityPreset =
    raw.qualityPreset === 'performance' || raw.qualityPreset === 'balanced' || raw.qualityPreset === 'realistic'
      ? raw.qualityPreset
      : base.qualityPreset;

  const targetFps = raw.targetFps === 30 || raw.targetFps === 60 ? raw.targetFps : base.targetFps;

  const viewDistance: ViewDistancePreset =
    raw.viewDistance === 'near' || raw.viewDistance === 'medium' || raw.viewDistance === 'far'
      ? raw.viewDistance
      : base.viewDistance;

  let shadows: ShadowQuality =
    raw.shadows === 'off' || raw.shadows === 'low' || raw.shadows === 'high'
      ? raw.shadows
      : base.shadows;
  if (hw.isSoftwareGl) shadows = 'off';

  const fxDensity = raw.fxDensity === 'minimal' || raw.fxDensity === 'full' ? raw.fxDensity : base.fxDensity;

  return {
    qualityPreset,
    resolutionScale: snappedScale,
    targetFps,
    viewDistance,
    shadows,
    fxDensity,
  };
}

export function loadStoredGraphicsSettings(hw: HardwareProfile): GraphicsSettings {
  try {
    const rawStr = typeof localStorage !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
    if (!rawStr) return autoRecommendGraphicsSettings(hw);
    const parsed = JSON.parse(rawStr) as Partial<GraphicsSettings>;
    return sanitizeGraphicsSettings(parsed, hw);
  } catch {
    return autoRecommendGraphicsSettings(hw);
  }
}

export function saveGraphicsSettings(settings: GraphicsSettings): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    }
  } catch {
    // Ignore storage quota errors in private mode
  }
}

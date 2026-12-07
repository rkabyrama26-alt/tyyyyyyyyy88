import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Globe,
  PhoneCall,
  Play,
  Radio,
  Search,
  Square,
  Volume2,
  X,
  Youtube,
  ChevronDown,
  ExternalLink,
  Wifi,
} from 'lucide-react';
import type { NationId, NationStatus } from '../game/types';

type PhoneTab = 'presidents' | 'youtube' | 'browser' | 'radio';

interface YtSearchResult {
  videoId: string;
  title: string;
  channel: string;
  duration: string;
  thumbnail: string;
}

interface WebSearchResult {
  title: string;
  snippet: string;
  url: string;
}

interface BrowsePageData {
  ok: boolean;
  status: number;
  url: string;
  title: string;
  excerpt: string;
  links: Array<{ label?: string; href?: string; text?: string; url?: string }>;
  frameBlocked?: boolean;
  error?: string;
}

interface RadioPreset {
  id: string;
  label: string;
  url: string;
  tag: string;
}

const RADIO_PRESETS: RadioPreset[] = [
  {
    id: 'bbc_ar',
    label: 'إذاعة بي بي سي عربي',
    url: 'https://stream.live.vc.bbcmedia.co.uk/bbc_arabic_radio',
    tag: 'أخبار مباشرة',
  },
  {
    id: 'mc_doualiya',
    label: 'مونت كارلو الدولية',
    url: 'https://montecarlodoualiya128k.ice.infomaniak.ch/mc-doualiya.mp3',
    tag: 'بث مباشر',
  },
  {
    id: 'soma_drone',
    label: 'إذاعة أجواء تكتيكية هادئة',
    url: 'https://ice1.somafm.com/dronezone-128-mp3',
    tag: 'موسيقى محيطية',
  },
  {
    id: 'soma_groove',
    label: 'إذاعة غروف ساوند',
    url: 'https://ice1.somafm.com/groovesalad-128-mp3',
    tag: 'إيقاع هادئ',
  },
];

const YT_QUICK_QUERIES = [
  { label: 'أخبار مباشرة', q: 'بث مباشر أخبار العراق والعالم' },
  { label: 'القرآن الكريم', q: 'تلاوة القرآن الكريم بث مباشر' },
  { label: 'موسيقى حماسية', q: 'موسيقى عسكرية حماسية' },
  { label: 'أناشيد وطنية', q: 'أناشيد وطنية عراقية' },
];

const BROWSER_BOOKMARKS = [
  { label: 'ويكيبيديا', url: 'https://ar.wikipedia.org/wiki/%D8%A7%D9%84%D8%B9%D8%B1%D8%A7%D9%82' },
  { label: 'الطقس والعلوم', url: 'https://ar.wikipedia.org/wiki/%D8%A8%D8%BA%D8%AF%D8%A7%D8%AF' },
  { label: 'بحث سريع', url: 'بحث: العراق اليوم' },
];

function extractYoutubeId(input: string): string | null {
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  try {
    const u = new URL(trimmed);
    if (u.hostname.includes('youtu.be')) {
      const id = u.pathname.replace(/^\//, '').split('/')[0];
      if (/^[a-zA-Z0-9_-]{11}$/.test(id)) return id;
    }
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v && /^[a-zA-Z0-9_-]{11}$/.test(v)) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      const embedIdx = parts.findIndex((p) => p === 'embed' || p === 'shorts' || p === 'live');
      if (embedIdx >= 0 && parts[embedIdx + 1] && /^[a-zA-Z0-9_-]{11}$/.test(parts[embedIdx + 1])) {
        return parts[embedIdx + 1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

function looksLikeUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed || /\s/.test(trimmed)) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/.*)?$/i.test(trimmed)) return `https://${trimmed}`;
  return null;
}

function formatClockLabel(): string {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, '0');
  const m = String(now.getMinutes()).padStart(2, '0');
  return `${h}:${m}`;
}

interface InGamePhoneProps {
  visible: boolean;
  nations?: NationStatus[];
  onOpenPresidentPhone?: (nationId: NationId) => void;
  onHide: () => void;
  onPlaybackActiveChange?: (active: boolean) => void;
}

export const InGamePhone: React.FC<InGamePhoneProps> = ({
  visible,
  nations = [],
  onOpenPresidentPhone,
  onHide,
  onPlaybackActiveChange,
}) => {
  const [tab, setTab] = useState<PhoneTab>('presidents');
  const [clockLabel, setClockLabel] = useState<string>(() => formatClockLabel());
  const [nationSearch, setNationSearch] = useState('');

  // YouTube state (kept mounted even while hidden)
  const [ytQuery, setYtQuery] = useState('');
  const [ytLoading, setYtLoading] = useState(false);
  const [ytResults, setYtResults] = useState<YtSearchResult[]>([]);
  const [activeVideo, setActiveVideo] = useState<{ id: string; title: string } | null>(null);

  // Web browser state
  const [browserInput, setBrowserInput] = useState('');
  const [browserLoading, setBrowserLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<WebSearchResult[]>([]);
  const [browsePage, setBrowsePage] = useState<BrowsePageData | null>(null);
  const [iframeUrl, setIframeUrl] = useState<string | null>(null);
  const [useReaderMode, setUseReaderMode] = useState(true);

  // Audio / Radio state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [activeAudio, setActiveAudio] = useState<{ label: string; url: string } | null>(null);
  const [audioPaused, setAudioPaused] = useState(true);
  const [customAudioUrl, setCustomAudioUrl] = useState('');
  const [audioError, setAudioError] = useState<string | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setClockLabel(formatClockLabel()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const hasActivePlayback = useMemo(() => {
    return Boolean(activeVideo || (activeAudio && !audioPaused) || iframeUrl);
  }, [activeVideo, activeAudio, audioPaused, iframeUrl]);

  useEffect(() => {
    onPlaybackActiveChange?.(hasActivePlayback);
  }, [hasActivePlayback, onPlaybackActiveChange]);

  const ytEmbedUrl = useMemo(() => {
    if (!activeVideo) return '';
    return `https://www.youtube.com/embed/${encodeURIComponent(activeVideo.id)}?autoplay=1&rel=0&playsinline=1&enablejsapi=1`;
  }, [activeVideo]);

  const filteredNations = useMemo(() => {
    const q = nationSearch.trim().toLowerCase();
    if (!q) return nations;
    return nations.filter((n) => n.nameAr.toLowerCase().includes(q) || n.id.includes(q));
  }, [nations, nationSearch]);

  const runYoutubeSearch = async (queryText: string) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;
    const directId = extractYoutubeId(trimmed);
    if (directId) {
      setActiveVideo({ id: directId, title: trimmed });
      return;
    }
    setYtLoading(true);
    try {
      const res = await fetch(`/api/yt-search?q=${encodeURIComponent(trimmed)}`);
      const data = (await res.json()) as { items?: YtSearchResult[]; results?: YtSearchResult[] };
      const list = Array.isArray(data.items)
        ? data.items
        : Array.isArray(data.results)
        ? data.results
        : [];
      setYtResults(list);
    } catch {
      setYtResults([]);
    } finally {
      setYtLoading(false);
    }
  };

  useEffect(() => {
    if (visible && tab === 'youtube' && ytResults.length === 0) {
      void runYoutubeSearch('بث مباشر أخبار');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, tab]);

  const openWebUrl = async (targetUrl: string) => {
    setBrowserLoading(true);
    setSearchResults([]);
    setBrowserInput(targetUrl);
    try {
      const res = await fetch(`/api/browse?url=${encodeURIComponent(targetUrl)}`);
      const data = (await res.json()) as BrowsePageData;
      setBrowsePage(data);
      setIframeUrl(data.frameBlocked ? null : data.url || targetUrl);
      if (data.frameBlocked) {
        setUseReaderMode(true);
      }
    } catch {
      setBrowsePage({
        ok: false,
        status: 0,
        url: targetUrl,
        title: 'تعذر فتح الرابط',
        excerpt: 'تأكد من كتابة الرابط بشكل صحيح أو جرّب البحث بالكلمات.',
        links: [],
        frameBlocked: true,
      });
      setIframeUrl(null);
    } finally {
      setBrowserLoading(false);
    }
  };

  const runBrowserSubmit = async (rawInput: string) => {
    const trimmed = rawInput.trim();
    if (!trimmed) return;
    if (trimmed.startsWith('بحث:')) {
      const q = trimmed.replace(/^بحث:\s*/, '');
      await runWebSearch(q);
      return;
    }
    const maybeYt = extractYoutubeId(trimmed);
    if (maybeYt) {
      setTab('youtube');
      setActiveVideo({ id: maybeYt, title: trimmed });
      return;
    }
    const parsedUrl = looksLikeUrl(trimmed);
    if (parsedUrl) {
      await openWebUrl(parsedUrl);
      return;
    }
    await runWebSearch(trimmed);
  };

  const runWebSearch = async (queryText: string) => {
    setBrowserLoading(true);
    setBrowsePage(null);
    setIframeUrl(null);
    try {
      const res = await fetch(`/api/web-search?q=${encodeURIComponent(queryText)}`);
      const data = (await res.json()) as { items?: WebSearchResult[]; results?: WebSearchResult[] };
      const list = Array.isArray(data.items)
        ? data.items
        : Array.isArray(data.results)
        ? data.results
        : [];
      setSearchResults(list);
    } catch {
      setSearchResults([]);
    } finally {
      setBrowserLoading(false);
    }
  };

  const playAudioStream = (label: string, url: string) => {
    setAudioError(null);
    setActiveAudio({ label, url });
    setAudioPaused(false);
    const el = audioRef.current;
    if (el) {
      el.src = url;
      el.load();
      void el.play().catch(() => {
        setAudioError('تعذر بدء البث التلقائي، اضغط تشغيل على المشغّل أدناه');
      });
    }
  };

  const stopAllPlayback = () => {
    setActiveVideo(null);
    setIframeUrl(null);
    setBrowsePage(null);
    setActiveAudio(null);
    setAudioPaused(true);
    setAudioError(null);
    const el = audioRef.current;
    if (el) {
      el.pause();
      el.removeAttribute('src');
      el.load();
    }
  };

  return (
    <div
      dir="rtl"
      data-hud-interactive="true"
      data-phone-shell="true"
      data-phone-visible={visible ? 'true' : 'false'}
      aria-hidden={!visible}
      className={`fixed bottom-2.5 left-2.5 z-50 w-[300px] sm:w-[330px] max-w-[92vw] h-[440px] sm:h-[485px] max-h-[88vh] transition-all duration-200 select-none ${
        visible
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-[120%] pointer-events-none'
      }`}
    >
      {/* Side Physical iPhone Hardware Buttons (Natural Titanium) */}
      <span className="pointer-events-none absolute -left-[3px] top-[76px] w-[3px] h-4 rounded-l-sm bg-gradient-to-b from-[#d8d3ca] to-[#7a756c]" />
      <span className="pointer-events-none absolute -left-[3px] top-[104px] w-[3px] h-8 rounded-l-sm bg-gradient-to-b from-[#d8d3ca] to-[#7a756c]" />
      <span className="pointer-events-none absolute -left-[3px] top-[142px] w-[3px] h-8 rounded-l-sm bg-gradient-to-b from-[#d8d3ca] to-[#7a756c]" />
      <span className="pointer-events-none absolute -right-[3px] top-[116px] w-[3px] h-12 rounded-r-sm bg-gradient-to-b from-[#d8d3ca] to-[#7a756c]" />

      {/* Natural Titanium Outer Chassis */}
      <div className="w-full h-full rounded-[42px] p-[3.5px] bg-gradient-to-b from-[#d8d3ca] via-[#8b867d] to-[#56524b] shadow-[0_24px_64px_rgba(0,0,0,0.85)] ring-1 ring-white/25 flex flex-col">
        {/* Glossy Black OLED Glass Inner Bezel */}
        <div className="w-full h-full rounded-[38px] bg-[#000000] p-[6px] flex flex-col overflow-hidden">
          <div className="w-full h-full rounded-[32px] bg-[#090d16] flex flex-col overflow-hidden border border-white/10">
            {/* iOS Status Bar + Dynamic Island */}
            <div
              dir="ltr"
              className="relative flex items-center justify-between px-4 pt-2 pb-1.5 bg-[#050810] text-white shrink-0"
            >
              <span className="text-[11px] font-bold tracking-tight tabular-nums w-12">
                {clockLabel}
              </span>

              {/* Dynamic Island Capsule with Sapphire Front Camera Lens */}
              <div className="h-[22px] w-[96px] rounded-full bg-black border border-white/12 shadow-inner flex items-center justify-between px-2.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] opacity-80" />
                <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-br from-[#1d4ed8] via-[#0b132b] to-black ring-1 ring-sky-400/40" />
              </div>

              {/* 5G Signal Bars + Wi-Fi + Real Battery Pill */}
              <div className="flex items-center gap-1.5 w-12 justify-end">
                <div className="flex items-end gap-[1.5px] h-2.5" aria-hidden="true">
                  <span className="w-[2px] h-1 rounded-[0.5px] bg-white" />
                  <span className="w-[2px] h-1.5 rounded-[0.5px] bg-white" />
                  <span className="w-[2px] h-2 rounded-[0.5px] bg-white" />
                  <span className="w-[2px] h-2.5 rounded-[0.5px] bg-white" />
                </div>
                <Wifi className="w-3 h-3 text-white" />
                <div className="flex items-center gap-[1px]" aria-hidden="true">
                  <div className="w-4 h-2 rounded-[2px] border border-white/80 p-[1px] flex items-center">
                    <div className="w-full h-full rounded-[1px] bg-emerald-400" />
                  </div>
                  <span className="w-[1.5px] h-1 rounded-r bg-white/80" />
                </div>
              </div>
            </div>

            {/* Active App / Call Header */}
            <div className="flex items-center justify-between gap-1.5 px-3 py-1.5 bg-[#0c1322] border-b border-white/10 shrink-0">
              <div className="flex items-center gap-1.5 min-w-0">
                <span
                  className={`w-2 h-2 rounded-full shrink-0 ${
                    hasActivePlayback ? 'bg-emerald-400' : 'bg-sky-400'
                  }`}
                />
                <span className="text-[11px] font-black text-white truncate">
                  {activeVideo
                    ? activeVideo.title
                    : activeAudio && !audioPaused
                    ? activeAudio.label
                    : tab === 'presidents'
                    ? 'الخط الرئاسي'
                    : 'آيفون القيادة'}
                </span>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {hasActivePlayback && (
                  <button
                    type="button"
                    tabIndex={-1}
                    data-phone-stop="true"
                    aria-label="إيقاف التشغيل"
                    onClick={stopAllPlayback}
                    className="px-2 py-0.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-[10px] font-black flex items-center gap-1 cursor-pointer"
                  >
                    <Square className="w-2.5 h-2.5 fill-current" />
                    <span>إيقاف</span>
                  </button>
                )}
                <button
                  type="button"
                  tabIndex={-1}
                  data-phone-hide="true"
                  aria-label="إخفاء الهاتف"
                  onClick={onHide}
                  className="px-2 py-0.5 rounded-full bg-[#1c2436] hover:bg-[#27324a] border border-white/15 text-amber-200 text-[10px] font-black flex items-center gap-0.5 cursor-pointer"
                >
                  <ChevronDown className="w-3 h-3" />
                  <span>إخفاء</span>
                </button>
              </div>
            </div>

            {/* Body Area — Keep media tabs mounted */}
            <div className="relative flex-1 overflow-hidden bg-gradient-to-b from-[#0b1220] via-[#090e1a] to-[#05070e]">
              {/* TAB 0: FOREIGN HEADS OF STATE CONTACTS */}
              <div
                className={`absolute inset-0 flex flex-col p-2.5 gap-2 overflow-y-auto transition-opacity ${
                  tab === 'presidents' ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <div className="flex items-center gap-1.5 shrink-0">
                  <input
                    type="text"
                    data-phone-nation-search="true"
                    value={nationSearch}
                    onChange={(e) => setNationSearch(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                    placeholder="ابحث عن رئيس دولة للاتصال..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-[#161e2e] border border-white/12 text-white text-[11px] outline-none focus:border-emerald-400"
                  />
                </div>

                {filteredNations.length === 0 ? (
                  <div className="text-center text-[11px] text-slate-400 py-8 font-bold">
                    لا توجد دولة مطابقة للبحث
                  </div>
                ) : (
                  <div className="space-y-1.5 pb-1">
                    {filteredNations.map((n) => (
                      <div
                        key={n.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-2xl bg-[#131b2c] border border-white/10"
                      >
                        <div className="min-w-0">
                          <div className="text-[11.5px] font-black text-white truncate">
                            رئيس {n.nameAr}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span
                              className={`text-[9.5px] font-bold ${
                                n.atWar
                                  ? 'text-rose-300'
                                  : n.allied
                                  ? 'text-emerald-300'
                                  : 'text-sky-300'
                              }`}
                            >
                              {n.atWar ? 'حالة حرب — تفاوض هدنة' : n.allied ? 'حليف استراتيجي' : 'علاقة دبلوماسية'}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          tabIndex={-1}
                          data-phone-call-nation={n.id}
                          onClick={() => onOpenPresidentPhone?.(n.id)}
                          className="px-2.5 py-1.5 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-black flex items-center gap-1 cursor-pointer shrink-0 shadow"
                        >
                          <PhoneCall className="w-3 h-3" />
                          <span>اتصال</span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* TAB 1: YOUTUBE */}
              <div
                className={`absolute inset-0 flex flex-col p-2.5 gap-1.5 overflow-y-auto transition-opacity ${
                  tab === 'youtube' ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void runYoutubeSearch(ytQuery);
                  }}
                  className="flex items-center gap-1 shrink-0"
                >
                  <input
                    type="text"
                    data-phone-yt-input="true"
                    value={ytQuery}
                    onChange={(e) => setYtQuery(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                    placeholder="ابحث في يوتيوب أو الصق رابط..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-[#161e2e] border border-white/15 text-white text-[11px] outline-none focus:border-red-400"
                  />
                  <button
                    type="submit"
                    tabIndex={-1}
                    data-phone-yt-search="true"
                    className="px-2.5 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-[11px] font-black flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Search className="w-3 h-3" />
                    <span>بحث</span>
                  </button>
                </form>

                <div className="flex flex-wrap gap-1 shrink-0">
                  {YT_QUICK_QUERIES.map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      tabIndex={-1}
                      onClick={() => {
                        setYtQuery(preset.q);
                        void runYoutubeSearch(preset.q);
                      }}
                      className="px-2 py-0.5 rounded-full bg-[#1a2234] hover:bg-[#243047] border border-white/12 text-[10px] font-bold text-slate-200 cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                {activeVideo && (
                  <div className="rounded-2xl overflow-hidden border border-red-500/40 bg-black shrink-0">
                    <div className="relative w-full aspect-video bg-black">
                      <iframe
                        data-phone-yt-iframe="true"
                        title={activeVideo.title}
                        src={ytEmbedUrl}
                        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    </div>
                    <div className="flex items-center justify-between gap-1 px-2.5 py-1 bg-[#0a0f18] text-[10px]">
                      <span className="text-white font-bold truncate">{activeVideo.title}</span>
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => setActiveVideo(null)}
                        className="text-rose-300 hover:text-rose-200 font-black shrink-0 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {ytLoading && (
                  <div className="text-center text-[11px] text-slate-400 py-3 font-bold">
                    جاري البحث...
                  </div>
                )}

                <div className="space-y-1.5 pb-1">
                  {ytResults.map((item) => {
                    const isCurrent = activeVideo?.id === item.videoId;
                    return (
                      <button
                        key={item.videoId}
                        type="button"
                        tabIndex={-1}
                        data-phone-yt-item={item.videoId}
                        onClick={() => setActiveVideo({ id: item.videoId, title: item.title })}
                        className={`w-full flex items-center gap-2 p-1.5 rounded-2xl border text-right cursor-pointer transition-colors ${
                          isCurrent
                            ? 'bg-red-950/70 border-red-400/80'
                            : 'bg-[#131b2c] hover:bg-[#1a243a] border-white/10'
                        }`}
                      >
                        <div className="relative w-16 h-10 rounded-xl overflow-hidden bg-black shrink-0">
                          {item.thumbnail ? (
                            <img
                              src={item.thumbnail}
                              alt=""
                              className="w-full h-full object-cover"
                              loading="lazy"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none';
                              }}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-red-950/60">
                              <Play className="w-4 h-4 text-red-400" />
                            </div>
                          )}
                          {item.duration && (
                            <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/80 text-[8px] font-bold text-white">
                              {item.duration}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[11px] font-bold text-white line-clamp-2 leading-tight">
                            {item.title}
                          </div>
                          <div className="text-[9px] text-slate-400 truncate mt-0.5">
                            {item.channel}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* TAB 2: WEB BROWSER (Safari Style) */}
              <div
                className={`absolute inset-0 flex flex-col p-2.5 gap-1.5 overflow-y-auto transition-opacity ${
                  tab === 'browser' ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    void runBrowserSubmit(browserInput);
                  }}
                  className="flex items-center gap-1 shrink-0"
                >
                  <input
                    type="text"
                    data-phone-browser-input="true"
                    value={browserInput}
                    onChange={(e) => setBrowserInput(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                    placeholder="رابط موقع أو بحث في سفاري..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-[#161e2e] border border-white/15 text-white text-[11px] outline-none focus:border-sky-400"
                  />
                  <button
                    type="submit"
                    tabIndex={-1}
                    data-phone-browser-go="true"
                    className="px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-[11px] font-black cursor-pointer shrink-0"
                  >
                    انتقال
                  </button>
                </form>

                <div className="flex flex-wrap gap-1 shrink-0">
                  {BROWSER_BOOKMARKS.map((bm) => (
                    <button
                      key={bm.label}
                      type="button"
                      tabIndex={-1}
                      onClick={() => void runBrowserSubmit(bm.url)}
                      className="px-2 py-0.5 rounded-full bg-[#1a2234] hover:bg-[#243047] border border-white/12 text-[10px] font-bold text-sky-200 cursor-pointer"
                    >
                      {bm.label}
                    </button>
                  ))}
                  {iframeUrl && browsePage && (
                    <button
                      type="button"
                      tabIndex={-1}
                      onClick={() => setUseReaderMode((v) => !v)}
                      className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-300/40 text-[10px] font-bold text-amber-200 cursor-pointer"
                    >
                      {useReaderMode ? 'عرض الإطار' : 'وضع القراءة'}
                    </button>
                  )}
                </div>

                {browserLoading && (
                  <div className="text-center text-[11px] text-slate-400 py-4 font-bold">
                    جاري تحميل الصفحة...
                  </div>
                )}

                {!browserLoading && iframeUrl && !useReaderMode && (
                  <div className="flex-1 min-h-[210px] rounded-2xl overflow-hidden border border-sky-500/40 bg-white">
                    <iframe
                      data-phone-browser-iframe="true"
                      title={browsePage?.title || 'المتصفح'}
                      src={iframeUrl}
                      sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                      className="w-full h-full border-0"
                    />
                  </div>
                )}

                {!browserLoading && browsePage && (useReaderMode || !iframeUrl) && (
                  <div className="rounded-2xl bg-[#131b2c] border border-white/12 p-2.5 space-y-2 text-right">
                    <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1">
                      <h4 className="text-xs font-black text-sky-300 leading-snug">{browsePage.title}</h4>
                      <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    </div>
                    <p className="text-[11px] text-slate-200 leading-relaxed whitespace-pre-line">
                      {browsePage.excerpt || browsePage.error || 'لا يوجد نص متاح.'}
                    </p>
                    {browsePage.links.length > 0 && (
                      <div className="pt-1 border-t border-white/10 space-y-1">
                        {browsePage.links.slice(0, 8).map((lnk, idx) => {
                          const targetHref = lnk.href || lnk.url || '';
                          const linkLabel = lnk.label || lnk.text || targetHref;
                          if (!targetHref) return null;
                          return (
                            <button
                              key={`${targetHref}-${idx}`}
                              type="button"
                              tabIndex={-1}
                              onClick={() => void openWebUrl(targetHref)}
                              className="w-full text-right px-2 py-1 rounded-xl bg-[#1b263d] hover:bg-[#243250] text-[10px] font-bold text-sky-300 truncate block cursor-pointer"
                            >
                              {linkLabel}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {!browserLoading && searchResults.length > 0 && (
                  <div className="space-y-1.5">
                    {searchResults.map((item) => (
                      <button
                        key={item.url}
                        type="button"
                        tabIndex={-1}
                        onClick={() => void openWebUrl(item.url)}
                        className="w-full text-right p-2 rounded-2xl bg-[#131b2c] hover:bg-[#1a243a] border border-white/12 space-y-0.5 cursor-pointer"
                      >
                        <div className="text-[11px] font-black text-sky-300 truncate">{item.title}</div>
                        {item.snippet && (
                          <div className="text-[10px] text-slate-300 line-clamp-2">{item.snippet}</div>
                        )}
                      </button>
                    ))}
                  </div>
                )}

                {!browserLoading && !browsePage && searchResults.length === 0 && (
                  <div className="text-center text-[11px] text-slate-400 py-8 font-bold">
                    أدخل كلمة بحث أو رابط موقع للتصفح
                  </div>
                )}
              </div>

              {/* TAB 3: RADIO / AUDIO STREAMS */}
              <div
                className={`absolute inset-0 flex flex-col p-2.5 gap-2 overflow-y-auto transition-opacity ${
                  tab === 'radio' ? 'opacity-100 z-10 pointer-events-auto' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const trimmed = customAudioUrl.trim();
                    if (!trimmed) return;
                    playAudioStream('بث مخصص', trimmed);
                  }}
                  className="flex items-center gap-1 shrink-0"
                >
                  <input
                    type="text"
                    value={customAudioUrl}
                    onChange={(e) => setCustomAudioUrl(e.target.value)}
                    onKeyDown={(e) => e.stopPropagation()}
                    placeholder="رابط بث صوتي مباشر (mp3 / stream)..."
                    className="flex-1 min-w-0 px-2.5 py-1.5 rounded-xl bg-[#161e2e] border border-white/15 text-white text-[11px] outline-none focus:border-emerald-400"
                  />
                  <button
                    type="submit"
                    tabIndex={-1}
                    className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-black cursor-pointer shrink-0"
                  >
                    تشغيل
                  </button>
                </form>

                <div className="space-y-1.5">
                  {RADIO_PRESETS.map((station) => {
                    const active = activeAudio?.url === station.url && !audioPaused;
                    return (
                      <button
                        key={station.id}
                        type="button"
                        tabIndex={-1}
                        data-phone-radio-id={station.id}
                        onClick={() => playAudioStream(station.label, station.url)}
                        className={`w-full flex items-center justify-between gap-2 p-2 rounded-2xl border text-right cursor-pointer transition-colors ${
                          active
                            ? 'bg-emerald-950/80 border-emerald-400/80'
                            : 'bg-[#131b2c] hover:bg-[#1a243a] border-white/12'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <Volume2 className={`w-4 h-4 shrink-0 ${active ? 'text-emerald-300' : 'text-slate-400'}`} />
                          <div className="min-w-0">
                            <div className="text-[11px] font-black text-white truncate">{station.label}</div>
                            <div className="text-[9px] text-slate-400">{station.tag}</div>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black shrink-0">
                          {active ? 'شغّال' : 'تشغيل'}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {audioError && (
                  <div className="text-[10px] text-amber-300 font-bold text-center">{audioError}</div>
                )}

                <div className="mt-auto rounded-2xl bg-[#131b2c] border border-white/12 p-2">
                  <div className="text-[10px] font-bold text-slate-300 mb-1 truncate">
                    {activeAudio ? activeAudio.label : 'اختر محطة أو الصق رابطاً'}
                  </div>
                  <audio
                    ref={audioRef}
                    data-phone-audio="true"
                    controls
                    onPlay={() => setAudioPaused(false)}
                    onPause={() => setAudioPaused(true)}
                    onEnded={() => setAudioPaused(true)}
                    className="w-full h-8"
                  />
                </div>
              </div>
            </div>

            {/* Bottom iOS App Dock */}
            <div className="px-2 py-1.5 bg-[#0c1220] border-t border-white/10 shrink-0">
              <div className="grid grid-cols-4 gap-1">
                <button
                  type="button"
                  tabIndex={-1}
                  data-phone-tab="presidents"
                  onClick={() => setTab('presidents')}
                  className={`py-1.5 rounded-2xl text-[9.5px] font-black flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                    tab === 'presidents'
                      ? 'bg-emerald-600 text-white shadow'
                      : 'bg-[#151e30] text-slate-300 hover:bg-[#1d2942]'
                  }`}
                >
                  <PhoneCall className="w-3.5 h-3.5" />
                  <span>الرؤساء</span>
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  data-phone-tab="youtube"
                  onClick={() => setTab('youtube')}
                  className={`py-1.5 rounded-2xl text-[9.5px] font-black flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                    tab === 'youtube'
                      ? 'bg-red-600 text-white shadow'
                      : 'bg-[#151e30] text-slate-300 hover:bg-[#1d2942]'
                  }`}
                >
                  <Youtube className="w-3.5 h-3.5" />
                  <span>يوتيوب</span>
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  data-phone-tab="browser"
                  onClick={() => setTab('browser')}
                  className={`py-1.5 rounded-2xl text-[9.5px] font-black flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                    tab === 'browser'
                      ? 'bg-sky-600 text-white shadow'
                      : 'bg-[#151e30] text-slate-300 hover:bg-[#1d2942]'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>سفاري</span>
                </button>
                <button
                  type="button"
                  tabIndex={-1}
                  data-phone-tab="radio"
                  onClick={() => setTab('radio')}
                  className={`py-1.5 rounded-2xl text-[9.5px] font-black flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                    tab === 'radio'
                      ? 'bg-amber-600 text-white shadow'
                      : 'bg-[#151e30] text-slate-300 hover:bg-[#1d2942]'
                  }`}
                >
                  <Radio className="w-3.5 h-3.5" />
                  <span>إذاعة</span>
                </button>
              </div>
            </div>

            {/* iOS Home Indicator */}
            <div className="h-3 bg-[#050810] flex items-center justify-center shrink-0">
              <span className="w-24 h-1 rounded-full bg-white/70" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

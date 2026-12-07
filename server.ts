import 'dotenv/config';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import express from 'express';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  SKETCHFAB_ALLOWED_UIDS,
  isValidSketchfabUid,
} from './src/game/sketchfabCatalog.ts';
import { resolvePresidentPhoneTurn } from './src/game/diplomacyTurn.ts';
import type { NationId, NationStatus } from './src/game/types.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT ?? 3000);
const CACHE_DIR = path.resolve(__dirname, '.sketchfab-cache');
const ALLOWED_UIDS = SKETCHFAB_ALLOWED_UIDS;

interface SketchfabDownloadResponse {
  glb?: { url?: string; size?: number };
  gltf?: { url?: string; size?: number };
}

const inFlightDownloads = new Map<string, Promise<Buffer>>();

function getSketchfabToken(): string {
  return (process.env.SKETCHFAB_API_TOKEN ?? '').trim();
}

async function fetchAndCacheSketchfabGlb(uid: string, token: string): Promise<Buffer> {
  const cachePath = path.join(CACHE_DIR, `${uid}.glb`);
  try {
    return await fs.readFile(cachePath);
  } catch {
    // Not cached yet; continue to download from Sketchfab API
  }

  const pending = inFlightDownloads.get(uid);
  if (pending) return pending;

  const task = (async (): Promise<Buffer> => {
    const metaRes = await fetch(`https://api.sketchfab.com/v3/models/${uid}/download`, {
      headers: {
        Authorization: `Token ${token}`,
        Accept: 'application/json',
      },
    });
    if (!metaRes.ok) {
      const errText = await metaRes.text().catch(() => '');
      throw new Error(`Sketchfab API error ${metaRes.status}: ${errText.slice(0, 180)}`);
    }

    const payload = (await metaRes.json()) as SketchfabDownloadResponse;
    const glbUrl = payload.glb?.url;
    if (!glbUrl) {
      throw new Error(`Sketchfab model ${uid} has no direct GLB archive URL`);
    }

    const binRes = await fetch(glbUrl);
    if (!binRes.ok) {
      throw new Error(`Failed to fetch Sketchfab GLB binary (${binRes.status})`);
    }
    const arrayBuf = await binRes.arrayBuffer();
    const buf = Buffer.from(arrayBuf);

    await fs.mkdir(CACHE_DIR, { recursive: true });
    await fs.writeFile(cachePath, buf);
    return buf;
  })();

  inFlightDownloads.set(uid, task);
  try {
    return await task;
  } finally {
    inFlightDownloads.delete(uid);
  }
}

let cachedTokenValidation: { token: string; valid: boolean; expiresAt: number } | null = null;

async function isSketchfabTokenValid(token: string): Promise<boolean> {
  if (!token) return false;
  const now = Date.now();
  if (
    cachedTokenValidation &&
    cachedTokenValidation.token === token &&
    now < cachedTokenValidation.expiresAt
  ) {
    return cachedTokenValidation.valid;
  }

  try {
    const res = await fetch('https://api.sketchfab.com/v3/me', {
      headers: {
        Authorization: `Token ${token}`,
        Accept: 'application/json',
      },
      signal: AbortSignal.timeout(4000),
    });
    const valid = res.ok;
    cachedTokenValidation = {
      token,
      valid,
      expiresAt: now + (valid ? 5 * 60 * 1000 : 60 * 1000),
    };
    return valid;
  } catch {
    cachedTokenValidation = {
      token,
      valid: false,
      expiresAt: now + 30 * 1000,
    };
    return false;
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use('/api/diplomacy', express.json({ limit: '1mb' }));

  app.post('/api/diplomacy/chat', async (req, res) => {
    const apiKey = (process.env.GEMINI_API_KEY ?? '').trim();

    const body = (req.body ?? {}) as {
      nation?: {
        id?: string;
        nameAr?: string;
        tier?: string;
        atWar?: boolean;
        allied?: boolean;
        militaryPower?: number;
        palaceHp?: number;
        arsenal?: {
          tankCount?: number;
          apcCount?: number;
          mlrsCount?: number;
          samBatteryCount?: number;
          aircraftCount?: number;
          arsenalPower?: number;
        };
      };
      messageText?: string;
      history?: Array<{ sender?: string; text?: string }>;
      messages?: Array<{ sender?: string; text?: string }>;
      worldContext?: {
        warCount?: number;
        alliedCount?: number;
        playerCredits?: number;
        playerMilitaryStrength?: number;
      };
      proposedPrice?: number;
      dealLabel?: string;
      isExplicitDealRequest?: boolean;
      pendingProposal?: {
        amount?: number;
        label?: string;
        stage?: string;
      } | null;
    };

    const nationName = String(body.nation?.nameAr ?? '').trim();
    const messageText = String(body.messageText ?? '').trim().slice(0, 600);
    if (!nationName || !messageText) {
      res.status(400).json({ error: 'nation.nameAr and messageText are required.' });
      return;
    }

    const proposedPrice =
      typeof body.proposedPrice === 'number' && Number.isFinite(body.proposedPrice) && body.proposedPrice > 0
        ? Math.round(body.proposedPrice)
        : 0;
    const isExplicitDealRequest = Boolean(body.isExplicitDealRequest || proposedPrice > 0);
    const dealLabel = String(body.dealLabel ?? '').trim().slice(0, 80);

    const buildFallbackResponse = () => {
      const nationObj: NationStatus = {
        id: (String(body.nation?.id || 'ae') as NationId),
        nameAr: nationName,
        code: String(body.nation?.id || 'ae').toUpperCase(),
        tier: body.nation?.tier === 'luxury_modern' ? 'luxury_modern' : body.nation?.tier === 'superpower' ? 'superpower' : 'historic_imperial',
        atWar: Boolean(body.nation?.atWar),
        escalationLevel: body.nation?.atWar ? 2 : 0,
        alertStage: body.nation?.atWar ? 'total_war' : 'peace',
        allied: Boolean(body.nation?.allied),
        securityCoordinated: Boolean(body.nation?.allied),
        wallsIntact: 4,
        wallsTotal: 4,
        militaryPower: Number(body.nation?.militaryPower ?? 1.5),
        palaceHp: Number(body.nation?.palaceHp ?? 100),
        palaceMaxHp: 100,
        presidentWelcoming: !body.nation?.atWar,
        manpowerPool: 50000,
        strategicMissilesReady: 6,
        arsenal: {
          baseGarrisonSoldiers: 500,
          tankCount: Number(body.nation?.arsenal?.tankCount ?? 6),
          apcCount: Number(body.nation?.arsenal?.apcCount ?? 6),
          mlrsCount: Number(body.nation?.arsenal?.mlrsCount ?? 2),
          samBatteryCount: Number(body.nation?.arsenal?.samBatteryCount ?? 2),
          aircraftCount: Number(body.nation?.arsenal?.aircraftCount ?? 4),
          arsenalPower: Number(body.nation?.arsenal?.arsenalPower ?? 120),
        },
      };
      const pending =
        body.pendingProposal && body.pendingProposal.stage === 'awaiting_confirm'
          ? {
              nationId: nationObj.id,
              amount: Number(body.pendingProposal.amount ?? 0),
              label: String(body.pendingProposal.label ?? (dealLabel || 'اتفاق ثنائي')),
              stage: 'awaiting_confirm' as const,
              isCounterOffer: false,
              settled: false,
            }
          : null;
      const turn = resolvePresidentPhoneTurn({
        nation: nationObj,
        messageText,
        proposedPrice,
        dealLabel,
        isExplicitDealRequest,
        pendingProposal: pending,
      });
      return {
        replyText: turn.replyText,
        dealAccepted: turn.dealAccepted,
        makeAllied: turn.makeAllied,
        makePeace: turn.makePeace,
        confirmPendingProposal: turn.confirmPendingProposal,
        proposal: turn.proposal,
      };
    };

    if (!apiKey) {
      res.json(buildFallbackResponse());
      return;
    }

    const historySource = Array.isArray(body.history)
      ? body.history
      : Array.isArray(body.messages)
      ? body.messages
      : [];
    const historyLines = historySource
      .slice(-8)
      .map((m) => `${m.sender === 'commander' ? 'القائد العراقي' : `رئيس ${nationName}`}: ${String(m.text ?? '').slice(0, 260)}`)
      .join('\n');

    const pendingInfo =
      body.pendingProposal && body.pendingProposal.stage === 'awaiting_confirm'
        ? `Pending proposal awaiting commander confirmation: "${String(body.pendingProposal.label ?? '')}" for $${Number(body.pendingProposal.amount ?? 0)}.`
        : 'No pending financial proposal.';

    const arsenal = body.nation?.arsenal;
    const arsenalSummary = arsenal
      ? `ترسانة الدولة: 150 جندي حماية أساسية، ${Number(arsenal.tankCount ?? 0)} دبابة، ${Number(arsenal.mlrsCount ?? 0)} راجمة، ${Number(arsenal.samBatteryCount ?? 0)} بطارية دفاع جوي، ${Number(arsenal.aircraftCount ?? 0)} طائرة.`
      : '';
    const palaceInfo =
      typeof body.nation?.palaceHp === 'number'
        ? `سلامة القصر الرئاسي: ${Math.max(0, Math.round(body.nation.palaceHp))}%.`
        : '';
    const worldInfo = body.worldContext
      ? `الوضع الإقليمي: حلفاء العراق (${Number(body.worldContext.alliedCount ?? 0)})، جبهات الحرب المفتوحة (${Number(body.worldContext.warCount ?? 0)})، ميزانية العراق (${Number(body.worldContext.playerCredits ?? 0)}$)، القوة الميدانية للعراق (${Number(body.worldContext.playerMilitaryStrength ?? 0)} عنصر).`
      : '';

    const systemInstruction = [
      `أنت رئيس دولة "${nationName}" في مكالمة دبلوماسية مباشرة وحقيقية مع القائد العام للقوات المسلحة العراقية.`,
      `حالة العلاقات الحالية: ${body.nation?.atWar ? 'في حالة حرب حالياً' : 'في حالة سلام'}، ${body.nation?.allied ? 'حليف استراتيجي' : 'غير متحالف حالياً'}، مستوى القوة العسكرية ${Number(body.nation?.militaryPower ?? 1.5).toFixed(2)}.`,
      arsenalSummary,
      palaceInfo,
      worldInfo,
      `${pendingInfo}`,
      'قواعد الرد الصارمة:',
      '- أجب باللغة العربية الفصحى الدبلوماسية الراقية وبأسلوب رئاسي واقعي مقتضب (جملة إلى 3 جمل فقط) يتفاعل منطقياً مع كلام القائد وتاريخ الحوار والوضع الميداني.',
      '- في التحيات أو الأحاديث العامة أو الأسئلة السياسية/الأمنية بدون طلب صفقة صريح: لا توقع أي صفقة ولا تفرض تحويلات مالية أبداً (اجعل dealAccepted=false و proposalAmount=0).',
      '- إذا طلب القائد صفقة صريحة أو اقترح سعراً: ناقش السعر بواقعية (قد تقبله أو تقدم عرضاً مضاداً عبر isCounterOffer=true و proposalAmount مناسب لميزانية الدولة).',
      '- إذا كان هناك عرض معلق (awaiting_confirm) وأكده القائد بوضوح (مثل موافق/نعم/تأكيد): اجعل confirmPendingProposal=true.',
      '- إذا طلب القائد وقف إطلاق النار أثناء الحرب ووافقتم: اجعل makePeace=true. وإذا اتفقتم على تحالف صريح: اجعل makeAllied=true.',
    ]
      .filter(Boolean)
      .join('\n');

    const userPrompt = [
      historyLines ? `سجل المحادثة السابق:\n${historyLines}\n` : '',
      `رسالة القائد الآن: "${messageText}"`,
      isExplicitDealRequest
        ? `ملاحظة: هذه الرسالة تتضمن طلب صفقة صريح بعنوان "${dealLabel || 'اتفاق ثنائي'}" وسعر مقترح ${proposedPrice > 0 ? `$${proposedPrice}` : 'غير محدد'}.`
        : 'ملاحظة: هذه رسالة حوار مباشر وليست عرض بيع تلقائي ما لم يذكر القائد صفقة ومبلغاً صراحة.',
    ]
      .filter(Boolean)
      .join('\n');

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              replyText: { type: Type.STRING },
              dealAccepted: { type: Type.BOOLEAN },
              makeAllied: { type: Type.BOOLEAN },
              makePeace: { type: Type.BOOLEAN },
              confirmPendingProposal: { type: Type.BOOLEAN },
              proposalLabel: { type: Type.STRING },
              proposalAmount: { type: Type.INTEGER },
              isCounterOffer: { type: Type.BOOLEAN },
            },
            required: [
              'replyText',
              'dealAccepted',
              'makeAllied',
              'makePeace',
              'confirmPendingProposal',
              'proposalLabel',
              'proposalAmount',
              'isCounterOffer',
            ],
          },
        },
      });

      const raw = (response.text ?? '').trim();
      if (!raw) {
        res.json(buildFallbackResponse());
        return;
      }

      const parsed = JSON.parse(raw) as {
        replyText?: string;
        dealAccepted?: boolean;
        makeAllied?: boolean;
        makePeace?: boolean;
        confirmPendingProposal?: boolean;
        proposalLabel?: string;
        proposalAmount?: number;
        isCounterOffer?: boolean;
      };

      const replyText = String(parsed.replyText ?? '').trim();
      if (!replyText) {
        res.json(buildFallbackResponse());
        return;
      }

      const safeAmount =
        typeof parsed.proposalAmount === 'number' && Number.isFinite(parsed.proposalAmount) && parsed.proposalAmount > 0
          ? Math.min(50000, Math.round(parsed.proposalAmount))
          : 0;
      const dealAccepted = Boolean(parsed.dealAccepted) && safeAmount > 0;

      res.json({
        replyText,
        dealAccepted,
        makeAllied: Boolean(parsed.makeAllied),
        makePeace: Boolean(parsed.makePeace),
        confirmPendingProposal: Boolean(parsed.confirmPendingProposal),
        proposal:
          dealAccepted && safeAmount > 0
            ? {
                label: String(parsed.proposalLabel || dealLabel || 'اتفاق ثنائي').trim() || 'اتفاق ثنائي',
                amount: safeAmount,
                isCounterOffer: Boolean(parsed.isCounterOffer),
              }
            : null,
      });
    } catch {
      res.json(buildFallbackResponse());
    }
  });

  app.get('/api/sketchfab/status', async (_req, res) => {
    const token = getSketchfabToken();
    const valid = await isSketchfabTokenValid(token);
    res.json({
      enabled: valid,
      catalogCount: ALLOWED_UIDS.size,
      source: 'https://sketchfab.com',
    });
  });

  app.get('/api/sketchfab/model/:uid', async (req, res) => {
    const uid = String(req.params.uid ?? '').toLowerCase();
    if (!isValidSketchfabUid(uid)) {
      res.status(400).json({ error: 'Invalid or unapproved Sketchfab model UID' });
      return;
    }

    const token = getSketchfabToken();
    if (!token) {
      res.status(503).json({
        error: 'SKETCHFAB_API_TOKEN is not configured in environment variables',
      });
      return;
    }

    try {
      const glbBuffer = await fetchAndCacheSketchfabGlb(uid, token);
      res.setHeader('Content-Type', 'model/gltf-binary');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(glbBuffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sketchfab download error';
      res.status(502).json({ error: msg });
    }
  });

  const FALLBACK_YT_VIDEOS = [
    {
      videoId: 'jfKfPfyJRdk',
      title: 'Lofi Hip Hop Radio - Beats to Relax/Study to',
      channel: 'Lofi Girl',
      duration: 'LIVE',
      thumbnail: 'https://i.ytimg.com/vi/jfKfPfyJRdk/hqdefault.jpg',
    },
    {
      videoId: '5qap5aO4i9A',
      title: 'Calm Ambient Instrumental Stream',
      channel: 'Lofi Radio',
      duration: 'LIVE',
      thumbnail: 'https://i.ytimg.com/vi/5qap5aO4i9A/hqdefault.jpg',
    },
    {
      videoId: 'b9EkMc79ZSU',
      title: 'Al Jazeera Arabic Live Broadcast - الجزيرة مباشر',
      channel: 'Al Jazeera',
      duration: 'LIVE',
      thumbnail: 'https://i.ytimg.com/vi/b9EkMc79ZSU/hqdefault.jpg',
    },
    {
      videoId: 'DWcJFNfaw9c',
      title: 'Peaceful Night Rain & City Ambience',
      channel: 'Ambient Sound',
      duration: 'LIVE',
      thumbnail: 'https://i.ytimg.com/vi/DWcJFNfaw9c/hqdefault.jpg',
    },
  ];

  function extractYtVideosFromHtml(html: string) {
    const results: Array<{
      videoId: string;
      title: string;
      channel: string;
      duration: string;
      thumbnail: string;
    }> = [];
    const seen = new Set<string>();
    const marker = 'var ytInitialData = ';
    const startIdx = html.indexOf(marker);
    if (startIdx >= 0) {
      const jsonStart = startIdx + marker.length;
      const endIdx = html.indexOf(';</script>', jsonStart);
      if (endIdx > jsonStart) {
        try {
          const data = JSON.parse(html.slice(jsonStart, endIdx));
          const stack: unknown[] = [data];
          while (stack.length > 0 && results.length < 14) {
            const node = stack.pop();
            if (!node || typeof node !== 'object') continue;
            if (Array.isArray(node)) {
              for (let i = node.length - 1; i >= 0; i--) stack.push(node[i]);
              continue;
            }
            const obj = node as Record<string, unknown>;
            const vr = obj.videoRenderer as Record<string, unknown> | undefined;
            if (vr && typeof vr.videoId === 'string' && /^[a-zA-Z0-9_-]{11}$/.test(vr.videoId)) {
              const id = vr.videoId;
              if (!seen.has(id)) {
                seen.add(id);
                const titleObj = vr.title as { runs?: Array<{ text?: string }>; simpleText?: string } | undefined;
                const title =
                  titleObj?.runs?.map((r) => r.text ?? '').join('') ||
                  titleObj?.simpleText ||
                  'YouTube Video';
                const ownerObj = vr.ownerText as { runs?: Array<{ text?: string }> } | undefined;
                const channel = ownerObj?.runs?.[0]?.text || 'YouTube';
                const lenObj = vr.lengthText as { simpleText?: string } | undefined;
                const duration = lenObj?.simpleText || 'LIVE';
                results.push({
                  videoId: id,
                  title: title.slice(0, 110),
                  channel: channel.slice(0, 60),
                  duration: duration.slice(0, 16),
                  thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
                });
              }
            } else {
              for (const val of Object.values(obj)) {
                if (val && typeof val === 'object') stack.push(val);
              }
            }
          }
        } catch {
          // Fall through to regex fallback
        }
      }
    }
    if (results.length === 0) {
      const regex = /"videoId":"([a-zA-Z0-9_-]{11})"[\s\S]{0,400}?"title":\{"runs":\[\{"text":"([^"]{2,120})"/g;
      let match: RegExpExecArray | null;
      while ((match = regex.exec(html)) !== null && results.length < 12) {
        const id = match[1];
        if (seen.has(id)) continue;
        seen.add(id);
        results.push({
          videoId: id,
          title: match[2].replace(/\\u0026/g, '&'),
          channel: 'YouTube',
          duration: 'VIDEO',
          thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
        });
      }
    }
    return results;
  }

  function isPrivateOrBlockedHost(hostname: string): boolean {
    const h = hostname.toLowerCase().trim();
    if (!h) return true;
    if (
      h === 'localhost' ||
      h === '0.0.0.0' ||
      h === '::1' ||
      h === '[::1]' ||
      h.endsWith('.local') ||
      h.endsWith('.internal') ||
      h.endsWith('.localhost')
    ) {
      return true;
    }
    const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
    if (ipv4) {
      const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
      if (a === 10 || a === 127 || a === 0) return true;
      if (a === 169 && b === 254) return true;
      if (a === 192 && b === 168) return true;
      if (a === 172 && b >= 16 && b <= 31) return true;
    }
    if (h.includes(':') && (h.startsWith('fe80') || h.startsWith('fc') || h.startsWith('fd'))) {
      return true;
    }
    return false;
  }

  function decodeHtmlEntities(input: string): string {
    return input
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ');
  }

  app.get('/api/yt-search', async (req, res) => {
    const rawQ = String(req.query.q ?? '').trim().slice(0, 120);
    const query = rawQ || 'اناشيد وطنية عراقية';
    try {
      const ytUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&hl=ar`;
      const ytRes = await fetch(ytUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
          'Accept-Language': 'ar,en;q=0.9',
        },
        signal: AbortSignal.timeout(5000),
      });
      if (!ytRes.ok) {
        res.json({ items: FALLBACK_YT_VIDEOS, live: false });
        return;
      }
      const html = await ytRes.text();
      const items = extractYtVideosFromHtml(html);
      res.json({
        items: items.length > 0 ? items : FALLBACK_YT_VIDEOS,
        live: items.length > 0,
      });
    } catch {
      res.json({ items: FALLBACK_YT_VIDEOS, live: false });
    }
  });

  app.get('/api/browse', async (req, res) => {
    const rawUrl = String(req.query.url ?? '').trim().slice(0, 500);
    if (!rawUrl) {
      res.status(400).json({ error: 'Missing url parameter' });
      return;
    }

    let parsed: URL;
    try {
      parsed = new URL(rawUrl.startsWith('http://') || rawUrl.startsWith('https://') ? rawUrl : `https://${rawUrl}`);
    } catch {
      res.status(400).json({ error: 'Invalid URL' });
      return;
    }

    if ((parsed.protocol !== 'http:' && parsed.protocol !== 'https:') || isPrivateOrBlockedHost(parsed.hostname)) {
      res.status(403).json({ error: 'Blocked URL target' });
      return;
    }

    try {
      const pageRes = await fetch(parsed.toString(), {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Mobile Safari/537.36',
          Accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.8',
          'Accept-Language': 'ar,en;q=0.9',
        },
        signal: AbortSignal.timeout(5500),
      });

      const xfo = (pageRes.headers.get('x-frame-options') ?? '').toLowerCase();
      const csp = (pageRes.headers.get('content-security-policy') ?? '').toLowerCase();
      const frameBlocked = Boolean(xfo) || csp.includes('frame-ancestors');
      const rawHtml = (await pageRes.text()).slice(0, 320_000);

      const titleMatch = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(rawHtml);
      const title = decodeHtmlEntities((titleMatch?.[1] ?? parsed.hostname).replace(/\s+/g, ' ').trim()).slice(0, 120);

      const cleanBody = rawHtml
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ');

      const links: Array<{ label: string; href: string }> = [];
      const seenHref = new Set<string>();
      const linkRegex = /<a[^>]+href=["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi;
      let m: RegExpExecArray | null;
      while ((m = linkRegex.exec(cleanBody)) !== null && links.length < 18) {
        const label = decodeHtmlEntities(m[2].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
        if (label.length < 3 || label.length > 90) continue;
        try {
          const resolved = new URL(m[1], parsed.toString());
          if ((resolved.protocol === 'http:' || resolved.protocol === 'https:') && !isPrivateOrBlockedHost(resolved.hostname)) {
            const href = resolved.toString();
            if (!seenHref.has(href)) {
              seenHref.add(href);
              links.push({ label, href });
            }
          }
        } catch {
          // ignore malformed href
        }
      }

      const plainText = decodeHtmlEntities(
        cleanBody
          .replace(/<\/(p|div|h1|h2|h3|h4|li|tr)>/gi, '\n')
          .replace(/<[^>]+>/g, ' ')
          .replace(/[ \t]+/g, ' ')
          .replace(/\n{2,}/g, '\n')
          .trim(),
      ).slice(0, 4000);

      res.json({
        ok: pageRes.ok,
        status: pageRes.status,
        url: pageRes.url || parsed.toString(),
        title,
        excerpt: plainText,
        links,
        frameBlocked,
      });
    } catch {
      res.status(502).json({ error: 'Unable to fetch target page' });
    }
  });

  app.get('/api/web-search', async (req, res) => {
    const query = String(req.query.q ?? '').trim().slice(0, 120);
    if (!query) {
      res.json({ items: [] });
      return;
    }
    const isArabic = /[\u0600-\u06FF]/.test(query);
    const host = isArabic ? 'ar.wikipedia.org' : 'en.wikipedia.org';
    try {
      const apiUrl = `https://${host}/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=10&utf8=1&format=json`;
      const r = await fetch(apiUrl, {
        headers: { 'User-Agent': 'SkyAegisPhoneBrowser/1.0' },
        signal: AbortSignal.timeout(4500),
      });
      if (!r.ok) {
        res.json({ items: [] });
        return;
      }
      const data = (await r.json()) as {
        query?: { search?: Array<{ title?: string; snippet?: string }> };
      };
      const items = (data.query?.search ?? []).map((item) => {
        const title = String(item.title ?? 'Article');
        const snippet = String(item.snippet ?? '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/\s+/g, ' ')
          .trim();
        return {
          title,
          snippet,
          url: `https://${host}/wiki/${encodeURIComponent(title.replace(/ /g, '_'))}`,
        };
      });
      res.json({ items });
    } catch {
      res.json({ items: [] });
    }
  });

  const httpServer = http.createServer(app);
  const isProduction = process.env.NODE_ENV === 'production';
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: { server: httpServer },
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});

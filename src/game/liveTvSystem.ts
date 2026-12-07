import Hls from 'hls.js';
import * as THREE from 'three';
import type { HouseTvAnchor } from './buildingInteriors';

/**
 * 13 Real Live Arabic & International .m3u8 HLS TV Channels assigned deterministically
 * across residential houses, skyscrapers, embassies, and presidential palaces.
 * Played directly inside 3D in-world television screens with zero popups or external redirects.
 */
export const LIVE_TV_STREAM_URLS: readonly string[] = [
  'https://live.alarabiya.net/alarabiapublish/alarabiya.smil/playlist.m3u8',
  'https://live.alarabiya.net/alarabiapublish/alhadath.smil/playlist.m3u8',
  'https://ktvlive.online/stream/hls/ch3.m3u8',
  'https://bucharest.zeuscdn724.com/lb0/CH-AL-MA/index.m3u8',
  'https://bucharest.zeuscdn724.com/lb0/H9/index.m3u8',
  'https://stream.wpbond.com/live/karbalatv.m3u8',
  'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-1-na/eec141533c90dd34722c503a296dd0d8/index.m3u8',
  'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-iraq/e38c44b1b43474e1c39cb5b90203691e/index.m3u8',
  'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-4/24f134f1cd63db9346439e6b6ca6ed/index.m3u8',
  'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-5/ee6b000cee0629411b666ab26cb13e9b/index.m3u8',
  'https://shd-gcp-live.edgenextcdn.net/live/bitmovin-mbc-masr-2/754931856515075b0aabf0e583495c68/index.m3u8',
  'https://shd-gcp-live.lg.mncdn.com/live/bitmovin-mbc-masr/956eac069c78a35d47245db6cdbb1575/index.m3u8',
  'https://shd-amg-fast.edgenextcdn.net/tx010/playlist.m3u8?aws.manifestfilter=video_height:144-720;video_codec:H264&video_height=144-720',
];

export type ExtraTvAnchorInput = Omit<HouseTvAnchor, 'channelIndex'> & { channelIndex?: number };

const POOL_SIZE = 2;
const PRELOAD_RANGE = 22.0; // Start loading .m3u8 as player approaches building exterior
const PRELOAD_RANGE_SQ = PRELOAD_RANGE * PRELOAD_RANGE;
const RELEASE_RANGE = 26.5; // Hysteresis keep-alive range before stopping stream
const RELEASE_RANGE_SQ = RELEASE_RANGE * RELEASE_RANGE;
const DOOR_PEEK_RANGE_SQ = 144.0; // Show live TV screen through open doorway within 12m
const AUDIO_RANGE = 15.0;
const STREAM_STALL_SWITCH_SEC = 3.8;
const MAX_FAILOVER_HOPS = 2;

const _projScreenMatrix = new THREE.Matrix4();
const _frustum = new THREE.Frustum();
const _forwardVec = new THREE.Vector3();
const _toAnchorVec = new THREE.Vector3();
const _probeSphere = new THREE.Sphere();

interface PooledTvSlot {
  video: HTMLVideoElement;
  hls: Hls | null;
  videoTex: THREE.VideoTexture;
  fallbackCanvas: HTMLCanvasElement;
  fallbackCtx: CanvasRenderingContext2D;
  fallbackTex: THREE.CanvasTexture;
  mat: THREE.MeshBasicMaterial;
  mesh: THREE.Mesh;
  anchorId: string | null;
  anchor: HouseTvAnchor | null;
  channelIndex: number;
  activeChannelIndex: number;
  hasVideoFrame: boolean;
  streamFailed: boolean;
  failoverAttempts: number;
  bindStartTime: number;
  lastFallbackTick: number;
}

function hashAnchorChannel(id: string): number {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % LIVE_TV_STREAM_URLS.length;
}

function isPointInsideBounds(
  px: number,
  py: number,
  pz: number,
  b: HouseTvAnchor['bounds'],
): boolean {
  if (py < -0.25 || py > b.maxY) return false;
  const dx = px - b.cx;
  const dz = pz - b.cz;
  const cosY = Math.cos(-b.yaw);
  const sinY = Math.sin(-b.yaw);
  const lx = dx * cosY - dz * sinY;
  const lz = dx * sinY + dz * cosY;
  return Math.abs(lx) <= b.hw && Math.abs(lz) <= b.hd;
}

function distanceSqToBuildingBounds(
  px: number,
  pz: number,
  b: HouseTvAnchor['bounds'],
): number {
  const dx = px - b.cx;
  const dz = pz - b.cz;
  const cosY = Math.cos(-b.yaw);
  const sinY = Math.sin(-b.yaw);
  const lx = dx * cosY - dz * sinY;
  const lz = dx * sinY + dz * cosY;
  const ox = Math.max(0, Math.abs(lx) - b.hw);
  const oz = Math.max(0, Math.abs(lz) - b.hd);
  return ox * ox + oz * oz;
}

/**
 * Pooled Low-Latency Live HLS (.m3u8) 3D In-World Television & Spatial Room Audio System.
 * - Max 2 pooled `<video>` + `hls.js` + `VideoTexture` instances (60 FPS locked)
 * - Smart proximity preloading as player approaches within 22m before entering the doorway
 * - Ultra-fast live-edge startup (`startLevel: 0`, `liveSyncDurationCount: 1`) + automatic channel failover
 * - Frustum culling & LOD upload skip when out-of-view or outdoors behind walls
 * - Immediate spatial room audio when inside any building, muted automatically outdoors
 */
export class LiveTvSystem {
  private readonly anchors: HouseTvAnchor[];
  private readonly slots: PooledTvSlot[] = [];
  private readonly sharedPlaneGeo = new THREE.PlaneGeometry(1, 1);
  private readonly root = new THREE.Group();
  private userUnlocked = false;
  private disposed = false;

  private readonly onGesture = (): void => {
    this.userUnlocked = true;
    for (const s of this.slots) {
      if (s.anchorId && s.video.paused && !s.streamFailed) {
        void s.video.play().catch(() => {});
      }
    }
  };

  constructor(parentScene: THREE.Scene, rawAnchors: ExtraTvAnchorInput[]) {
    this.anchors = rawAnchors.map((a) => ({
      ...a,
      channelIndex:
        a.channelIndex !== undefined
          ? ((a.channelIndex % LIVE_TV_STREAM_URLS.length) + LIVE_TV_STREAM_URLS.length) %
            LIVE_TV_STREAM_URLS.length
          : hashAnchorChannel(a.id),
    }));

    parentScene.add(this.root);

    for (let i = 0; i < POOL_SIZE; i++) {
      const video = document.createElement('video');
      video.playsInline = true;
      video.muted = true;
      video.volume = 0;
      video.autoplay = true;
      video.loop = false;
      video.preload = 'auto';
      video.crossOrigin = 'anonymous';

      const videoTex = new THREE.VideoTexture(video);
      videoTex.colorSpace = THREE.SRGBColorSpace;
      videoTex.minFilter = THREE.LinearFilter;
      videoTex.magFilter = THREE.LinearFilter;
      videoTex.generateMipmaps = false;

      const fallbackCanvas = document.createElement('canvas');
      fallbackCanvas.width = 256;
      fallbackCanvas.height = 144;
      const fallbackCtx = fallbackCanvas.getContext('2d')!;
      const fallbackTex = new THREE.CanvasTexture(fallbackCanvas);
      fallbackTex.colorSpace = THREE.SRGBColorSpace;
      fallbackTex.minFilter = THREE.LinearFilter;

      const mat = new THREE.MeshBasicMaterial({
        color: 0xffffff,
        map: fallbackTex,
        toneMapped: false,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });

      const mesh = new THREE.Mesh(this.sharedPlaneGeo, mat);
      mesh.visible = false;
      mesh.frustumCulled = true;
      this.root.add(mesh);

      const slot: PooledTvSlot = {
        video,
        hls: null,
        videoTex,
        fallbackCanvas,
        fallbackCtx,
        fallbackTex,
        mat,
        mesh,
        anchorId: null,
        anchor: null,
        channelIndex: 0,
        activeChannelIndex: 0,
        hasVideoFrame: false,
        streamFailed: false,
        failoverAttempts: 0,
        bindStartTime: 0,
        lastFallbackTick: -1,
      };

      const promoteVideoFrame = () => {
        if (this.disposed || !slot.anchorId) return;
        if (video.readyState >= 2 && video.videoWidth > 0) {
          if (!slot.hasVideoFrame) {
            slot.hasVideoFrame = true;
            slot.mat.map = slot.videoTex;
            slot.mat.needsUpdate = true;
          }
          if (slot.mesh.visible) {
            slot.videoTex.needsUpdate = true;
          }
        }
      };

      video.addEventListener('loadeddata', promoteVideoFrame);
      video.addEventListener('canplay', promoteVideoFrame);
      video.addEventListener('playing', promoteVideoFrame);
      video.addEventListener('timeupdate', promoteVideoFrame);
      const rVfc = (video as HTMLVideoElement & {
        requestVideoFrameCallback?: (cb: () => void) => number;
      }).requestVideoFrameCallback;
      if (typeof rVfc === 'function') {
        const onFrame = () => {
          if (this.disposed) return;
          promoteVideoFrame();
          rVfc.call(video, onFrame);
        };
        rVfc.call(video, onFrame);
      }

      video.addEventListener('error', () => {
        if (!slot.anchorId) return;
        slot.streamFailed = true;
        slot.hasVideoFrame = false;
        slot.mat.map = slot.fallbackTex;
        slot.mat.needsUpdate = true;
      });

      this.slots.push(slot);
    }

    if (typeof window !== 'undefined') {
      window.addEventListener('pointerdown', this.onGesture, { passive: true });
      window.addEventListener('keydown', this.onGesture, { passive: true });
    }
  }

  private drawBroadcastFallback(slot: PooledTvSlot, elapsedTime: number): void {
    const ctx = slot.fallbackCtx;
    const ch = slot.channelIndex;
    const t = elapsedTime;

    // Sleek dark ambient studio OLED monitor sheen (subtle, photorealistic while stream syncs)
    const grad = ctx.createLinearGradient(0, 0, 256, 144);
    grad.addColorStop(0, '#0a1019');
    grad.addColorStop(0.55, '#111b2a');
    grad.addColorStop(1, '#080d14');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 144);

    // Subtle soft broadcast studio light sweep
    const sweepX = ((t * 38) % 320) - 64;
    const sGrad = ctx.createLinearGradient(sweepX, 0, sweepX + 56, 144);
    sGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sGrad.addColorStop(0.5, 'rgba(148, 197, 255, 0.075)');
    sGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sGrad;
    ctx.fillRect(sweepX, 0, 56, 144);

    // Minimalist live studio desk horizon & subtle warm amber/blue accent bar
    const accents = ['#b91c1c', '#1d4ed8', '#047857', '#b45309', '#0f766e'];
    const accent = accents[ch % accents.length];
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(14, 14, 228, 92);
    ctx.fillStyle = accent;
    ctx.fillRect(0, 120, 256, 12);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    const barOff = -((t * 28) % 96);
    for (let x = barOff; x < 260; x += 48) {
      ctx.fillRect(x, 124, 30, 4);
    }

    slot.fallbackTex.needsUpdate = true;
  }

  private positionSlotMesh(slot: PooledTvSlot, anchor: HouseTvAnchor): void {
    // Push 0.008m forward along TV screen normal (+Z rotated by yaw) to eliminate any backing Z-fighting
    const nx = Math.sin(anchor.yaw) * 0.008;
    const nz = Math.cos(anchor.yaw) * 0.008;
    slot.mesh.position.set(anchor.pos.x + nx, anchor.pos.y, anchor.pos.z + nz);
    slot.mesh.rotation.set(0, anchor.yaw, 0);
    slot.mesh.scale.set(anchor.width, anchor.height, 1);
  }

  private startChannelOnSlot(
    slot: PooledTvSlot,
    anchor: HouseTvAnchor,
    channelIdx: number,
    elapsedTime: number,
  ): void {
    slot.hasVideoFrame = false;
    slot.streamFailed = false;
    slot.activeChannelIndex = channelIdx;
    slot.bindStartTime = elapsedTime;
    slot.mat.map = slot.fallbackTex;
    slot.mat.needsUpdate = true;

    this.releaseSlotStream(slot);

    const streamUrl = LIVE_TV_STREAM_URLS[channelIdx % LIVE_TV_STREAM_URLS.length];
    slot.video.muted = true;
    slot.video.volume = 0;

    if (Hls.isSupported()) {
      const hls = new Hls({
        enableWorker: true,
        lowLatencyMode: true,
        startLevel: 0,
        liveSyncDurationCount: 1,
        liveMaxLatencyDurationCount: 4,
        initialLiveManifestSize: 1,
        startFragPrefetch: true,
        maxBufferLength: 3.5,
        maxMaxBufferLength: 8,
        maxBufferSize: 12 * 1000 * 1000,
        backBufferLength: 0,
        fragLoadingTimeOut: 4500,
        manifestLoadingTimeOut: 3200,
        levelLoadingTimeOut: 3200,
        manifestLoadingMaxRetry: 1,
        levelLoadingMaxRetry: 1,
        fragLoadingMaxRetry: 1,
        nudgeMaxRetry: 3,
      });
      slot.hls = hls;
      hls.on(Hls.Events.ERROR, (_evt, data) => {
        if (data.fatal) {
          slot.streamFailed = true;
          slot.hasVideoFrame = false;
          slot.mat.map = slot.fallbackTex;
          slot.mat.needsUpdate = true;
          hls.destroy();
          if (slot.hls === hls) slot.hls = null;
        }
      });
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        if (!this.disposed && slot.anchorId === anchor.id) {
          void slot.video.play().catch(() => {});
        }
      });
      hls.loadSource(streamUrl);
      hls.attachMedia(slot.video);
    } else if (slot.video.canPlayType('application/vnd.apple.mpegurl')) {
      slot.video.src = streamUrl;
      void slot.video.play().catch(() => {});
    } else {
      slot.streamFailed = true;
    }
  }

  private bindSlotToAnchor(slot: PooledTvSlot, anchor: HouseTvAnchor, elapsedTime: number): void {
    slot.anchorId = anchor.id;
    slot.anchor = anchor;
    slot.channelIndex = anchor.channelIndex;
    slot.failoverAttempts = 0;
    slot.lastFallbackTick = -1;
    this.positionSlotMesh(slot, anchor);
    this.drawBroadcastFallback(slot, elapsedTime);
    this.startChannelOnSlot(slot, anchor, anchor.channelIndex, elapsedTime);
  }

  private releaseSlotStream(slot: PooledTvSlot): void {
    if (slot.hls) {
      slot.hls.destroy();
      slot.hls = null;
    }
    slot.video.pause();
    slot.video.muted = true;
    slot.video.volume = 0;
    slot.video.removeAttribute('src');
    slot.video.load();
  }

  private unbindSlot(slot: PooledTvSlot): void {
    if (slot.anchorId === null && !slot.mesh.visible) return;
    slot.anchorId = null;
    slot.anchor = null;
    slot.hasVideoFrame = false;
    slot.mesh.visible = false;
    this.releaseSlotStream(slot);
  }

  public update(
    camera: THREE.Camera,
    playerPos: THREE.Vector3,
    isGroundMode: boolean,
    globalMuted: boolean,
    elapsedTime: number,
  ): void {
    if (this.disposed || this.anchors.length === 0) return;

    camera.updateMatrixWorld();
    _projScreenMatrix.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    _frustum.setFromProjectionMatrix(_projScreenMatrix);
    camera.getWorldDirection(_forwardVec);

    // 1. Airborne / non-ground mode: immediately release all .m3u8 HLS streams (0 background CPU/bandwidth)
    if (!isGroundMode) {
      for (let sIdx = 0; sIdx < POOL_SIZE; sIdx++) {
        this.unbindSlot(this.slots[sIdx]);
      }
      return;
    }

    // 2. Locate currently entered building (if any) AND closest approaching buildings within PRELOAD_RANGE
    let insideAnchor: HouseTvAnchor | null = null;
    let bestInsideDistSq = Infinity;

    let bestApproach1: HouseTvAnchor | null = null;
    let bestScore1 = Infinity;
    let bestApproach2: HouseTvAnchor | null = null;
    let bestScore2 = Infinity;

    const boundIds = new Set<string>();
    for (let sIdx = 0; sIdx < POOL_SIZE; sIdx++) {
      const id = this.slots[sIdx].anchorId;
      if (id) boundIds.add(id);
    }

    for (let i = 0; i < this.anchors.length; i++) {
      const a = this.anchors[i];
      const maxSpan = a.bounds.hw + a.bounds.hd + RELEASE_RANGE + 2;
      const dx = playerPos.x - a.bounds.cx;
      const dz = playerPos.z - a.bounds.cz;
      if (dx * dx + dz * dz > maxSpan * maxSpan) continue;

      if (isPointInsideBounds(playerPos.x, playerPos.y, playerPos.z, a.bounds)) {
        const tvDistSq = playerPos.distanceToSquared(a.pos);
        if (tvDistSq < bestInsideDistSq) {
          bestInsideDistSq = tvDistSq;
          insideAnchor = a;
        }
        continue;
      }

      const extDistSq = distanceSqToBuildingBounds(playerPos.x, playerPos.z, a.bounds);
      const limitSq = boundIds.has(a.id) ? RELEASE_RANGE_SQ : PRELOAD_RANGE_SQ;
      if (extDistSq > limitSq) continue;

      // Prioritize houses the player is walking toward or looking at
      _toAnchorVec.set(a.bounds.cx - playerPos.x, 0, a.bounds.cz - playerPos.z).normalize();
      const forwardBias = _toAnchorVec.dot(_forwardVec) > 0.15 ? 0.62 : 1.0;
      const score = extDistSq * forwardBias;

      if (score < bestScore1) {
        bestScore2 = bestScore1;
        bestApproach2 = bestApproach1;
        bestScore1 = score;
        bestApproach1 = a;
      } else if (score < bestScore2) {
        bestScore2 = score;
        bestApproach2 = a;
      }
    }

    const targets: Array<HouseTvAnchor | null> = insideAnchor
      ? [insideAnchor, bestApproach1 && bestApproach1.id !== insideAnchor.id && bestScore1 < 196 ? bestApproach1 : null]
      : [bestApproach1, bestApproach2];

    if (!targets[0] && !targets[1]) {
      for (let sIdx = 0; sIdx < POOL_SIZE; sIdx++) {
        this.unbindSlot(this.slots[sIdx]);
      }
      return;
    }

    // 3. Preserve already-preloaded matching slots across approach -> entry seamlessly!
    const usedAnchors = new Set<string>();
    const assignedSlots = new Set<number>();

    for (let sIdx = 0; sIdx < POOL_SIZE; sIdx++) {
      const slot = this.slots[sIdx];
      if (!slot.anchorId) continue;
      const match = targets.find((t) => t && t.id === slot.anchorId);
      if (match) {
        usedAnchors.add(match.id);
        assignedSlots.add(sIdx);
        slot.anchor = match;
        this.positionSlotMesh(slot, match);
      }
    }

    for (let sIdx = 0; sIdx < POOL_SIZE; sIdx++) {
      if (assignedSlots.has(sIdx)) continue;
      const slot = this.slots[sIdx];
      const nextTarget = targets.find((t) => t && !usedAnchors.has(t.id)) ?? null;
      if (nextTarget) {
        usedAnchors.add(nextTarget.id);
        this.bindSlotToAnchor(slot, nextTarget, elapsedTime);
      } else {
        this.unbindSlot(slot);
      }
    }

    // 4. First-frame promotion, fast failover, Frustum-culled GPU texture upload, & Indoor Spatial Audio
    for (let sIdx = 0; sIdx < POOL_SIZE; sIdx++) {
      const slot = this.slots[sIdx];
      const anchor = slot.anchor;
      if (!slot.anchorId || !anchor) continue;

      const isInsideThis = insideAnchor !== null && insideAnchor.id === slot.anchorId;
      const tvDistSq = playerPos.distanceToSquared(anchor.pos);
      _probeSphere.set(anchor.pos, Math.max(anchor.width, anchor.height) * 0.85);
      const inFrustum = _frustum.intersectsSphere(_probeSphere);

      // Visible when inside the room OR peeking close through an open front door
      slot.mesh.visible = isInsideThis || (tvDistSq <= DOOR_PEEK_RANGE_SQ && inFrustum);

      // Promote decoded frame immediately on very first ready frame
      if (!slot.hasVideoFrame && !slot.streamFailed && slot.video.readyState >= 2 && slot.video.videoWidth > 0) {
        slot.hasVideoFrame = true;
        slot.mat.map = slot.videoTex;
        slot.mat.needsUpdate = true;
      }

      // Automatic fast failover if a channel errors or fails to deliver first frame promptly
      if (
        !slot.hasVideoFrame &&
        slot.failoverAttempts < MAX_FAILOVER_HOPS &&
        (slot.streamFailed || elapsedTime - slot.bindStartTime > STREAM_STALL_SWITCH_SEC)
      ) {
        slot.failoverAttempts++;
        const nextCh = (slot.activeChannelIndex + 1) % LIVE_TV_STREAM_URLS.length;
        this.startChannelOnSlot(slot, anchor, nextCh, elapsedTime);
      }

      // Only update VideoTexture or fallback CanvasTexture when visible & inside camera frustum!
      if (slot.mesh.visible && inFrustum) {
        if (slot.hasVideoFrame && slot.video.readyState >= 2) {
          slot.videoTex.needsUpdate = true;
        } else if (!slot.hasVideoFrame && elapsedTime - slot.lastFallbackTick > 0.14) {
          slot.lastFallbackTick = elapsedTime;
          this.drawBroadcastFallback(slot, elapsedTime);
        }
      }

      // Keep preloading silently outdoors; unmute & attenuate immediately upon stepping inside!
      const isActiveRoomAudio =
        isInsideThis &&
        !globalMuted &&
        this.userUnlocked &&
        slot.hasVideoFrame &&
        !slot.streamFailed;

      if (isActiveRoomAudio) {
        const dist = Math.sqrt(bestInsideDistSq);
        const vol = THREE.MathUtils.clamp(1 - dist / AUDIO_RANGE, 0.08, 0.78);
        slot.video.muted = false;
        slot.video.volume = vol;
        if (slot.video.paused) {
          void slot.video.play().catch(() => {});
        }
      } else {
        if (!slot.video.muted || slot.video.volume !== 0) {
          slot.video.muted = true;
          slot.video.volume = 0;
        }
        if (slot.video.paused && !slot.streamFailed && (slot.hls || slot.video.src)) {
          void slot.video.play().catch(() => {});
        }
      }
    }
  }

  public dispose(): void {
    this.disposed = true;
    if (typeof window !== 'undefined') {
      window.removeEventListener('pointerdown', this.onGesture);
      window.removeEventListener('keydown', this.onGesture);
    }
    this.root.parent?.remove(this.root);
    for (const slot of this.slots) {
      this.unbindSlot(slot);
      slot.videoTex.dispose();
      slot.fallbackTex.dispose();
      slot.mat.dispose();
    }
    this.sharedPlaneGeo.dispose();
  }
}

import * as THREE from 'three';
import { storyContent } from '../content/story';
import type { MemoryPhoto } from '../content/types';
import { resolveAssetUrl } from '../utils/assets';
import { computeFrameDimensions } from '../utils/photoLayout';
import { createSculpture35, type Sculpture35Resources } from './sculpture35';

export interface CinematicFilmSceneOptions {
  container: HTMLElement;
  photos: MemoryPhoto[];
  initialTimeSec: number;
  reducedMotion: boolean;
  onHeroReady: () => void;
  onContextLoss: () => void;
}

interface FilmCardPose {
  pos: THREE.Vector3;
  rotY: number;
  rotX: number;
  rotZ: number;
  finaleAngle: number;
  finaleIsInner: boolean;
  finaleBaseZ: number;
  finaleRotY: number;
  phase: number;
}

interface FilmCardEntry {
  photo: MemoryPhoto;
  width: number;
  height: number;
  group: THREE.Group;
  photoMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  backingMesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  borderLine: THREE.LineSegments<THREE.EdgesGeometry, THREE.LineBasicMaterial>;
  thumbTexture: THREE.Texture | null;
  pose: FilmCardPose;
  isFullLoaded: boolean;
}

const MAX_FULL_TEXTURE_CACHE = 5;
const SCENE2_NEARBY_IDS = new Set(['foto-01', 'foto-08', 'foto-14', 'foto-09']);
const IDLE_BORDER_COLOR = new THREE.Color(0x3a404d);
const ACTIVE_BORDER_COLOR = new THREE.Color(0xc9a96e);
const BG_OPENING = new THREE.Color(0x080a10);
const BG_WARM = new THREE.Color(0x0d0f14);
const BG_HORIZON = new THREE.Color(0x0b1018);
const BG_PLAYFUL = new THREE.Color(0x0e1117);
const BG_WATER = new THREE.Color(0x091119);
const BG_DUSK = new THREE.Color(0x0e1118);
const BG_FINALE = new THREE.Color(0x0b0e14);

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

function createSoftParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(255, 250, 236, 1)');
    g.addColorStop(0.3, 'rgba(232, 211, 169, 0.78)');
    g.addColorStop(0.65, 'rgba(201, 169, 110, 0.16)');
    g.addColorStop(1, 'rgba(201, 169, 110, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createPlaceholderTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 4;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#151a23';
    ctx.fillRect(0, 0, 4, 4);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function buildPhotoPoses(photos: MemoryPhoto[]): Map<string, FilmCardPose> {
  const zoneCoords: Record<string, { x: number; y: number; z: number; ry: number; rx?: number; rz?: number }> = {
    // Scene 2/3 — Celebraciones (warm corridor)
    'foto-03': { x: 0, y: 0.15, z: -2.0, ry: 0 },
    'foto-01': { x: 4.4, y: 0.35, z: -5.4, ry: -0.18 },
    'foto-08': { x: -4.2, y: 0.05, z: -8.8, ry: 0.12 },
    'foto-14': { x: 3.6, y: 0.25, z: -12.6, ry: -0.1 },

    // Scene 4 — Lugares y horizontes (wide vista corridor)
    'foto-09': { x: -2.4, y: 0.65, z: -17.5, ry: 0.14 },
    'foto-04': { x: 4.2, y: -0.25, z: -21.2, ry: -0.16 },
    'foto-02': { x: -3.6, y: 0.5, z: -24.8, ry: 0.15 },
    'foto-06': { x: 3.2, y: 0.8, z: -28.4, ry: -0.14 },
    'foto-15': { x: -1.4, y: 0.0, z: -32.2, ry: 0.06 },

    // Scene 5 — Pequeños momentos (brighter lateral gallery; foto-17 offset cleanly from center axis)
    'foto-07': { x: -4.5, y: 0.35, z: -36.8, ry: 0.14 },
    'foto-17': { x: 2.8, y: 0.5, z: -38.8, ry: -0.1 },
    'foto-05': { x: 5.4, y: 0.2, z: -41.6, ry: -0.15 },
    'foto-10': { x: 0.2, y: -0.1, z: -45.8, ry: 0.0 },

    // Scene 6 — Junto al agua (serene descending water corridor)
    'foto-18': { x: -3.8, y: 0.25, z: -50.2, ry: 0.1 },
    'foto-16': { x: 3.4, y: 0.1, z: -53.8, ry: -0.1 },
    'foto-12': { x: -0.4, y: -0.15, z: -57.8, ry: 0.02 },
    'foto-11': { x: 3.8, y: 0.15, z: -61.8, ry: -0.08 },
    'foto-13': { x: 0.0, y: 0.05, z: -66.2, ry: 0.0 },
  };

  const map = new Map<string, FilmCardPose>();
  const total = photos.length;

  photos.forEach((photo, idx) => {
    const zc = zoneCoords[photo.id] ?? { x: 0, y: 0, z: -idx * 3.5, ry: 0 };
    const isInner = idx < 8;
    const tierIndex = isInner ? idx : idx - 8;
    const tierTotal = isInner ? 8 : Math.max(1, total - 8);
    const angle = (tierIndex / tierTotal) * Math.PI * 2 + (isInner ? Math.PI / 8 : 0);
    const finaleBaseZ = -75.2 + (isInner ? -0.4 : -2.8) + Math.cos(angle * 2) * 0.45;

    map.set(photo.id, {
      pos: new THREE.Vector3(zc.x, zc.y, zc.z),
      rotY: zc.ry,
      rotX: zc.rx ?? 0,
      rotZ: zc.rz ?? 0,
      finaleAngle: angle,
      finaleIsInner: isInner,
      finaleBaseZ,
      finaleRotY: -Math.cos(angle) * 0.16,
      phase: idx * 0.93,
    });
  });

  return map;
}

/**
 * Deterministic Three.js rendering engine for the H08 automatic 95-second commemorative short film.
 * Driven exclusively by `setTime(timeSec)` from the single master GSAP timeline controller.
 */
export class CinematicFilmScene {
  private readonly container: HTMLElement;
  private readonly photos: MemoryPhoto[];
  private readonly onHeroReady: () => void;
  private readonly onContextLoss: () => void;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly fog: THREE.FogExp2;
  private readonly textureLoader: THREE.TextureLoader;
  private readonly placeholderTexture: THREE.CanvasTexture;
  private readonly particleTexture: THREE.CanvasTexture;
  private readonly ambientParticles: THREE.Points;
  private readonly ambientGeo: THREE.BufferGeometry;
  private readonly ambientMat: THREE.PointsMaterial;
  private readonly ambientBasePos: Float32Array;
  private readonly sculptureOpening: Sculpture35Resources;
  private readonly sculptureFinale: Sculpture35Resources;

  private readonly cards: FilmCardEntry[] = [];
  private readonly cardsById = new Map<string, FilmCardEntry>();
  private readonly fullTextureCache = new Map<string, THREE.Texture>();
  private readonly fullCacheOrder: string[] = [];
  private readonly inFlightFullLoads = new Set<string>();
  private readonly protectedTextureIds = new Set<string>(['foto-03']);

  private readonly tmpVecA = new THREE.Vector3();
  private readonly tmpVecB = new THREE.Vector3();
  private readonly tmpFinalePos = new THREE.Vector3();
  private readonly tmpLook = new THREE.Vector3();
  private readonly tmpPrevPos = new THREE.Vector3();
  private readonly tmpPrevLook = new THREE.Vector3();
  private readonly tmpCurrPos = new THREE.Vector3();
  private readonly tmpCurrLook = new THREE.Vector3();
  private readonly tmpNormal = new THREE.Vector3();
  private readonly tmpRight = new THREE.Vector3();
  private readonly tmpUp = new THREE.Vector3(0, 1, 0);
  private readonly tmpColor = new THREE.Color();
  private readonly tmpBorderColor = new THREE.Color();

  private readonly isMobile: boolean;
  private maxAnisotropy = 1;
  private reducedMotion: boolean;
  private currentTimeSec = 0;
  private lastTextureBeatKey = '';
  private heroNotified = false;
  private disposed = false;

  private readonly resizeObserver: ResizeObserver;
  private readonly handleContextLostBound: (e: Event) => void;

  private readonly focalBeats: Array<{
    photoId: string;
    startSec: number;
    endSec: number;
    sceneId: string;
  }> = [];

  constructor(options: CinematicFilmSceneOptions) {
    this.container = options.container;
    this.photos = options.photos;
    this.currentTimeSec = options.initialTimeSec;
    this.reducedMotion = options.reducedMotion;
    this.onHeroReady = options.onHeroReady;
    this.onContextLoss = options.onContextLoss;

    for (const scene of storyContent.scenes) {
      if (scene.order >= 3 && scene.order <= 6) {
        for (const beat of scene.beats) {
          this.focalBeats.push({ ...beat, sceneId: scene.id });
        }
      }
    }

    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 320);
    this.isMobile = width < 768;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(BG_OPENING, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.02;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2));
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.maxAnisotropy = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 4);
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = BG_OPENING.clone();
    this.fog = new THREE.FogExp2(BG_OPENING.getHex(), 0.028);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 140);

    const ambientLight = new THREE.AmbientLight(0xf3e2c5, 0.44);
    const keyLight = new THREE.DirectionalLight(0xeed4a6, 0.9);
    keyLight.position.set(2, 5, 10);
    const rimLight = new THREE.DirectionalLight(0x6c86b0, 0.5);
    rimLight.position.set(-4, 2, -20);
    this.scene.add(ambientLight, keyLight, rimLight);

    this.textureLoader = new THREE.TextureLoader();
    this.placeholderTexture = createPlaceholderTexture();
    this.particleTexture = createSoftParticleTexture();

    const pCount = this.isMobile ? 180 : 340;
    const { geo, mat, points, base } = this.createAmbientParticles(pCount);
    this.ambientGeo = geo;
    this.ambientMat = mat;
    this.ambientParticles = points;
    this.ambientBasePos = base;
    this.scene.add(this.ambientParticles);

    // Share one soft radial texture and cached numeral point cloud across both sculptures
    this.sculptureOpening = createSculpture35(this.isMobile, this.particleTexture);
    this.sculptureOpening.group.position.set(0, 0.25, 3.2);
    this.scene.add(this.sculptureOpening.group);

    this.sculptureFinale = createSculpture35(this.isMobile, this.particleTexture);
    this.sculptureFinale.group.position.set(0, 0.35, -73.8);
    this.scene.add(this.sculptureFinale.group);

    this.buildCards();
    this.preloadHeroAndThumbs();

    this.handleContextLostBound = (e: Event) => {
      e.preventDefault();
      this.onContextLoss();
    };
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLostBound, false);

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.round(entry.contentRect.width), 300);
        const h = Math.max(Math.round(entry.contentRect.height), 260);
        this.handleResize(w, h);
      }
    });
    this.resizeObserver.observe(this.container);

    this.setTime(this.currentTimeSec);
  }

  private createAmbientParticles(count: number) {
    const positions = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const ivory = new THREE.Color(0xf4efe6);
    const champagne = new THREE.Color(0xd9c296);
    const cool = new THREE.Color(0xaec0d9);
    const tmp = new THREE.Color();

    let seed = 9001;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i += 1) {
      const z = 8 - rand() * 88;
      const x = (rand() - 0.5) * 24;
      const y = (rand() - 0.5) * 12;
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;

      if (z < -48 && z > -68) {
        tmp.copy(rand() > 0.45 ? cool : ivory);
      } else {
        tmp.copy(rand() > 0.35 ? champagne : ivory);
      }
      const b = 0.45 + rand() * 0.55;
      colors[i * 3] = tmp.r * b;
      colors[i * 3 + 1] = tmp.g * b;
      colors[i * 3 + 2] = tmp.b * b;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: this.isMobile ? 0.14 : 0.12,
      map: this.particleTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });
    const points = new THREE.Points(geo, mat);
    return { geo, mat, points, base };
  }

  private buildCards(): void {
    const poses = buildPhotoPoses(this.photos);
    const frameDepth = 0.055;
    const matPadding = 0.085;

    for (const photo of this.photos) {
      const pose = poses.get(photo.id)!;
      const { width, height } = computeFrameDimensions(photo);
      const group = new THREE.Group();
      group.position.copy(pose.pos);
      group.rotation.set(pose.rotX, pose.rotY, pose.rotZ);

      const backingGeom = new THREE.BoxGeometry(width + matPadding * 2, height + matPadding * 2, frameDepth);
      const backingMat = new THREE.MeshStandardMaterial({
        color: 0x161b24,
        roughness: 0.78,
        metalness: 0.18,
        transparent: true,
        opacity: 1,
      });
      const backingMesh = new THREE.Mesh(backingGeom, backingMat);
      backingMesh.position.z = -frameDepth / 2 - 0.005;

      const edgesGeom = new THREE.EdgesGeometry(backingGeom);
      const edgeMat = new THREE.LineBasicMaterial({
        color: IDLE_BORDER_COLOR.clone(),
        transparent: true,
        opacity: 0.7,
      });
      const borderLine = new THREE.LineSegments(edgesGeom, edgeMat);
      borderLine.position.z = backingMesh.position.z;

      // Faithful color reproduction: unlit, no ACES tone mapping washout, no fog washout
      const photoGeom = new THREE.PlaneGeometry(width, height);
      const photoMat = new THREE.MeshBasicMaterial({
        map: this.placeholderTexture,
        color: new THREE.Color(0xffffff),
        transparent: true,
        opacity: 1,
        toneMapped: false,
        fog: false,
      });
      const photoMesh = new THREE.Mesh(photoGeom, photoMat);
      photoMesh.position.z = 0.004;

      group.add(backingMesh, borderLine, photoMesh);
      this.scene.add(group);

      const entry: FilmCardEntry = {
        photo,
        width,
        height,
        group,
        photoMesh,
        backingMesh,
        borderLine,
        thumbTexture: null,
        pose,
        isFullLoaded: false,
      };
      this.cards.push(entry);
      this.cardsById.set(photo.id, entry);
    }
  }

  private preloadHeroAndThumbs(): void {
    const heroId = 'foto-03';
    const heroCard = this.cardsById.get(heroId);

    const markHeroReady = () => {
      if (this.disposed || this.heroNotified) return;
      this.heroNotified = true;
      this.onHeroReady();
    };

    if (heroCard) {
      this.loadFullTexture(heroId, markHeroReady);
    } else {
      markHeroReady();
    }

    for (const card of this.cards) {
      const thumbUrl = resolveAssetUrl(card.photo.thumbnail);
      this.textureLoader.load(
        thumbUrl,
        (tex) => {
          if (this.disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = this.maxAnisotropy;
          card.thumbTexture = tex;
          if (!card.isFullLoaded) {
            card.photoMesh.material.map = tex;
            card.photoMesh.material.needsUpdate = true;
          }
          if (card.photo.id === heroId) markHeroReady();
          this.renderFrame();
        },
        undefined,
        () => {
          if (this.disposed) return;
          if (card.photo.id === heroId) markHeroReady();
        },
      );
    }
  }

  private loadFullTexture(photoId: string, onDone?: () => void): void {
    const card = this.cardsById.get(photoId);
    if (!card || card.photo.lowResolution) {
      onDone?.();
      return;
    }
    const cached = this.fullTextureCache.get(photoId);
    if (cached) {
      this.touchCache(photoId);
      if (!card.isFullLoaded) {
        card.photoMesh.material.map = cached;
        card.photoMesh.material.needsUpdate = true;
        card.isFullLoaded = true;
      }
      onDone?.();
      return;
    }
    if (this.inFlightFullLoads.has(photoId)) return;
    this.inFlightFullLoads.add(photoId);

    this.textureLoader.load(
      resolveAssetUrl(card.photo.src),
      (tex) => {
        this.inFlightFullLoads.delete(photoId);
        if (this.disposed) {
          tex.dispose();
          return;
        }
        // Drop late-arriving textures if we already reached finale and this card is not hero
        if (this.currentTimeSec >= 78 && photoId !== 'foto-03') {
          tex.dispose();
          onDone?.();
          return;
        }
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = this.maxAnisotropy;
        const prev = this.fullTextureCache.get(photoId);
        if (prev && prev !== tex) prev.dispose();
        this.fullTextureCache.set(photoId, tex);
        this.touchCache(photoId);
        card.photoMesh.material.map = tex;
        card.photoMesh.material.needsUpdate = true;
        card.isFullLoaded = true;
        const maxBudget = this.currentTimeSec >= 78 ? 1 : MAX_FULL_TEXTURE_CACHE;
        this.evictExcessFullTextures(this.protectedTextureIds, maxBudget);
        onDone?.();
        this.renderFrame();
      },
      undefined,
      () => {
        this.inFlightFullLoads.delete(photoId);
        if (this.disposed) return;
        onDone?.();
      },
    );
  }

  private touchCache(photoId: string): void {
    const idx = this.fullCacheOrder.indexOf(photoId);
    if (idx !== -1) this.fullCacheOrder.splice(idx, 1);
    this.fullCacheOrder.push(photoId);
  }

  private evictExcessFullTextures(protectedIds: Set<string>, maxBudget: number): void {
    let attempts = 0;
    const maxAttempts = this.fullCacheOrder.length;
    while (this.fullCacheOrder.length > maxBudget && attempts < maxAttempts) {
      attempts += 1;
      const oldestId = this.fullCacheOrder.shift();
      if (!oldestId) continue;
      if (protectedIds.has(oldestId)) {
        this.fullCacheOrder.push(oldestId);
        continue;
      }
      const card = this.cardsById.get(oldestId);
      const tex = this.fullTextureCache.get(oldestId);
      if (card) {
        card.photoMesh.material.map = card.thumbTexture ?? this.placeholderTexture;
        card.photoMesh.material.needsUpdate = true;
        card.isFullLoaded = false;
      }
      if (tex) {
        tex.dispose();
        this.fullTextureCache.delete(oldestId);
      }
    }
  }

  private getOptimalDistance(card: FilmCardEntry, heightFraction: number, widthFraction: number): number {
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const tanV = Math.tan(vFov / 2);
    const tanH = tanV * this.camera.aspect;
    const distH = (card.height * 1.12) / (2 * tanV * heightFraction);
    const distW = (card.width * 1.12) / (2 * tanH * widthFraction);
    const baseDist = Math.max(distH, distW, 3.6);
    return card.photo.lowResolution ? baseDist * 1.2 : baseDist;
  }

  private computeFocalCameraInto(
    card: FilmCardEntry,
    beatLocalProgress: number,
    sceneId: string,
    outPos: THREE.Vector3,
    outLook: THREE.Vector3,
  ): void {
    const aspect = this.camera.aspect;
    const isShortLandscape = this.container.clientHeight < 520 && aspect > 1.3;
    const hFrac = isShortLandscape ? 0.56 : aspect < 0.8 ? 0.48 : 0.62;
    const wFrac = aspect < 0.8 ? 0.86 : 0.72;
    const dist = this.getOptimalDistance(card, hFrac, wFrac);

    const sweep = this.reducedMotion ? 0 : (beatLocalProgress - 0.5) * 2;
    let lateralOffset = 0;
    let verticalOffset = 0;
    let dollyOffset = 0;

    if (sceneId === 'celebraciones') {
      dollyOffset = -sweep * 0.16;
      lateralOffset = sweep * 0.12;
    } else if (sceneId === 'lugares-horizontes') {
      lateralOffset = sweep * 0.24;
      dollyOffset = -sweep * 0.22;
    } else if (sceneId === 'pequenos-momentos') {
      lateralOffset = card.photo.id === 'foto-10' ? sweep * 0.3 : sweep * 0.34;
      verticalOffset = this.reducedMotion ? 0 : Math.sin(beatLocalProgress * Math.PI) * 0.08;
    } else if (sceneId === 'junto-al-agua') {
      if (card.photo.id === 'foto-11') {
        verticalOffset = -sweep * 0.18;
      } else if (card.photo.id === 'foto-13') {
        dollyOffset = beatLocalProgress > 0.7 ? (beatLocalProgress - 0.7) * 1.1 : 0;
      } else {
        lateralOffset = sweep * 0.14;
      }
    }

    this.tmpNormal.set(0, 0, 1).applyAxisAngle(this.tmpUp, card.pose.rotY);
    this.tmpRight.set(1, 0, 0).applyAxisAngle(this.tmpUp, card.pose.rotY);

    outPos
      .copy(card.pose.pos)
      .addScaledVector(this.tmpNormal, dist + dollyOffset)
      .addScaledVector(this.tmpRight, lateralOffset);
    outPos.y += verticalOffset - (isShortLandscape ? 0.02 : 0.1);

    outLook.copy(card.pose.pos);
    outLook.y -= isShortLandscape ? 0.04 : 0.14;
  }

  /**
   * Computes responsive Scene 7 amphitheater coordinates so all 18 frames remain visible
   * on desktop widescreen, tablet, and narrow portrait mobile screens alike.
   */
  private computeFinaleCardPos(pose: FilmCardPose, aspect: number, out: THREE.Vector3): void {
    const portraitMix = 1 - smoothstep(0.5, 1.05, aspect);
    const rx = pose.finaleIsInner
      ? THREE.MathUtils.lerp(7.6, 4.9, portraitMix)
      : THREE.MathUtils.lerp(11.6, 7.6, portraitMix);
    const ry = pose.finaleIsInner
      ? THREE.MathUtils.lerp(4.4, 6.2, portraitMix)
      : THREE.MathUtils.lerp(6.4, 9.6, portraitMix);
    out.set(Math.cos(pose.finaleAngle) * rx, Math.sin(pose.finaleAngle) * ry, pose.finaleBaseZ);
  }

  private getAtmosphereAtTime(t: number): THREE.Color {
    if (t < 7) return BG_OPENING;
    if (t < 18) return this.tmpColor.copy(BG_OPENING).lerp(BG_WARM, smoothstep(7, 15, t));
    if (t < 33) return BG_WARM;
    if (t < 49) return this.tmpColor.copy(BG_WARM).lerp(BG_HORIZON, smoothstep(33, 38, t));
    if (t < 64) return this.tmpColor.copy(BG_HORIZON).lerp(BG_PLAYFUL, smoothstep(49, 53, t));
    if (t < 74) return this.tmpColor.copy(BG_PLAYFUL).lerp(BG_WATER, smoothstep(64, 68, t));
    if (t < 78) return this.tmpColor.copy(BG_WATER).lerp(BG_DUSK, smoothstep(74, 77.5, t));
    return this.tmpColor.copy(BG_DUSK).lerp(BG_FINALE, smoothstep(78, 84, t));
  }

  private manageLookaheadTextures(t: number): void {
    const isFinale = t >= 78;
    const activeIdx = isFinale ? -1 : this.focalBeats.findIndex((b) => t >= b.startSec && t < b.endSec);
    const beatKey = isFinale ? 'finale' : `b-${activeIdx}`;
    if (beatKey === this.lastTextureBeatKey) return;
    this.lastTextureBeatKey = beatKey;

    this.protectedTextureIds.clear();
    this.protectedTextureIds.add('foto-03');

    if (isFinale) {
      this.evictExcessFullTextures(this.protectedTextureIds, 1);
      return;
    }

    if (activeIdx >= 0) {
      const current = this.focalBeats[activeIdx].photoId;
      const next1 = this.focalBeats[activeIdx + 1]?.photoId;
      const next2 = this.focalBeats[activeIdx + 2]?.photoId;
      this.protectedTextureIds.add(current);
      if (next1) this.protectedTextureIds.add(next1);
      if (next2) this.protectedTextureIds.add(next2);
      this.loadFullTexture(current);
      if (next1) this.loadFullTexture(next1);
    }
    this.evictExcessFullTextures(this.protectedTextureIds, MAX_FULL_TEXTURE_CACHE);
  }

  public setReducedMotion(value: boolean): void {
    this.reducedMotion = value;
    this.setTime(this.currentTimeSec);
  }

  /**
   * Pure deterministic render at master timeline time `t` (0 .. 95 s).
   */
  public setTime(timeSec: number): void {
    if (this.disposed) return;
    const t = Math.max(0, Math.min(storyContent.totalDurationSec, timeSec));
    this.currentTimeSec = t;

    this.manageLookaheadTextures(t);

    // 1. Background & smoothly ramped fog/atmosphere
    const bg = this.getAtmosphereAtTime(t);
    (this.scene.background as THREE.Color).copy(bg);
    this.fog.color.copy(bg);
    const playfulDip = smoothstep(47, 51, t) * (1 - smoothstep(62, 66, t));
    const finaleFog = smoothstep(76, 82, t);
    this.fog.density = 0.028 - playfulDip * 0.006 - finaleFog * 0.01;

    // 2. Sculptural "35" (Opening Scene 1 & Finale Scene 7) — skip CPU work when invisible
    this.sculptureOpening.group.visible = t < 8.0;
    if (this.sculptureOpening.group.visible) {
      const openForm = easeOutCubic(Math.min(1, t / 3.0));
      const openFadeOut = 1 - smoothstep(5.4, 7.6, t);
      this.sculptureOpening.update(openForm, openFadeOut, 0.9, t, this.reducedMotion);
    }

    this.sculptureFinale.group.visible = t >= 77.6;
    if (this.sculptureFinale.group.visible) {
      const finaleFadeIn = smoothstep(78.0, 82.4, t);
      this.sculptureFinale.update(
        smoothstep(78.0, 83.6, t),
        finaleFadeIn * 0.95,
        1.0,
        t,
        this.reducedMotion,
      );
    }

    // 3. Camera choreography & smooth hero weight tracking
    let activePhotoId: string | null = null;
    let prevPhotoId: string | null = null;
    let beatBlend = 1;
    let activeZ = -2.0;

    // Exact C0 start at t = 78.0 (zero early drift or 1-frame camera jump)
    const finaleBlend = smoothstep(78.0, 84.0, t);
    const aspect = this.camera.aspect;

    // Precompute Scene 2 arrival target for monotonic forward dolly from Scene 1
    const heroCard = this.cardsById.get('foto-03')!;
    this.computeFocalCameraInto(heroCard, 0, 'celebraciones', this.tmpCurrPos, this.tmpCurrLook);
    const scene1EndZ = Math.max(4.3, this.tmpCurrPos.z + 0.45);

    if (t < 7.0) {
      const baseZ = aspect < 0.6 ? 16.4 : aspect < 0.85 ? 14.8 : 11.8;
      const push = easeOutCubic(smoothstep(4.6, 7.0, t));
      this.camera.position.set(0, 0.25, baseZ - push * (baseZ - scene1EndZ));
      this.camera.lookAt(0, 0.2, 3.2);
    } else if (t < 18.0) {
      activePhotoId = 'foto-03';
      activeZ = heroCard.pose.pos.z;
      const p = smoothstep(7.0, 18.0, t);
      this.tmpPrevPos.set(0, 0.25, scene1EndZ);
      this.tmpPrevLook.set(0, 0.2, 3.2);
      const blend = easeOutCubic(p);
      this.camera.position.copy(this.tmpPrevPos).lerp(this.tmpCurrPos, blend);
      this.tmpLook.copy(this.tmpPrevLook).lerp(this.tmpCurrLook, easeOutCubic(Math.min(1, p * 1.45)));
      this.camera.lookAt(this.tmpLook);
    } else if (t < 78.0) {
      let beatIdx = this.focalBeats.findIndex((b) => t >= b.startSec && t < b.endSec);
      if (beatIdx === -1) beatIdx = this.focalBeats.length - 1;
      const beat = this.focalBeats[beatIdx];
      activePhotoId = beat.photoId;
      const card = this.cardsById.get(beat.photoId)!;
      activeZ = card.pose.pos.z;
      const localP = (t - beat.startSec) / Math.max(0.01, beat.endSec - beat.startSec);
      this.computeFocalCameraInto(card, localP, beat.sceneId, this.tmpCurrPos, this.tmpCurrLook);

      const transDur = Math.min(0.95, (beat.endSec - beat.startSec) * 0.34);
      if (beatIdx > 0 && t - beat.startSec < transDur) {
        const prevBeat = this.focalBeats[beatIdx - 1];
        prevPhotoId = prevBeat.photoId;
        const prevCard = this.cardsById.get(prevBeat.photoId)!;
        this.computeFocalCameraInto(prevCard, 1, prevBeat.sceneId, this.tmpPrevPos, this.tmpPrevLook);
        beatBlend = smoothstep(beat.startSec, beat.startSec + transDur, t);
        activeZ = THREE.MathUtils.lerp(prevCard.pose.pos.z, card.pose.pos.z, beatBlend);

        this.tmpVecA.copy(this.tmpPrevPos).lerp(this.tmpCurrPos, beatBlend);
        if (prevBeat.sceneId !== beat.sceneId && !this.reducedMotion) {
          this.tmpVecA.x += Math.sin(beatBlend * Math.PI) * 1.1;
          this.tmpVecA.y += Math.sin(beatBlend * Math.PI) * 0.45;
        }
        this.camera.position.copy(this.tmpVecA);
        this.tmpLook.copy(this.tmpPrevLook).lerp(this.tmpCurrLook, beatBlend);
        this.camera.lookAt(this.tmpLook);
      } else {
        this.camera.position.copy(this.tmpCurrPos);
        this.camera.lookAt(this.tmpCurrLook);
      }
    } else {
      // Scene 7: continuous FOV/aspect-aware pull-back framing all 18 photos cleanly
      const lastCard = this.cardsById.get('foto-13')!;
      this.computeFocalCameraInto(lastCard, 1, 'junto-al-agua', this.tmpPrevPos, this.tmpPrevLook);

      const vFov = THREE.MathUtils.degToRad(this.camera.fov);
      const tanV = Math.tan(vFov / 2);
      const tanH = tanV * aspect;
      const portraitMix = 1 - smoothstep(0.5, 1.05, aspect);
      const halfSpanW = THREE.MathUtils.lerp(13.2, 8.9, portraitMix);
      const halfSpanH = THREE.MathUtils.lerp(7.8, 11.2, portraitMix);
      const reqDist = Math.max(halfSpanW / (tanH * 0.9), halfSpanH / (tanV * 0.84), 25.5);
      const pullZ = -75.8 + reqDist;

      this.tmpCurrPos.set(0, 0.55, pullZ);
      this.tmpCurrLook.set(0, 0.25, -74.8);

      const mix = easeOutCubic(finaleBlend);
      this.tmpVecB.copy(this.tmpPrevPos).lerp(this.tmpCurrPos, mix);
      if (!this.reducedMotion && t >= 84.0) {
        this.tmpVecB.x += Math.sin((t - 84.0) * 0.22) * 0.28;
      }
      this.camera.position.copy(this.tmpVecB);
      this.tmpLook.copy(this.tmpPrevLook).lerp(this.tmpCurrLook, mix);
      this.camera.lookAt(this.tmpLook);
    }

    // 4. Update all 18 card transforms, smooth highlights, occlusion fade & finale morph
    const scene2Reveal = smoothstep(7.2, 12.2, t);
    const scene2To3Blend = smoothstep(16.5, 19.0, t);
    const letterDim = smoothstep(storyContent.letterRevealSec - 1.5, storyContent.letterRevealSec + 1.8, t);

    for (const card of this.cards) {
      if (t < 7.0) {
        card.group.visible = false;
        continue;
      }

      this.computeFinaleCardPos(card.pose, aspect, this.tmpFinalePos);
      this.tmpVecA.copy(card.pose.pos).lerp(this.tmpFinalePos, easeOutCubic(finaleBlend));
      const floatY = this.reducedMotion
        ? 0
        : Math.sin(t * 0.52 + card.pose.phase) * (finaleBlend > 0.05 ? 0.055 : 0.03);
      card.group.position.set(this.tmpVecA.x, this.tmpVecA.y + floatY, this.tmpVecA.z);
      card.group.rotation.set(
        THREE.MathUtils.lerp(card.pose.rotX, 0, finaleBlend),
        THREE.MathUtils.lerp(card.pose.rotY, card.pose.finaleRotY, finaleBlend),
        THREE.MathUtils.lerp(card.pose.rotZ, 0, finaleBlend),
      );

      let targetScale = 1;
      let targetOpacity = 0.72;
      let tint = 0.74;
      let borderWeight = 0;
      let borderOpacity = 0.55;

      if (t < 18.0) {
        if (card.photo.id === 'foto-03') {
          targetOpacity = smoothstep(7.0, 9.6, t);
          targetScale = 1.0 + smoothstep(10.0, 17.8, t) * 0.04;
          tint = 1.0;
          borderWeight = 1.0;
          borderOpacity = 0.96;
        } else {
          const isNearby = SCENE2_NEARBY_IDS.has(card.photo.id);
          const baseOp = isNearby ? scene2Reveal * 0.58 : scene2Reveal * 0.28;
          const baseTint = isNearby ? 0.68 : 0.48;
          const baseScale = isNearby ? 0.94 : 0.89;
          targetOpacity = THREE.MathUtils.lerp(baseOp, 0.58, scene2To3Blend);
          tint = THREE.MathUtils.lerp(baseTint, 0.64, scene2To3Blend);
          targetScale = THREE.MathUtils.lerp(baseScale, 0.94, scene2To3Blend);
          borderOpacity = 0.48;
        }
      } else if (t < 78.0) {
        // Continuous hero weight prevents single-frame pop between beats
        let heroWeight = 0;
        if (card.photo.id === activePhotoId) heroWeight = beatBlend;
        else if (card.photo.id === prevPhotoId) heroWeight = 1 - beatBlend;

        const heroScale = card.photo.lowResolution ? 1.0 : 1.04;
        targetScale = THREE.MathUtils.lerp(0.94, heroScale, heroWeight);
        targetOpacity = THREE.MathUtils.lerp(0.58, 1.0, heroWeight);
        tint = THREE.MathUtils.lerp(0.64, 1.0, heroWeight);
        borderWeight = heroWeight;
        borderOpacity = THREE.MathUtils.lerp(0.48, 0.98, heroWeight);

        // Smoothly fade out already-passed cards sitting between camera and active photo (fixes portrait occlusion)
        if (heroWeight < 0.02) {
          const passedFade = 1 - smoothstep(activeZ + 0.35, activeZ + 2.35, card.group.position.z);
          targetOpacity *= passedFade;
          borderOpacity *= passedFade;
        }
      } else {
        // Exact C0 morph from Scene 6 end (foto-13 hero, others passed/faded) into Scene 7 amphitheater
        const isLastHero = card.photo.id === 'foto-13';
        const startScale = isLastHero ? 1.04 : 0.94;
        const startOpacity = isLastHero ? 1.0 : 0.0;
        const startTint = isLastHero ? 1.0 : 0.64;
        const startBorderWeight = isLastHero ? 1.0 : 0.0;
        const startBorderOpacity = isLastHero ? 0.98 : 0.0;

        const endOpacity = THREE.MathUtils.lerp(0.9, 0.36, letterDim);
        const endTint = THREE.MathUtils.lerp(0.92, 0.6, letterDim);
        const endBorderOpacity = THREE.MathUtils.lerp(0.78, 0.34, letterDim);

        targetScale = THREE.MathUtils.lerp(startScale, 0.82, finaleBlend);
        targetOpacity = THREE.MathUtils.lerp(startOpacity, endOpacity, finaleBlend);
        tint = THREE.MathUtils.lerp(startTint, endTint, finaleBlend);
        borderWeight = THREE.MathUtils.lerp(startBorderWeight, 1.0, finaleBlend);
        borderOpacity = THREE.MathUtils.lerp(startBorderOpacity, endBorderOpacity, finaleBlend);
      }

      card.group.visible = targetOpacity > 0.01;
      if (!card.group.visible) continue;

      card.group.scale.setScalar(targetScale);
      card.photoMesh.material.opacity = targetOpacity;
      card.photoMesh.material.color.setRGB(tint, tint, tint);
      card.backingMesh.material.opacity = targetOpacity;
      this.tmpBorderColor.copy(IDLE_BORDER_COLOR).lerp(ACTIVE_BORDER_COLOR, borderWeight);
      card.borderLine.material.color.copy(this.tmpBorderColor);
      card.borderLine.material.opacity = borderOpacity;
    }

    // 5. Gentle deterministic drift and smooth opacity ramp on ambient particles
    const posAttr = this.ambientGeo.getAttribute('position') as THREE.BufferAttribute;
    if (!this.reducedMotion) {
      const arr = posAttr.array as Float32Array;
      for (let i = 0; i < posAttr.count; i += 1) {
        const i3 = i * 3;
        arr[i3 + 1] = this.ambientBasePos[i3 + 1] + Math.sin(t * 0.28 + i * 0.41) * 0.28;
      }
      posAttr.needsUpdate = true;
    }
    this.ambientMat.opacity =
      0.32 + smoothstep(6, 10, t) * 0.1 + smoothstep(76, 82, t) * 0.1;

    this.renderFrame();
  }

  private handleResize(width: number, height: number): void {
    if (this.disposed) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2));
    this.renderer.setSize(width, height, false);
    this.setTime(this.currentTimeSec);
  }

  private renderFrame(): void {
    if (this.disposed) return;
    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.resizeObserver.disconnect();
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLostBound);

    this.sculptureOpening.dispose();
    this.sculptureFinale.dispose();

    for (const card of this.cards) {
      card.photoMesh.geometry.dispose();
      card.photoMesh.material.dispose();
      card.backingMesh.geometry.dispose();
      card.backingMesh.material.dispose();
      card.borderLine.geometry.dispose();
      card.borderLine.material.dispose();
      card.thumbTexture?.dispose();
    }

    for (const tex of this.fullTextureCache.values()) {
      tex.dispose();
    }
    this.fullTextureCache.clear();
    this.fullCacheOrder.length = 0;
    this.inFlightFullLoads.clear();

    this.placeholderTexture.dispose();
    this.particleTexture.dispose();
    this.ambientGeo.dispose();
    this.ambientMat.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();

    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

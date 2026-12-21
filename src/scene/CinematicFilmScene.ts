import * as THREE from 'three';
import { filmTimeline, storyContent } from '../content/story';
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

interface StarfieldResources {
  points: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  geometry: THREE.BufferGeometry;
  material: THREE.ShaderMaterial;
}

interface TransitionShimmerResources {
  points: THREE.Points<THREE.BufferGeometry, THREE.PointsMaterial>;
  geometry: THREE.BufferGeometry;
  material: THREE.PointsMaterial;
  seeds: Float32Array;
  count: number;
}

const MAX_FULL_TEXTURE_CACHE = 6;
const SCENE2_NEARBY_IDS = new Set(['foto-01', 'foto-08', 'foto-14', 'foto-09']);
const IDLE_BORDER_COLOR = new THREE.Color(0x3a404d);
const ACTIVE_BORDER_COLOR = new THREE.Color(0xd2b379);
const BG_OPENING = new THREE.Color(0x080a10);
const BG_WARM = new THREE.Color(0x0d0f15);
const BG_HORIZON = new THREE.Color(0x0b1019);
const BG_PLAYFUL = new THREE.Color(0x0e1118);
const BG_WATER = new THREE.Color(0x09111a);
const BG_DUSK = new THREE.Color(0x0e1119);
const BG_FINALE = new THREE.Color(0x0b0e14);

const STAR_VERTEX_SHADER = /* glsl */ `
  attribute float aScale;
  attribute float aPhase;
  attribute float aSpeed;
  attribute vec3 aColor;

  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uMotion;

  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec3 pos = position;
    float t = uTime * uMotion;
    pos.y += sin(t * (0.22 + aSpeed * 0.25) + aPhase) * 0.32 * uMotion;
    pos.x += cos(t * (0.14 + aSpeed * 0.18) + aPhase * 1.3) * 0.16 * uMotion;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;

    float depthScale = 44.0 / max(1.8, -mvPosition.z);
    gl_PointSize = clamp(aScale * depthScale * uPixelRatio, 2.4, 20.0);

    float shimmer = 0.62 + 0.38 * sin(t * (0.95 + aSpeed * 1.15) + aPhase * 2.1);
    vTwinkle = mix(0.82, shimmer, uMotion);
    vColor = aColor;
  }
`;

const STAR_FRAGMENT_SHADER = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vTwinkle;

  void main() {
    vec2 uv = gl_PointCoord - vec2(0.5);
    float d = length(uv);
    if (d > 0.5) discard;

    // Soft glowing core + delicate 4-point star glint
    float core = exp(-d * d * 20.0);
    float halo = smoothstep(0.5, 0.0, d) * 0.52;
    float glint = exp(-abs(uv.x) * 22.0) * exp(-abs(uv.y) * 4.2)
                + exp(-abs(uv.y) * 22.0) * exp(-abs(uv.x) * 4.2);
    float alpha = (core * 1.12 + halo + glint * 0.34) * vTwinkle * uOpacity;

    gl_FragColor = vec4(vColor, clamp(alpha, 0.0, 1.0));
  }
`;

function smoothstep(edge0: number, edge1: number, x: number): number {
  const denom = Math.max(0.0001, edge1 - edge0);
  const t = Math.max(0, Math.min(1, (x - edge0) / denom));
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
    g.addColorStop(0.28, 'rgba(232, 211, 169, 0.82)');
    g.addColorStop(0.62, 'rgba(201, 169, 110, 0.18)');
    g.addColorStop(1, 'rgba(201, 169, 110, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createAuraTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, 'rgba(244, 224, 184, 0.65)');
    g.addColorStop(0.38, 'rgba(201, 169, 110, 0.24)');
    g.addColorStop(0.72, 'rgba(201, 169, 110, 0.05)');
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
  const zoneCoords: Record<
    string,
    { x: number; y: number; z: number; ry: number; rx?: number; rz?: number }
  > = {
    // Scene 2/3 — Celebraciones (5 photos, warm corridor)
    'foto-03': { x: 0, y: 0.15, z: -2.0, ry: 0 },
    'foto-01': { x: 4.4, y: 0.35, z: -5.4, ry: -0.18 },
    'foto-08': { x: -4.2, y: 0.05, z: -8.8, ry: 0.12 },
    'foto-14': { x: 3.6, y: 0.25, z: -12.4, ry: -0.1 },
    'foto-19': { x: -2.2, y: 0.1, z: -16.2, ry: 0.06 },

    // Scene 4 — Lugares y horizontes (5 photos, wide vista corridor)
    'foto-09': { x: 3.2, y: 0.55, z: -21.0, ry: -0.14 },
    'foto-04': { x: -3.8, y: -0.2, z: -24.8, ry: 0.15 },
    'foto-02': { x: 3.6, y: 0.45, z: -28.6, ry: -0.14 },
    'foto-06': { x: -3.2, y: 0.75, z: -32.4, ry: 0.14 },
    'foto-15': { x: 1.6, y: 0.05, z: -36.2, ry: -0.06 },

    // Scene 5 — Pequeños momentos (4 photos, brighter lateral gallery)
    'foto-07': { x: -4.4, y: 0.35, z: -40.8, ry: 0.14 },
    'foto-17': { x: 2.8, y: 0.45, z: -43.6, ry: -0.1 },
    'foto-05': { x: -3.6, y: 0.2, z: -47.0, ry: 0.13 },
    'foto-10': { x: 0.4, y: -0.1, z: -51.0, ry: 0.0 },

    // Scene 6 — Junto al agua (5 photos, serene descending water corridor)
    'foto-18': { x: -3.8, y: 0.25, z: -55.4, ry: 0.1 },
    'foto-16': { x: 3.4, y: 0.15, z: -59.0, ry: -0.1 },
    'foto-12': { x: -0.4, y: -0.12, z: -63.0, ry: 0.02 },
    'foto-11': { x: 3.8, y: 0.15, z: -67.0, ry: -0.08 },
    'foto-13': { x: 0.0, y: 0.05, z: -71.4, ry: 0.0 },
  };

  const map = new Map<string, FilmCardPose>();
  const total = photos.length;
  const innerCount = Math.min(8, Math.max(1, Math.floor(total * 0.44)));

  photos.forEach((photo, idx) => {
    const zc = zoneCoords[photo.id] ?? { x: (idx % 2 === 0 ? -2.8 : 2.8), y: 0.1, z: -2 - idx * 3.8, ry: 0 };
    const isInner = idx < innerCount;
    const tierIndex = isInner ? idx : idx - innerCount;
    const tierTotal = isInner ? innerCount : Math.max(1, total - innerCount);
    const angle = (tierIndex / tierTotal) * Math.PI * 2 + (isInner ? Math.PI / innerCount : 0);
    const finaleBaseZ = -80.4 + (isInner ? -0.4 : -2.8) + Math.cos(angle * 2) * 0.45;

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
 * Deterministic Three.js rendering engine synchronized to the dynamic reading-speed timeline.
 * Features crisp full-resolution WebP textures (dpr <= 2, SRGBColorSpace, max anisotropy <= 8,
 * trilinear mipmaps), portrait safe-zone framing (12%-60% viewport band), GPU-twinkling starfield,
 * behind-frame warm aura halo, and starlight transition shimmer between photographs.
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
  private readonly auraTexture: THREE.CanvasTexture;
  private readonly starfield: StarfieldResources;
  private readonly transitionShimmer: TransitionShimmerResources;
  private readonly activeHaloMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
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
  private readonly tmpShimmerFrom = new THREE.Vector3();
  private readonly tmpShimmerTo = new THREE.Vector3();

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
          this.focalBeats.push({
            photoId: beat.photoId,
            startSec: beat.startSec,
            endSec: beat.endSec,
            sceneId: scene.id,
          });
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
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.maxAnisotropy = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 8);
    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = BG_OPENING.clone();
    this.fog = new THREE.FogExp2(BG_OPENING.getHex(), 0.025);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 165);

    const ambientLight = new THREE.AmbientLight(0xf3e2c5, 0.48);
    const keyLight = new THREE.DirectionalLight(0xeed4a6, 0.92);
    keyLight.position.set(2, 5, 10);
    const rimLight = new THREE.DirectionalLight(0x6c86b0, 0.52);
    rimLight.position.set(-4, 2, -20);
    this.scene.add(ambientLight, keyLight, rimLight);

    this.textureLoader = new THREE.TextureLoader();
    this.placeholderTexture = createPlaceholderTexture();
    this.particleTexture = createSoftParticleTexture();
    this.auraTexture = createAuraTexture();

    // Richer GPU-animated floating starfield (~320 mobile / ~640 desktop)
    const starCount = this.isMobile ? 320 : 640;
    this.starfield = this.createStarfield(starCount, dpr);
    this.scene.add(this.starfield.points);

    // Subtle starlight drift awakened exclusively during transitions between photographs
    const shimmerCount = this.isMobile ? 72 : 140;
    this.transitionShimmer = this.createTransitionShimmer(shimmerCount);
    this.scene.add(this.transitionShimmer.points);

    // Warm breathing aura halo seated behind the active photo frame
    const haloGeo = new THREE.PlaneGeometry(1, 1);
    const haloMat = new THREE.MeshBasicMaterial({
      map: this.auraTexture,
      color: 0xe6cda0,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      fog: false,
      toneMapped: false,
    });
    this.activeHaloMesh = new THREE.Mesh(haloGeo, haloMat);
    this.activeHaloMesh.visible = false;
    this.scene.add(this.activeHaloMesh);

    // Share one soft radial texture and cached numeral point cloud across both sculptures
    this.sculptureOpening = createSculpture35(this.isMobile, this.particleTexture);
    this.sculptureOpening.group.position.set(0, 0.25, 3.2);
    this.scene.add(this.sculptureOpening.group);

    this.sculptureFinale = createSculpture35(this.isMobile, this.particleTexture);
    this.sculptureFinale.group.position.set(0, 0.35, -79.0);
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

  private configurePhotoTexture(tex: THREE.Texture): void {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.maxAnisotropy;
    tex.generateMipmaps = true;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
  }

  private createStarfield(count: number, pixelRatio: number): StarfieldResources {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);

    const ivory = new THREE.Color(0xf8f3ea);
    const champagne = new THREE.Color(0xe5cfa5);
    const gold = new THREE.Color(0xcfa968);
    const waterStar = new THREE.Color(0xb8cfe8);
    const tmp = new THREE.Color();

    let seed = 9001;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i += 1) {
      const z = 14 - rand() * 106;
      // Distribute stars broadly across foreground dust and deep backdrop cosmos
      const spreadX = rand() > 0.3 ? 28 : 14;
      const spreadY = rand() > 0.3 ? 16 : 9;
      positions[i * 3] = (rand() - 0.5) * spreadX;
      positions[i * 3 + 1] = (rand() - 0.5) * spreadY;
      positions[i * 3 + 2] = z;

      if (z < -53 && z > -74) {
        tmp.copy(rand() > 0.42 ? waterStar : ivory);
      } else {
        const pick = rand();
        tmp.copy(pick > 0.62 ? ivory : pick > 0.24 ? champagne : gold);
      }

      const brightness = 0.68 + rand() * 0.32;
      colors[i * 3] = tmp.r * brightness;
      colors[i * 3 + 1] = tmp.g * brightness;
      colors[i * 3 + 2] = tmp.b * brightness;

      scales[i] = (0.95 + Math.pow(rand(), 1.6) * 2.35) * (this.isMobile ? 1.1 : 1.0);
      phases[i] = rand() * Math.PI * 2;
      speeds[i] = 0.35 + rand() * 0.95;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geometry.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    geometry.setAttribute('aSpeed', new THREE.BufferAttribute(speeds, 1));

    const material = new THREE.ShaderMaterial({
      vertexShader: STAR_VERTEX_SHADER,
      fragmentShader: STAR_FRAGMENT_SHADER,
      uniforms: {
        uTime: { value: 0 },
        uPixelRatio: { value: pixelRatio },
        uOpacity: { value: 0.72 },
        uMotion: { value: this.reducedMotion ? 0 : 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geometry, material);
    points.frustumCulled = false;
    return { points, geometry, material };
  }

  private createTransitionShimmer(count: number): TransitionShimmerResources {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const seeds = new Float32Array(count * 4);
    const ivory = new THREE.Color(0xfff7e8);
    const champagne = new THREE.Color(0xe5cfa5);
    const gold = new THREE.Color(0xd2ad6d);
    const tmp = new THREE.Color();

    let seed = 3535;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i += 1) {
      seeds[i * 4] = rand(); // arc progress offset 0..1
      seeds[i * 4 + 1] = (rand() - 0.5) * 3.4; // lateral spread
      seeds[i * 4 + 2] = (rand() - 0.5) * 2.2; // vertical spread
      seeds[i * 4 + 3] = rand() * Math.PI * 2; // swirl phase

      const pick = rand();
      tmp.copy(pick > 0.55 ? ivory : pick > 0.2 ? champagne : gold);
      colors[i * 3] = tmp.r;
      colors[i * 3 + 1] = tmp.g;
      colors[i * 3 + 2] = tmp.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: this.isMobile ? 0.14 : 0.125,
      map: this.particleTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      fog: false,
    });

    const points = new THREE.Points(geometry, material);
    points.visible = false;
    points.frustumCulled = false;
    return { points, geometry, material, seeds, count };
  }

  private updateTransitionShimmer(
    fromPos: THREE.Vector3,
    toPos: THREE.Vector3,
    progress: number,
    intensity: number,
    timeSec: number,
  ): void {
    const { points, geometry, material, seeds, count } = this.transitionShimmer;
    if (this.reducedMotion || intensity <= 0.015) {
      points.visible = false;
      material.opacity = 0;
      return;
    }

    points.visible = true;
    material.opacity = intensity * 0.58;

    const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
    const arr = posAttr.array as Float32Array;
    const arcLift = Math.sin(progress * Math.PI) * 0.45;

    for (let i = 0; i < count; i += 1) {
      const s4 = i * 4;
      const offset = seeds[s4];
      const spreadX = seeds[s4 + 1];
      const spreadY = seeds[s4 + 2];
      const phase = seeds[s4 + 3];

      // Particle trails sweep gently along the arc from the previous frame toward the incoming frame
      const p = Math.max(0, Math.min(1, progress * 1.15 - offset * 0.35 + 0.12));
      const envelope = Math.sin(p * Math.PI);
      const bx = THREE.MathUtils.lerp(fromPos.x, toPos.x, p);
      const by = THREE.MathUtils.lerp(fromPos.y, toPos.y, p) + arcLift * envelope;
      const bz = THREE.MathUtils.lerp(fromPos.z, toPos.z, p) + 0.35;

      const swirl = timeSec * 1.1 + phase;
      arr[i * 3] = bx + spreadX * (0.45 + 0.55 * envelope) + Math.cos(swirl) * 0.18;
      arr[i * 3 + 1] = by + spreadY * (0.45 + 0.55 * envelope) + Math.sin(swirl) * 0.14;
      arr[i * 3 + 2] = bz + Math.sin(phase + progress * Math.PI) * 0.65;
    }
    posAttr.needsUpdate = true;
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

      const backingGeom = new THREE.BoxGeometry(
        width + matPadding * 2,
        height + matPadding * 2,
        frameDepth,
      );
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

    // Also warm up the next 2 full-resolution photos right away so Scene 3 opens crystal sharp
    if (this.focalBeats[1]) this.loadFullTexture(this.focalBeats[1].photoId);
    if (this.focalBeats[2]) this.loadFullTexture(this.focalBeats[2].photoId);

    for (const card of this.cards) {
      const thumbUrl = resolveAssetUrl(card.photo.thumbnail);
      this.textureLoader.load(
        thumbUrl,
        (tex) => {
          if (this.disposed) {
            tex.dispose();
            return;
          }
          this.configurePhotoTexture(tex);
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
    if (!card) {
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

    const endingStart = filmTimeline.endingStartSec;

    this.textureLoader.load(
      resolveAssetUrl(card.photo.src),
      (tex) => {
        this.inFlightFullLoads.delete(photoId);
        if (this.disposed) {
          tex.dispose();
          return;
        }
        // Drop late-arriving textures if we already reached finale and this card is not hero
        if (this.currentTimeSec >= endingStart && photoId !== 'foto-03') {
          tex.dispose();
          onDone?.();
          return;
        }
        this.configurePhotoTexture(tex);
        const prev = this.fullTextureCache.get(photoId);
        if (prev && prev !== tex) prev.dispose();
        this.fullTextureCache.set(photoId, tex);
        this.touchCache(photoId);
        card.photoMesh.material.map = tex;
        card.photoMesh.material.needsUpdate = true;
        card.isFullLoaded = true;
        const maxBudget = this.currentTimeSec >= endingStart ? 2 : MAX_FULL_TEXTURE_CACHE;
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

  private getOptimalDistance(
    card: FilmCardEntry,
    heightFraction: number,
    widthFraction: number,
  ): number {
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const tanV = Math.tan(vFov / 2);
    const tanH = tanV * this.camera.aspect;
    const distH = (card.height * 1.12) / (2 * tanV * heightFraction);
    const distW = (card.width * 1.12) / (2 * tanH * widthFraction);
    const baseDist = Math.max(distH, distW, 3.6);
    return card.photo.lowResolution ? baseDist * 1.18 : baseDist;
  }

  private computeFocalCameraInto(
    card: FilmCardEntry,
    beatLocalProgress: number,
    sceneId: string,
    outPos: THREE.Vector3,
    outLook: THREE.Vector3,
  ): void {
    const aspect = this.camera.aspect;
    const isPortrait = aspect < 0.85;
    const isShortLandscape = this.container.clientHeight < 520 && aspect > 1.3;

    // Portrait fits photo comfortably inside the 12%-60% upper-center band close to FilmOverlay
    const hFrac = isShortLandscape ? 0.5 : isPortrait ? 0.46 : 0.57;
    const wFrac = isPortrait ? 0.85 : 0.68;
    const dist = this.getOptimalDistance(card, hFrac, wFrac);

    // Shift camera target downward in world Y -> elevates projected photograph cleanly above FilmOverlay
    const vFov = THREE.MathUtils.degToRad(this.camera.fov);
    const frustumHeight = 2 * dist * Math.tan(vFov / 2);
    const verticalLiftFraction = isShortLandscape ? 0.08 : isPortrait ? 0.112 : 0.068;
    const worldSafeShiftY = frustumHeight * verticalLiftFraction;

    const sweep = this.reducedMotion ? 0 : (beatLocalProgress - 0.5) * 2;
    let lateralOffset = 0;
    let verticalOffset = 0;
    let dollyOffset = 0;

    if (sceneId === 'celebraciones') {
      dollyOffset = -sweep * 0.16;
      lateralOffset = sweep * 0.11;
    } else if (sceneId === 'lugares-horizontes') {
      lateralOffset = sweep * 0.22;
      dollyOffset = -sweep * 0.2;
    } else if (sceneId === 'pequenos-momentos') {
      lateralOffset = card.photo.id === 'foto-10' ? sweep * 0.26 : sweep * 0.3;
      verticalOffset = this.reducedMotion ? 0 : Math.sin(beatLocalProgress * Math.PI) * 0.07;
    } else if (sceneId === 'junto-al-agua') {
      if (card.photo.id === 'foto-11') {
        verticalOffset = -sweep * 0.15;
      } else if (card.photo.id === 'foto-13') {
        dollyOffset = beatLocalProgress > 0.7 ? (beatLocalProgress - 0.7) * 1.05 : 0;
      } else {
        lateralOffset = sweep * 0.13;
      }
    }

    this.tmpNormal.set(0, 0, 1).applyAxisAngle(this.tmpUp, card.pose.rotY);
    this.tmpRight.set(1, 0, 0).applyAxisAngle(this.tmpUp, card.pose.rotY);

    outPos
      .copy(card.pose.pos)
      .addScaledVector(this.tmpNormal, dist + dollyOffset)
      .addScaledVector(this.tmpRight, lateralOffset);
    outPos.y += verticalOffset - worldSafeShiftY;

    outLook.copy(card.pose.pos);
    outLook.y -= worldSafeShiftY;
  }

  /**
   * Computes responsive Scene 7 amphitheater coordinates so all frames remain visible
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
    const s1 = filmTimeline.sceneById['el-numero'];
    const s2 = filmTimeline.sceneById['album-cobra-vida'];
    const s3 = filmTimeline.sceneById['celebraciones'];
    const s4 = filmTimeline.sceneById['lugares-horizontes'];
    const s5 = filmTimeline.sceneById['pequenos-momentos'];
    const s6 = filmTimeline.sceneById['junto-al-agua'];
    const s7 = filmTimeline.sceneById['la-historia-continua'];

    const duskStart = Math.max(s6.startSec + 4, s6.endSec - 5.5);

    if (t < s1.endSec) return BG_OPENING;
    if (t < s2.endSec) {
      return this.tmpColor
        .copy(BG_OPENING)
        .lerp(BG_WARM, smoothstep(s2.startSec, s2.startSec + Math.min(8, s2.durationSec * 0.78), t));
    }
    if (t < s3.endSec) return BG_WARM;
    if (t < s4.endSec) {
      return this.tmpColor.copy(BG_WARM).lerp(BG_HORIZON, smoothstep(s4.startSec, s4.startSec + 5, t));
    }
    if (t < s5.endSec) {
      return this.tmpColor
        .copy(BG_HORIZON)
        .lerp(BG_PLAYFUL, smoothstep(s5.startSec, s5.startSec + 4.5, t));
    }
    if (t < duskStart) {
      return this.tmpColor.copy(BG_PLAYFUL).lerp(BG_WATER, smoothstep(s6.startSec, s6.startSec + 4.5, t));
    }
    if (t < s7.startSec) {
      return this.tmpColor.copy(BG_WATER).lerp(BG_DUSK, smoothstep(duskStart, s7.startSec - 0.5, t));
    }
    return this.tmpColor.copy(BG_DUSK).lerp(BG_FINALE, smoothstep(s7.startSec, s7.startSec + 6, t));
  }

  private manageLookaheadTextures(t: number): void {
    const endingStart = filmTimeline.endingStartSec;
    const s3Start = filmTimeline.sceneById['celebraciones'].startSec;
    const isFinale = t >= endingStart;

    let beatKey: string;
    let activeIdx = -1;

    if (isFinale) {
      beatKey = 'finale';
    } else if (t < s3Start) {
      beatKey = 'opening';
    } else {
      activeIdx = this.focalBeats.findIndex((b) => t >= b.startSec && t < b.endSec);
      if (activeIdx === -1) activeIdx = this.focalBeats.length - 1;
      beatKey = `b-${activeIdx}`;
    }

    if (beatKey === this.lastTextureBeatKey) return;
    this.lastTextureBeatKey = beatKey;

    this.protectedTextureIds.clear();
    this.protectedTextureIds.add('foto-03');

    if (isFinale) {
      const lastPhotoId = this.focalBeats[this.focalBeats.length - 1]?.photoId;
      if (lastPhotoId) this.protectedTextureIds.add(lastPhotoId);
      this.evictExcessFullTextures(this.protectedTextureIds, 2);
      return;
    }

    if (beatKey === 'opening') {
      const b0 = this.focalBeats[0]?.photoId;
      const b1 = this.focalBeats[1]?.photoId;
      const b2 = this.focalBeats[2]?.photoId;
      for (const id of [b0, b1, b2]) {
        if (!id) continue;
        this.protectedTextureIds.add(id);
        this.loadFullTexture(id);
      }
      this.evictExcessFullTextures(this.protectedTextureIds, MAX_FULL_TEXTURE_CACHE);
      return;
    }

    if (activeIdx >= 0) {
      // Sliding full-resolution window: [index - 1, index, index + 1, index + 2]
      const windowOffsets = [0, 1, -1, 2];
      for (const offset of windowOffsets) {
        const beat = this.focalBeats[activeIdx + offset];
        if (!beat) continue;
        this.protectedTextureIds.add(beat.photoId);
        this.loadFullTexture(beat.photoId);
      }
    }
    this.evictExcessFullTextures(this.protectedTextureIds, MAX_FULL_TEXTURE_CACHE);
  }

  public setReducedMotion(value: boolean): void {
    this.reducedMotion = value;
    this.starfield.material.uniforms.uMotion.value = value ? 0 : 1;
    this.setTime(this.currentTimeSec);
  }

  /**
   * Pure deterministic render at master timeline time `t` (0 .. filmTimeline.totalDurationSec).
   */
  public setTime(timeSec: number): void {
    if (this.disposed) return;
    const t = Math.max(0, Math.min(storyContent.totalDurationSec, timeSec));
    this.currentTimeSec = t;

    const s1 = filmTimeline.sceneById['el-numero'];
    const s2 = filmTimeline.sceneById['album-cobra-vida'];
    const s5 = filmTimeline.sceneById['pequenos-momentos'];
    const s7 = filmTimeline.sceneById['la-historia-continua'];

    this.manageLookaheadTextures(t);

    // 1. Background & smoothly ramped fog/atmosphere
    const bg = this.getAtmosphereAtTime(t);
    (this.scene.background as THREE.Color).copy(bg);
    this.fog.color.copy(bg);
    const playfulDip =
      smoothstep(s5.startSec - 2, s5.startSec + 2, t) *
      (1 - smoothstep(s5.endSec - 2, s5.endSec + 2, t));
    const finaleFog = smoothstep(s7.startSec - 2, s7.startSec + 4, t);
    this.fog.density = 0.025 - playfulDip * 0.005 - finaleFog * 0.009;

    // 2. Sculptural "35" (Opening Scene 1 & Finale Scene 7) — skip CPU work when invisible
    this.sculptureOpening.group.visible = t < s1.endSec + 0.8;
    if (this.sculptureOpening.group.visible) {
      const openForm = easeOutCubic(Math.min(1, t / Math.min(2.1, s1.durationSec * 0.44)));
      const openFadeOut = 1 - smoothstep(s1.endSec - 1.3, s1.endSec + 0.5, t);
      this.sculptureOpening.update(openForm, openFadeOut, 0.96, t, this.reducedMotion);
    }

    this.sculptureFinale.group.visible = t >= s7.startSec - 0.4;
    if (this.sculptureFinale.group.visible) {
      const finaleFadeIn = smoothstep(s7.startSec, s7.startSec + 4.4, t);
      this.sculptureFinale.update(
        smoothstep(s7.startSec, s7.startSec + 5.6, t),
        finaleFadeIn * 0.96,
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
    let transitionIntensity = 0;
    let transitionProgress = 0;
    let hasShimmerPath = false;

    // Exact C0 start at s7.startSec (zero early drift or 1-frame camera jump)
    const finaleBlend = smoothstep(s7.startSec, s7.startSec + 6.0, t);
    const aspect = this.camera.aspect;
    const isPortrait = aspect < 0.85;

    // Precompute Scene 2 arrival target for monotonic forward dolly from Scene 1
    const heroCard = this.cardsById.get('foto-03')!;
    this.computeFocalCameraInto(heroCard, 0, 'celebraciones', this.tmpCurrPos, this.tmpCurrLook);
    const scene1EndZ = Math.max(4.3, this.tmpCurrPos.z + 0.45);
    const scene1LookY = isPortrait ? -0.32 : 0.14;

    if (t < s1.endSec) {
      const baseZ = aspect < 0.6 ? 16.4 : isPortrait ? 14.8 : 11.8;
      const pushStart = Math.max(2.1, s1.endSec - 1.8);
      const push = easeOutCubic(smoothstep(pushStart, s1.endSec, t));
      this.camera.position.set(0, isPortrait ? -0.15 : 0.25, baseZ - push * (baseZ - scene1EndZ));
      this.camera.lookAt(0, scene1LookY, 3.2);
    } else if (t < s2.endSec) {
      activePhotoId = 'foto-03';
      activeZ = heroCard.pose.pos.z;
      const p = smoothstep(s2.startSec, s2.endSec, t);
      this.tmpPrevPos.set(0, isPortrait ? -0.15 : 0.25, scene1EndZ);
      this.tmpPrevLook.set(0, scene1LookY, 3.2);
      const blend = easeOutCubic(Math.min(1, p * 1.25));
      this.camera.position.copy(this.tmpPrevPos).lerp(this.tmpCurrPos, blend);
      this.tmpLook.copy(this.tmpPrevLook).lerp(this.tmpCurrLook, easeOutCubic(Math.min(1, p * 1.65)));
      this.camera.lookAt(this.tmpLook);

      // Portal starlight sweep during the agile opening dive into the album
      const diveWindow = smoothstep(s2.startSec, s2.startSec + Math.min(2.4, s2.durationSec * 0.36), t);
      if (diveWindow > 0.01 && diveWindow < 0.99) {
        transitionProgress = diveWindow;
        transitionIntensity = Math.sin(diveWindow * Math.PI) * 0.9;
        this.tmpShimmerFrom.set(0, 0.25, 3.2);
        this.tmpShimmerTo.copy(heroCard.pose.pos);
        hasShimmerPath = true;
      }
    } else if (t < s7.startSec) {
      let beatIdx = this.focalBeats.findIndex((b) => t >= b.startSec && t < b.endSec);
      if (beatIdx === -1) beatIdx = this.focalBeats.length - 1;
      const beat = this.focalBeats[beatIdx];
      activePhotoId = beat.photoId;
      const card = this.cardsById.get(beat.photoId)!;
      activeZ = card.pose.pos.z;
      const beatDuration = Math.max(0.01, beat.endSec - beat.startSec);
      const localP = (t - beat.startSec) / beatDuration;
      this.computeFocalCameraInto(card, localP, beat.sceneId, this.tmpCurrPos, this.tmpCurrLook);

      const transDur = Math.min(1.25, beatDuration * 0.28);
      if (beatIdx > 0 && t - beat.startSec < transDur) {
        const prevBeat = this.focalBeats[beatIdx - 1];
        prevPhotoId = prevBeat.photoId;
        const prevCard = this.cardsById.get(prevBeat.photoId)!;
        this.computeFocalCameraInto(prevCard, 1, prevBeat.sceneId, this.tmpPrevPos, this.tmpPrevLook);
        beatBlend = smoothstep(beat.startSec, beat.startSec + transDur, t);
        activeZ = THREE.MathUtils.lerp(prevCard.pose.pos.z, card.pose.pos.z, beatBlend);

        this.tmpVecA.copy(this.tmpPrevPos).lerp(this.tmpCurrPos, beatBlend);
        const isChapterJump = prevBeat.sceneId !== beat.sceneId;
        if (isChapterJump && !this.reducedMotion) {
          this.tmpVecA.x += Math.sin(beatBlend * Math.PI) * 1.05;
          this.tmpVecA.y += Math.sin(beatBlend * Math.PI) * 0.42;
        }
        this.camera.position.copy(this.tmpVecA);
        this.tmpLook.copy(this.tmpPrevLook).lerp(this.tmpCurrLook, beatBlend);
        this.camera.lookAt(this.tmpLook);

        transitionProgress = beatBlend;
        transitionIntensity = Math.sin(beatBlend * Math.PI) * (isChapterJump ? 1.0 : 0.78);
        this.tmpShimmerFrom.copy(prevCard.pose.pos);
        this.tmpShimmerTo.copy(card.pose.pos);
        hasShimmerPath = true;
      } else {
        this.camera.position.copy(this.tmpCurrPos);
        this.camera.lookAt(this.tmpCurrLook);
      }
    } else {
      // Scene 7: continuous FOV/aspect-aware pull-back framing all photos around the 35 sculpture
      const lastBeatPhotoId = this.focalBeats[this.focalBeats.length - 1]?.photoId ?? 'foto-13';
      const lastCard = this.cardsById.get(lastBeatPhotoId) ?? this.cards[this.cards.length - 1];
      this.computeFocalCameraInto(lastCard, 1, 'junto-al-agua', this.tmpPrevPos, this.tmpPrevLook);

      const vFov = THREE.MathUtils.degToRad(this.camera.fov);
      const tanV = Math.tan(vFov / 2);
      const tanH = tanV * aspect;
      const portraitMix = 1 - smoothstep(0.5, 1.05, aspect);
      const halfSpanW = THREE.MathUtils.lerp(13.2, 8.9, portraitMix);
      const halfSpanH = THREE.MathUtils.lerp(7.8, 11.2, portraitMix);
      const reqDist = Math.max(halfSpanW / (tanH * 0.9), halfSpanH / (tanV * 0.84), 25.5);
      const pullZ = -81.0 + reqDist;

      this.tmpCurrPos.set(0, 0.55, pullZ);
      this.tmpCurrLook.set(0, 0.25, -80.0);

      const mix = easeOutCubic(finaleBlend);
      this.tmpVecB.copy(this.tmpPrevPos).lerp(this.tmpCurrPos, mix);
      const finaleSettleTime = s7.startSec + 6.0;
      if (!this.reducedMotion && t >= finaleSettleTime) {
        this.tmpVecB.x += Math.sin((t - finaleSettleTime) * 0.2) * 0.26;
      }
      this.camera.position.copy(this.tmpVecB);
      this.tmpLook.copy(this.tmpPrevLook).lerp(this.tmpCurrLook, mix);
      this.camera.lookAt(this.tmpLook);

      if (finaleBlend > 0.02 && finaleBlend < 0.98) {
        transitionProgress = finaleBlend;
        transitionIntensity = Math.sin(finaleBlend * Math.PI) * 0.85;
        this.tmpShimmerFrom.copy(lastCard.pose.pos);
        this.tmpShimmerTo.set(0, 0.35, -79.0);
        hasShimmerPath = true;
      }
    }

    // 4. Update all card transforms, smooth highlights, occlusion fade & finale morph
    const scene2Reveal = smoothstep(
      s2.startSec + 0.15,
      s2.startSec + Math.min(3.4, s2.durationSec * 0.48),
      t,
    );
    const scene2To3Blend = smoothstep(s2.endSec - 1.2, s2.endSec + 0.8, t);
    const letterDim = smoothstep(
      storyContent.letterRevealSec - 1.5,
      storyContent.letterRevealSec + 1.8,
      t,
    );
    const lastFocalPhotoId = this.focalBeats[this.focalBeats.length - 1]?.photoId ?? 'foto-13';

    let activeCardEntry: FilmCardEntry | null = null;
    let activeCardOpacity = 0;

    for (const card of this.cards) {
      if (t < s1.endSec) {
        card.group.visible = false;
        continue;
      }

      this.computeFinaleCardPos(card.pose, aspect, this.tmpFinalePos);
      this.tmpVecA.copy(card.pose.pos).lerp(this.tmpFinalePos, easeOutCubic(finaleBlend));
      const floatY = this.reducedMotion
        ? 0
        : Math.sin(t * 0.52 + card.pose.phase) * (finaleBlend > 0.05 ? 0.055 : 0.028);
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

      if (t < s2.endSec) {
        if (card.photo.id === 'foto-03') {
          targetOpacity = smoothstep(s2.startSec, s2.startSec + 1.6, t);
          targetScale = 1.0 + smoothstep(s2.startSec + 1.8, s2.endSec - 0.15, t) * 0.035;
          tint = 1.0;
          borderWeight = 1.0;
          borderOpacity = 0.96;
          activeCardEntry = card;
          activeCardOpacity = targetOpacity;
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
      } else if (t < s7.startSec) {
        let heroWeight = 0;
        if (card.photo.id === activePhotoId) {
          heroWeight = beatBlend;
          activeCardEntry = card;
          activeCardOpacity = beatBlend;
        } else if (card.photo.id === prevPhotoId) {
          heroWeight = 1 - beatBlend;
        }

        const heroScale = card.photo.lowResolution ? 1.0 : 1.035;
        targetScale = THREE.MathUtils.lerp(0.94, heroScale, heroWeight);
        targetOpacity = THREE.MathUtils.lerp(0.56, 1.0, heroWeight);
        tint = THREE.MathUtils.lerp(0.62, 1.0, heroWeight);
        borderWeight = heroWeight;
        borderOpacity = THREE.MathUtils.lerp(0.46, 0.98, heroWeight);

        // Smoothly fade out already-passed cards sitting between camera and active photo
        if (heroWeight < 0.02) {
          const passedFade = 1 - smoothstep(activeZ + 0.35, activeZ + 2.35, card.group.position.z);
          targetOpacity *= passedFade;
          borderOpacity *= passedFade;
        }
      } else {
        const isLastHero = card.photo.id === lastFocalPhotoId;
        const startScale = isLastHero ? 1.035 : 0.94;
        const startOpacity = isLastHero ? 1.0 : 0.0;
        const startTint = isLastHero ? 1.0 : 0.62;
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

    // 5. Breathing warm halo seated delicately behind the active photograph
    if (activeCardEntry && activeCardOpacity > 0.05 && t < s7.startSec) {
      this.activeHaloMesh.visible = true;
      this.tmpNormal.set(0, 0, -1).applyAxisAngle(this.tmpUp, activeCardEntry.group.rotation.y);
      this.activeHaloMesh.position
        .copy(activeCardEntry.group.position)
        .addScaledVector(this.tmpNormal, 0.22);
      this.activeHaloMesh.rotation.copy(activeCardEntry.group.rotation);
      const pulse = this.reducedMotion ? 1.0 : 1.0 + Math.sin(t * 1.15) * 0.045;
      this.activeHaloMesh.scale.set(
        activeCardEntry.width * 2.15 * pulse,
        activeCardEntry.height * 2.05 * pulse,
        1,
      );
      this.activeHaloMesh.material.opacity =
        activeCardOpacity * (0.24 + transitionIntensity * 0.14);
    } else {
      this.activeHaloMesh.visible = false;
    }

    // 6. Floating GPU starfield & transition starlight shimmer
    this.starfield.material.uniforms.uTime.value = t;
    this.starfield.material.uniforms.uOpacity.value =
      0.74 +
      smoothstep(s1.endSec - 1, s2.startSec + 3, t) * 0.12 +
      smoothstep(s7.startSec - 2, s7.startSec + 4, t) * 0.12;

    if (hasShimmerPath) {
      this.updateTransitionShimmer(
        this.tmpShimmerFrom,
        this.tmpShimmerTo,
        transitionProgress,
        transitionIntensity,
        t,
      );
    } else {
      this.transitionShimmer.points.visible = false;
    }

    this.renderFrame();
  }

  private handleResize(width: number, height: number): void {
    if (this.disposed) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(width, height, false);
    this.starfield.material.uniforms.uPixelRatio.value = dpr;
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
    this.auraTexture.dispose();
    this.starfield.geometry.dispose();
    this.starfield.material.dispose();
    this.transitionShimmer.geometry.dispose();
    this.transitionShimmer.material.dispose();
    this.activeHaloMesh.geometry.dispose();
    this.activeHaloMesh.material.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();

    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}

import gsap from 'gsap';
import * as THREE from 'three';
import type { AppStage, ChapterFilter, MemoryPhoto } from '../content/types';
import { resolveAssetUrl } from '../utils/assets';
import { computeFrameDimensions } from '../utils/photoLayout';

export interface ConstellationSceneOptions {
  container: HTMLElement;
  photos: MemoryPhoto[];
  initialStage: AppStage;
  initialChapter: ChapterFilter;
  initialSelectedId: string;
  reducedMotion: boolean;
  onSelectPhoto: (photoId: string) => void;
  onOpenPhoto: (photoId: string) => void;
  onStepPhoto: (direction: 1 | -1) => void;
  onContextLoss: () => void;
}

interface PhotoCardEntry {
  photo: MemoryPhoto;
  index: number;
  width: number;
  height: number;
  /** Exclusively owned by GSAP layoutCards() tweens */
  group: THREE.Group;
  /** Exclusively owned by tick() for gentle frame-rate-independent breathing/float */
  floatGroup: THREE.Group;
  photoMesh: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;
  backingMesh: THREE.Mesh<THREE.BoxGeometry, THREE.MeshStandardMaterial>;
  borderLine: THREE.LineSegments<THREE.EdgesGeometry, THREE.LineBasicMaterial>;
  thumbTexture: THREE.Texture | null;
  tintProxy: { level: number };
  basePos: THREE.Vector3;
  baseRotY: number;
  phaseOffset: number;
  isFullLoaded: boolean;
}

const MAX_FULL_TEXTURE_CACHE = 5;
const FOG_COLOR = 0x0b0e14;
const IDLE_BORDER_COLOR = new THREE.Color(0x3a404d);
const CHAPTER_BORDER_COLOR = new THREE.Color(0x837254);
const ACTIVE_BORDER_COLOR = new THREE.Color(0xc9a96e);
const MATTE_COLOR = 0x171c25;

function createParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gradient.addColorStop(0, 'rgba(244, 239, 230, 1)');
    gradient.addColorStop(0.28, 'rgba(228, 209, 172, 0.72)');
    gradient.addColorStop(0.65, 'rgba(201, 169, 110, 0.14)');
    gradient.addColorStop(1, 'rgba(201, 169, 110, 0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createPlaceholderTexture(color = '#151a23'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 4;
  canvas.height = 4;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, 4, 4);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/**
 * Isolated Three.js scene representing the family photographs in a serene elliptical constellation.
 * No application state or React imports live here.
 */
export class MemoryConstellationScene {
  private readonly container: HTMLElement;
  private readonly photos: MemoryPhoto[];
  private readonly onSelectPhoto: (photoId: string) => void;
  private readonly onOpenPhoto: (photoId: string) => void;
  private readonly onStepPhoto: (direction: 1 | -1) => void;
  private readonly onContextLoss: () => void;

  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly camera: THREE.PerspectiveCamera;
  private readonly rootGroup: THREE.Group;
  private readonly textureLoader: THREE.TextureLoader;
  private readonly placeholderTexture: THREE.CanvasTexture;
  private readonly particleTexture: THREE.CanvasTexture;
  private readonly particleGeometry: THREE.BufferGeometry;
  private readonly particleMaterial: THREE.PointsMaterial;
  private readonly particles: THREE.Points;
  private readonly cards: PhotoCardEntry[] = [];
  private readonly cardsById = new Map<string, PhotoCardEntry>();
  private readonly fullTextureCache = new Map<string, THREE.Texture>();
  private readonly fullCacheOrder: string[] = [];
  private readonly inFlightFullLoads = new Set<string>();
  private readonly activeTweens: gsap.core.Tween[] = [];
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNDC = new THREE.Vector2();

  private readonly isMobile: boolean;
  private readonly finePointer: boolean;
  private stage: AppStage;
  private chapter: ChapterFilter;
  private selectedId: string;
  private reducedMotion: boolean;
  private paused = false;
  private disposed = false;
  private elapsedSeconds = 0;
  private lastTickMs = 0;
  private staticTransitionTimer: number | null = null;

  private targetParallaxX = 0;
  private targetParallaxY = 0;
  private currentParallaxX = 0;
  private currentParallaxY = 0;
  private cameraBaseZ = 9.4;
  private cameraBaseY = 0.15;
  private cameraTargetY = 0.15;
  private cameraLookY = 0;

  private pointerDownPos: { x: number; y: number } | null = null;
  private isDragging = false;
  private maxAnisotropy = 1;

  private readonly resizeObserver: ResizeObserver;
  private readonly handlePointerMoveBound: (e: PointerEvent) => void;
  private readonly handlePointerDownBound: (e: PointerEvent) => void;
  private readonly handlePointerUpBound: (e: PointerEvent) => void;
  private readonly handlePointerCancelBound: () => void;
  private readonly handlePointerLeaveBound: () => void;
  private readonly handleVisibilityChangeBound: () => void;
  private readonly handleContextLostBound: (e: Event) => void;

  constructor(options: ConstellationSceneOptions) {
    this.container = options.container;
    this.photos = options.photos;
    this.stage = options.initialStage;
    this.chapter = options.initialChapter;
    this.selectedId = options.initialSelectedId;
    this.reducedMotion = options.reducedMotion;
    this.onSelectPhoto = options.onSelectPhoto;
    this.onOpenPhoto = options.onOpenPhoto;
    this.onStepPhoto = options.onStepPhoto;
    this.onContextLoss = options.onContextLoss;

    const width = Math.max(this.container.clientWidth, 320);
    const height = Math.max(this.container.clientHeight, 320);
    this.isMobile = width < 768;
    this.finePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: fine)').matches;

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setClearColor(FOG_COLOR, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.isMobile ? 1.5 : 2));
    this.renderer.setSize(width, height, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.touchAction = 'pan-y';
    this.maxAnisotropy = Math.min(this.renderer.capabilities.getMaxAnisotropy(), 4);

    this.container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(FOG_COLOR);
    this.scene.fog = new THREE.FogExp2(FOG_COLOR, 0.044);

    this.camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 60);
    this.rootGroup = new THREE.Group();
    this.scene.add(this.rootGroup);

    // Subtle lighting exclusively for graphite bevel frames (photo faces stay MeshBasicMaterial)
    const ambientLight = new THREE.AmbientLight(0xf3e2c5, 0.42);
    const keyLight = new THREE.DirectionalLight(0xeed4a6, 0.92);
    keyLight.position.set(2.5, 4.2, 7.5);
    const rimLight = new THREE.DirectionalLight(0x5b6e94, 0.48);
    rimLight.position.set(-5.0, 2.2, -5.5);
    this.scene.add(ambientLight, keyLight, rimLight);

    this.textureLoader = new THREE.TextureLoader();
    this.placeholderTexture = createPlaceholderTexture('#151a23');

    // Particles (bounded stardust, zero texture dependency)
    this.particleTexture = createParticleTexture();
    const { geometry, material, points } = this.createParticles(this.isMobile ? 80 : 160);
    this.particleGeometry = geometry;
    this.particleMaterial = material;
    this.particles = points;
    this.scene.add(this.particles);

    this.buildPhotoCards();
    this.updateCameraFraming(width, height, true);
    this.layoutCards(true);
    this.loadThumbTextures();
    this.upgradeFullTexture(this.selectedId);

    // Listeners
    this.handlePointerMoveBound = this.onPointerMove.bind(this);
    this.handlePointerDownBound = this.onPointerDown.bind(this);
    this.handlePointerUpBound = this.onPointerUp.bind(this);
    this.handlePointerCancelBound = this.onPointerCancel.bind(this);
    this.handlePointerLeaveBound = this.onPointerLeave.bind(this);
    this.handleVisibilityChangeBound = this.onVisibilityChange.bind(this);
    this.handleContextLostBound = this.onWebGLContextLost.bind(this);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.handlePointerMoveBound);
    dom.addEventListener('pointerdown', this.handlePointerDownBound);
    dom.addEventListener('pointerup', this.handlePointerUpBound);
    dom.addEventListener('pointercancel', this.handlePointerCancelBound);
    dom.addEventListener('pointerleave', this.handlePointerLeaveBound);
    dom.addEventListener('webglcontextlost', this.handleContextLostBound, false);
    document.addEventListener('visibilitychange', this.handleVisibilityChangeBound);

    this.resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.max(Math.round(entry.contentRect.width), 300);
        const h = Math.max(Math.round(entry.contentRect.height), 260);
        this.handleResize(w, h);
      }
    });
    this.resizeObserver.observe(this.container);

    this.syncLoopState();
    this.renderSingleFrame();
  }

  private createParticles(count: number) {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const ivory = new THREE.Color(0xf4efe6);
    const champagne = new THREE.Color(0xd6be8e);
    const temp = new THREE.Color();

    let placed = 0;
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    while (placed < count) {
      const x = (rand() - 0.5) * 26;
      const y = (rand() - 0.5) * 14;
      const z = -12 + rand() * 19;
      // Keep an exclusion corridor around the focal photograph so sparkles never obscure faces
      if (Math.abs(x) < 2.5 && Math.abs(y) < 2.1 && z > 1.0 && z < 6.4) {
        continue;
      }
      positions[placed * 3] = x;
      positions[placed * 3 + 1] = y;
      positions[placed * 3 + 2] = z;
      temp.copy(rand() > 0.42 ? champagne : ivory);
      const brightness = 0.55 + rand() * 0.45;
      colors[placed * 3] = temp.r * brightness;
      colors[placed * 3 + 1] = temp.g * brightness;
      colors[placed * 3 + 2] = temp.b * brightness;
      placed += 1;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const material = new THREE.PointsMaterial({
      size: this.isMobile ? 0.14 : 0.12,
      map: this.particleTexture,
      vertexColors: true,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
    });

    const points = new THREE.Points(geometry, material);
    points.renderOrder = -1;
    return { geometry, material, points };
  }

  private buildPhotoCards(): void {
    const frameDepth = 0.055;
    const matPadding = 0.085;

    this.photos.forEach((photo, index) => {
      const { width, height } = computeFrameDimensions(photo);
      const group = new THREE.Group();
      const floatGroup = new THREE.Group();
      group.userData = { photoId: photo.id };
      group.add(floatGroup);

      // Graphite architectural backing plate
      const backingGeom = new THREE.BoxGeometry(width + matPadding * 2, height + matPadding * 2, frameDepth);
      const backingMat = new THREE.MeshStandardMaterial({
        color: MATTE_COLOR,
        roughness: 0.78,
        metalness: 0.18,
        transparent: true,
        opacity: 1,
      });
      const backingMesh = new THREE.Mesh(backingGeom, backingMat);
      backingMesh.position.z = -frameDepth / 2 - 0.004;
      backingMesh.userData = { photoId: photo.id };

      // Fine hairline edge around the mat (shifts to muted antique champagne on focus)
      const edgesGeom = new THREE.EdgesGeometry(backingGeom);
      const edgeMat = new THREE.LineBasicMaterial({
        color: IDLE_BORDER_COLOR.clone(),
        transparent: true,
        opacity: 0.75,
      });
      const borderLine = new THREE.LineSegments(edgesGeom, edgeMat);
      borderLine.position.z = backingMesh.position.z;

      // Photo plane: MeshBasicMaterial keeps authentic skin tones and daylight hues unaffected by scene lights
      const photoGeom = new THREE.PlaneGeometry(width, height);
      const photoMat = new THREE.MeshBasicMaterial({
        map: this.placeholderTexture,
        color: new THREE.Color(0xb2b7c2),
        transparent: true,
        opacity: 1,
      });
      const photoMesh = new THREE.Mesh(photoGeom, photoMat);
      photoMesh.position.z = 0.004;
      photoMesh.userData = { photoId: photo.id };

      floatGroup.add(backingMesh, borderLine, photoMesh);
      this.rootGroup.add(group);

      const entry: PhotoCardEntry = {
        photo,
        index,
        width,
        height,
        group,
        floatGroup,
        photoMesh,
        backingMesh,
        borderLine,
        thumbTexture: null,
        tintProxy: { level: 0.8 },
        basePos: new THREE.Vector3(),
        baseRotY: 0,
        phaseOffset: index * 1.17,
        isFullLoaded: false,
      };
      this.cards.push(entry);
      this.cardsById.set(photo.id, entry);
    });
  }

  private loadThumbTextures(): void {
    for (const card of this.cards) {
      const thumbUrl = resolveAssetUrl(card.photo.thumbnail);
      this.textureLoader.load(
        thumbUrl,
        (texture) => {
          if (this.disposed) {
            texture.dispose();
            return;
          }
          texture.colorSpace = THREE.SRGBColorSpace;
          texture.anisotropy = this.maxAnisotropy;
          card.thumbTexture = texture;
          if (!card.isFullLoaded) {
            card.photoMesh.material.map = texture;
            card.photoMesh.material.needsUpdate = true;
          }
          this.renderSingleFrame();
        },
        undefined,
        () => {
          // Keeps neutral graphite placeholder if a thumbnail fails to load
        },
      );
    }
  }

  private upgradeFullTexture(photoId: string): void {
    const card = this.cardsById.get(photoId);
    if (!card || card.photo.lowResolution) return;

    const cached = this.fullTextureCache.get(photoId);
    if (cached) {
      this.touchCache(photoId);
      card.photoMesh.material.map = cached;
      card.photoMesh.material.needsUpdate = true;
      card.isFullLoaded = true;
      this.renderSingleFrame();
      return;
    }

    if (this.inFlightFullLoads.has(photoId)) return;
    this.inFlightFullLoads.add(photoId);

    const fullUrl = resolveAssetUrl(card.photo.src);
    this.textureLoader.load(
      fullUrl,
      (texture) => {
        this.inFlightFullLoads.delete(photoId);
        if (this.disposed) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = this.maxAnisotropy;

        const existing = this.fullTextureCache.get(photoId);
        if (existing && existing !== texture) {
          existing.dispose();
        }
        this.fullTextureCache.set(photoId, texture);
        this.touchCache(photoId);

        if (this.selectedId === photoId) {
          card.photoMesh.material.map = texture;
          card.photoMesh.material.needsUpdate = true;
          card.isFullLoaded = true;
          this.renderSingleFrame();
        }
        this.evictExcessFullTextures();
      },
      undefined,
      () => {
        this.inFlightFullLoads.delete(photoId);
        // Fallback silently retains thumbnail or placeholder
      },
    );
  }

  private touchCache(photoId: string): void {
    const existingIdx = this.fullCacheOrder.indexOf(photoId);
    if (existingIdx !== -1) {
      this.fullCacheOrder.splice(existingIdx, 1);
    }
    this.fullCacheOrder.push(photoId);
  }

  private evictExcessFullTextures(): void {
    let attempts = 0;
    const maxAttempts = this.fullCacheOrder.length;
    while (this.fullCacheOrder.length > MAX_FULL_TEXTURE_CACHE && attempts < maxAttempts) {
      attempts += 1;
      const oldestId = this.fullCacheOrder.shift();
      if (!oldestId) continue;
      if (oldestId === this.selectedId) {
        this.fullCacheOrder.push(oldestId);
        continue;
      }

      const evictedCard = this.cardsById.get(oldestId);
      const tex = this.fullTextureCache.get(oldestId);
      if (evictedCard) {
        const fallbackMap = evictedCard.thumbTexture ?? this.placeholderTexture;
        if (evictedCard.photoMesh.material.map === tex || evictedCard.isFullLoaded) {
          evictedCard.photoMesh.material.map = fallbackMap;
          evictedCard.photoMesh.material.needsUpdate = true;
        }
        evictedCard.isFullLoaded = false;
      }
      if (tex) {
        tex.dispose();
        this.fullTextureCache.delete(oldestId);
      }
    }
  }

  private clearActiveTweens(): void {
    for (const tween of this.activeTweens) {
      tween.kill();
    }
    this.activeTweens.length = 0;
    if (this.staticTransitionTimer !== null) {
      window.clearTimeout(this.staticTransitionTimer);
      this.staticTransitionTimer = null;
    }
  }

  private updateCameraFraming(width: number, height: number, immediate: boolean): void {
    const aspect = width / height;
    const isShortLandscape = height < 520 && aspect > 1.3;
    const selected = this.cardsById.get(this.selectedId);
    const heroW = selected ? selected.width : 2.2;
    const heroH = selected ? selected.height : 2.4;

    const vFovRad = THREE.MathUtils.degToRad(this.camera.fov);
    const tanHalfV = Math.tan(vFovRad / 2);
    const tanHalfH = tanHalfV * aspect;

    // Reserve breathing room for TopBar + ChapterNav above and FocusCaptionBar below
    const usableHeightFraction = isShortLandscape ? 0.38 : aspect < 0.8 ? 0.42 : 0.52;
    const usableWidthFraction = aspect < 0.8 ? 0.82 : 0.64;

    const distForHeight = (heroH * 1.12) / (2 * tanHalfV * usableHeightFraction);
    const distForWidth = (heroW * 1.12) / (2 * tanHalfH * usableWidthFraction);
    const focalZ = this.stage === 'memories' ? 3.85 : 0;

    this.cameraBaseZ = focalZ + Math.max(distForHeight, distForWidth, 5.4);
    this.cameraTargetY = this.stage === 'memories' && !isShortLandscape ? -0.06 : 0.08;
    this.cameraLookY = this.stage === 'memories' ? (isShortLandscape ? -0.02 : -0.05) : 0;

    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();

    gsap.killTweensOf(this.camera.position);
    if (immediate || this.reducedMotion || this.paused) {
      this.cameraBaseY = this.cameraTargetY;
      this.currentParallaxX = 0;
      this.currentParallaxY = 0;
      this.targetParallaxX = 0;
      this.targetParallaxY = 0;
      this.camera.position.set(0, this.cameraBaseY, this.cameraBaseZ);
      this.camera.lookAt(0, this.cameraLookY, 0);
    } else {
      gsap.to(this.camera.position, {
        z: this.cameraBaseZ,
        duration: 0.75,
        ease: 'power2.out',
      });
    }
  }

  private layoutCards(immediate: boolean): void {
    this.clearActiveTweens();

    const total = this.cards.length;
    const selectedIndex = Math.max(
      0,
      this.cards.findIndex((c) => c.photo.id === this.selectedId),
    );
    const aspect = this.camera.aspect;
    const isNarrow = aspect < 0.85;
    const effectiveImmediate = immediate || this.paused;
    const duration = effectiveImmediate
      ? 0
      : this.reducedMotion
        ? 0.18
        : this.stage === 'finale'
          ? 1.25
          : 0.88;
    const ease = 'power3.out';

    this.cards.forEach((card, idx) => {
      const isSelected = idx === selectedIndex;
      const inChapter = this.chapter === 'all' || card.photo.category === this.chapter;

      // Signed cyclic offset relative to selected card (-total/2 .. +total/2)
      let rel = idx - selectedIndex;
      if (rel > total / 2) rel -= total;
      if (rel < -total / 2) rel += total;

      let targetX = 0;
      let targetY = 0;
      let targetZ = 0;
      let targetRotY = 0;
      let targetScale = 1;
      let targetOpacity = 1;
      let targetTint = 1;
      let targetBorderColor = IDLE_BORDER_COLOR;
      let targetBorderOpacity = 0.68;

      if (this.stage === 'intro') {
        const angle = (idx / total) * Math.PI * 2 + 0.3;
        const radiusX = isNarrow ? 6.2 : 9.4;
        const radiusY = isNarrow ? 4.4 : 4.2;
        targetX = Math.cos(angle) * radiusX;
        targetY = Math.sin(angle) * radiusY * 0.68 + Math.sin(idx * 1.9) * 0.65;
        targetZ = -4.2 + Math.sin(angle) * 2.1;
        targetRotY = -Math.cos(angle) * 0.28;
        targetScale = 0.72;
        targetOpacity = 0.28;
        targetTint = 0.38;
        targetBorderOpacity = 0.25;
      } else if (this.stage === 'finale') {
        const angle = (idx / total) * Math.PI * 2 - Math.PI / 2;
        const rx = isNarrow ? 4.8 : 8.2;
        const ry = isNarrow ? 4.9 : 3.9;
        targetX = Math.cos(angle) * rx;
        targetY = Math.sin(angle) * ry;
        targetZ = -3.4 + Math.cos(angle * 2) * 0.65;
        targetRotY = -Math.cos(angle) * 0.22;
        targetScale = isNarrow ? 0.56 : 0.74;
        targetOpacity = 0.52;
        targetTint = 0.66;
        targetBorderColor = CHAPTER_BORDER_COLOR;
        targetBorderOpacity = 0.42;
      } else if (isSelected) {
        targetX = 0;
        targetY = isNarrow ? 0.3 : 0.16;
        targetZ = 3.85;
        targetRotY = 0;
        targetScale = card.photo.lowResolution ? 1.0 : 1.05;
        targetOpacity = 1;
        targetTint = 1;
        targetBorderColor = ACTIVE_BORDER_COLOR;
        targetBorderOpacity = 0.96;
      } else {
        const normalized = rel / (total / 2);
        const spreadAngle = normalized * (Math.PI * 0.62);
        const rx = isNarrow ? 5.6 : 9.4;
        const rz = isNarrow ? 3.8 : 5.4;
        const absRel = Math.abs(rel);

        targetX = Math.sin(spreadAngle) * rx;
        targetZ = 1.4 - (1 - Math.cos(spreadAngle)) * rz - absRel * 0.16;
        targetY =
          Math.sin(idx * 1.45 + 0.3) * (isNarrow ? 1.05 : 0.85) +
          (absRel <= 2 ? 0.22 : -0.1);
        targetRotY = -spreadAngle * 0.52;

        if (inChapter) {
          targetScale = isNarrow ? 0.72 : 0.82;
          targetOpacity = this.chapter === 'all' ? Math.max(0.55, 0.94 - absRel * 0.05) : 0.92;
          targetTint = this.chapter === 'all' ? Math.max(0.5, 0.84 - absRel * 0.04) : 0.86;
          targetBorderColor = this.chapter === 'all' ? IDLE_BORDER_COLOR : CHAPTER_BORDER_COLOR;
          targetBorderOpacity = this.chapter === 'all' ? 0.62 : 0.78;
        } else {
          targetZ -= 2.4;
          targetScale = 0.64;
          targetOpacity = 0.26;
          targetTint = 0.3;
          targetBorderColor = IDLE_BORDER_COLOR;
          targetBorderOpacity = 0.24;
        }
      }

      card.basePos.set(targetX, targetY, targetZ);
      card.baseRotY = targetRotY;

      if (duration === 0) {
        card.group.position.set(targetX, targetY, targetZ);
        card.group.rotation.set(0, targetRotY, 0);
        card.group.scale.setScalar(targetScale);
        card.photoMesh.material.opacity = targetOpacity;
        card.backingMesh.material.opacity = targetOpacity;
        card.borderLine.material.opacity = targetBorderOpacity;
        card.borderLine.material.color.copy(targetBorderColor);
        card.tintProxy.level = targetTint;
        card.photoMesh.material.color.setRGB(targetTint, targetTint, targetTint);
      } else {
        const needsManualRender = this.reducedMotion;
        this.activeTweens.push(
          gsap.to(card.group.position, {
            x: targetX,
            y: targetY,
            z: targetZ,
            duration,
            ease,
            onUpdate: needsManualRender ? () => this.renderSingleFrame() : undefined,
          }),
          gsap.to(card.group.rotation, { y: targetRotY, duration, ease }),
          gsap.to(card.group.scale, {
            x: targetScale,
            y: targetScale,
            z: targetScale,
            duration,
            ease,
          }),
          gsap.to(card.photoMesh.material, {
            opacity: targetOpacity,
            duration: duration * 0.82,
            ease: 'power2.out',
          }),
          gsap.to(card.backingMesh.material, {
            opacity: targetOpacity,
            duration: duration * 0.82,
            ease: 'power2.out',
          }),
          gsap.to(card.borderLine.material, {
            opacity: targetBorderOpacity,
            duration: duration * 0.72,
            ease: 'power2.out',
          }),
          gsap.to(card.borderLine.material.color, {
            r: targetBorderColor.r,
            g: targetBorderColor.g,
            b: targetBorderColor.b,
            duration: duration * 0.72,
            ease: 'power2.out',
          }),
          gsap.to(card.tintProxy, {
            level: targetTint,
            duration: duration * 0.78,
            ease: 'power2.out',
            onUpdate: () => {
              const v = card.tintProxy.level;
              card.photoMesh.material.color.setRGB(v, v, v);
            },
          }),
        );
      }
    });

    if (duration > 0 && this.reducedMotion) {
      this.staticTransitionTimer = window.setTimeout(() => {
        this.renderSingleFrame();
        this.staticTransitionTimer = null;
      }, Math.ceil(duration * 1000) + 40);
    }
  }

  private resetFloatOffsets(): void {
    for (const card of this.cards) {
      card.floatGroup.position.set(0, 0, 0);
      card.floatGroup.rotation.set(0, 0, 0);
    }
    this.particles.rotation.y = 0;
    this.particles.position.y = 0;
    this.currentParallaxX = 0;
    this.currentParallaxY = 0;
    this.targetParallaxX = 0;
    this.targetParallaxY = 0;
    this.cameraBaseY = this.cameraTargetY;
    this.camera.position.set(0, this.cameraBaseY, this.cameraBaseZ);
    this.camera.lookAt(0, this.cameraLookY, 0);
  }

  public updateState(params: {
    stage: AppStage;
    chapter: ChapterFilter;
    selectedId: string;
    reducedMotion: boolean;
    paused: boolean;
  }): void {
    const stageChanged = params.stage !== this.stage;
    const chapterChanged = params.chapter !== this.chapter;
    const selectedChanged = params.selectedId !== this.selectedId;
    const motionChanged = params.reducedMotion !== this.reducedMotion;
    const pausedChanged = params.paused !== this.paused;

    this.stage = params.stage;
    this.chapter = params.chapter;
    this.selectedId = params.selectedId;
    this.reducedMotion = params.reducedMotion;
    this.paused = params.paused;

    if (motionChanged && this.reducedMotion) {
      this.resetFloatOffsets();
    }

    if (stageChanged || selectedChanged || chapterChanged) {
      this.updateCameraFraming(
        Math.max(this.container.clientWidth, 320),
        Math.max(this.container.clientHeight, 260),
        this.paused,
      );
      this.layoutCards(this.paused);
    }

    if (selectedChanged || stageChanged) {
      this.upgradeFullTexture(this.selectedId);
    }

    if (motionChanged || pausedChanged) {
      this.syncLoopState();
    }

    this.renderSingleFrame();
  }

  private handleResize(width: number, height: number): void {
    if (this.disposed) return;
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.5 : 2));
    this.renderer.setSize(width, height, false);
    this.updateCameraFraming(width, height, true);
    this.layoutCards(true);
    this.renderSingleFrame();
  }

  private pickCard(clientX: number, clientY: number): PhotoCardEntry | null {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return null;
    this.pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);

    const eligibleMeshes = this.cards
      .filter((c) => this.chapter === 'all' || c.photo.category === this.chapter)
      .map((c) => c.photoMesh);
    const hits = this.raycaster.intersectObjects(eligibleMeshes, false);
    if (hits.length === 0) return null;
    const hitId = hits[0].object.userData.photoId as string | undefined;
    if (!hitId) return null;
    return this.cardsById.get(hitId) ?? null;
  }

  private onPointerMove(e: PointerEvent): void {
    if (this.stage !== 'memories') return;
    if (this.finePointer && !this.reducedMotion) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      this.targetParallaxX = nx * 0.42;
      this.targetParallaxY = -ny * 0.24;

      const hit = this.pickCard(e.clientX, e.clientY);
      this.renderer.domElement.style.cursor = hit ? 'pointer' : 'default';
    }
    if (this.pointerDownPos) {
      const dx = Math.abs(e.clientX - this.pointerDownPos.x);
      if (dx > 12) this.isDragging = true;
    }
  }

  private onPointerDown(e: PointerEvent): void {
    if (this.stage !== 'memories' || e.button !== 0) return;
    this.pointerDownPos = { x: e.clientX, y: e.clientY };
    this.isDragging = false;
  }

  private onPointerUp(e: PointerEvent): void {
    if (this.stage !== 'memories' || !this.pointerDownPos) return;
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    const wasDrag = this.isDragging && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4;
    this.pointerDownPos = null;
    this.isDragging = false;

    if (wasDrag) {
      this.onStepPhoto(dx < 0 ? 1 : -1);
      return;
    }

    const hit = this.pickCard(e.clientX, e.clientY);
    if (!hit) return;
    if (hit.photo.id === this.selectedId) {
      this.onOpenPhoto(hit.photo.id);
    } else {
      this.onSelectPhoto(hit.photo.id);
    }
  }

  private onPointerCancel(): void {
    this.pointerDownPos = null;
    this.isDragging = false;
  }

  private onPointerLeave(): void {
    this.targetParallaxX = 0;
    this.targetParallaxY = 0;
    this.pointerDownPos = null;
    this.isDragging = false;
    this.renderer.domElement.style.cursor = 'default';
  }

  private onVisibilityChange(): void {
    this.syncLoopState();
  }

  private onWebGLContextLost(e: Event): void {
    e.preventDefault();
    this.renderer.setAnimationLoop(null);
    this.onContextLoss();
  }

  private syncLoopState(): void {
    if (this.disposed) return;
    const shouldAnimate = !this.paused && !this.reducedMotion && !document.hidden;
    if (shouldAnimate) {
      this.lastTickMs = performance.now();
      this.renderer.setAnimationLoop(() => this.tick());
    } else {
      this.renderer.setAnimationLoop(null);
    }
  }

  private tick(): void {
    if (this.disposed || this.paused || this.reducedMotion) return;
    const now = performance.now();
    const dt = Math.min((now - this.lastTickMs) / 1000, 0.05);
    this.lastTickMs = now;
    this.elapsedSeconds += dt;

    const t = this.elapsedSeconds;
    const frameFactor = 1 - Math.exp(-3.2 * dt);

    // Owned exclusively by tick(): floatGroup never collides with GSAP tweens on card.group
    for (const card of this.cards) {
      if (this.stage === 'memories' && card.photo.id === this.selectedId) {
        const targetRotY = Math.sin(t * 0.34) * 0.026;
        const targetY = Math.sin(t * 0.46) * 0.038;
        card.floatGroup.rotation.y = THREE.MathUtils.lerp(card.floatGroup.rotation.y, targetRotY, frameFactor);
        card.floatGroup.position.y = THREE.MathUtils.lerp(card.floatGroup.position.y, targetY, frameFactor);
      } else if (this.stage === 'memories') {
        const targetY = Math.sin(t * 0.38 + card.phaseOffset) * 0.055;
        card.floatGroup.rotation.y = THREE.MathUtils.lerp(card.floatGroup.rotation.y, 0, frameFactor);
        card.floatGroup.position.y = THREE.MathUtils.lerp(card.floatGroup.position.y, targetY, frameFactor);
      } else {
        card.floatGroup.rotation.y = THREE.MathUtils.lerp(card.floatGroup.rotation.y, 0, frameFactor);
        card.floatGroup.position.y = THREE.MathUtils.lerp(card.floatGroup.position.y, 0, frameFactor);
      }
    }

    // Extremely slow ambient drift for particles
    this.particles.rotation.y = t * 0.012;
    this.particles.position.y = Math.sin(t * 0.14) * 0.18;

    // Smooth pointer parallax limited strictly to fine pointers
    this.cameraBaseY = THREE.MathUtils.lerp(this.cameraBaseY, this.cameraTargetY, frameFactor);
    this.currentParallaxX = THREE.MathUtils.lerp(this.currentParallaxX, this.targetParallaxX, frameFactor);
    this.currentParallaxY = THREE.MathUtils.lerp(this.currentParallaxY, this.targetParallaxY, frameFactor);
    this.camera.position.x = this.currentParallaxX;
    this.camera.position.y = this.cameraBaseY + this.currentParallaxY;
    this.camera.lookAt(0, this.cameraLookY, 0);

    this.renderSingleFrame();
  }

  private renderSingleFrame(): void {
    if (this.disposed) return;
    this.renderer.render(this.scene, this.camera);
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    this.clearActiveTweens();
    gsap.killTweensOf(this.camera.position);
    this.renderer.setAnimationLoop(null);
    this.resizeObserver.disconnect();

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.handlePointerMoveBound);
    dom.removeEventListener('pointerdown', this.handlePointerDownBound);
    dom.removeEventListener('pointerup', this.handlePointerUpBound);
    dom.removeEventListener('pointercancel', this.handlePointerCancelBound);
    dom.removeEventListener('pointerleave', this.handlePointerLeaveBound);
    dom.removeEventListener('webglcontextlost', this.handleContextLostBound);
    document.removeEventListener('visibilitychange', this.handleVisibilityChangeBound);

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
    this.particleGeometry.dispose();
    this.particleMaterial.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();

    if (dom.parentElement === this.container) {
      this.container.removeChild(dom);
    }
  }
}

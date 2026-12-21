import * as THREE from 'three';

export interface Sculpture35Resources {
  group: THREE.Group;
  update: (
    formProgress: number,
    opacity: number,
    glowStrength: number,
    timeSec: number,
    reducedMotion: boolean,
  ) => void;
  dispose: () => void;
}

interface SampledNumeral {
  count: number;
  target: Float32Array;
  scatter: Float32Array;
  colors: Float32Array;
}

const cachedSamples = new Map<number, SampledNumeral>();

function getSampledNumeralPoints(targetCount: number): SampledNumeral {
  const existing = cachedSamples.get(targetCount);
  if (existing) return existing;

  const w = 520;
  const h = 320;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');

  const candidates: Array<{ x: number; y: number; edge: boolean }> = [];
  if (ctx) {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '600 250px "Cormorant Garamond", "Iowan Old Style", Georgia, serif';
    ctx.fillText('35', w / 2, h / 2 + 10);

    const img = ctx.getImageData(0, 0, w, h).data;
    const step = 3;
    for (let y = step; y < h - step; y += step) {
      for (let x = step; x < w - step; x += step) {
        const idx = (y * w + x) * 4;
        if (img[idx] > 140) {
          const left = img[(y * w + (x - step)) * 4];
          const right = img[(y * w + (x + step)) * 4];
          const up = img[((y - step) * w + x) * 4];
          const down = img[((y + step) * w + x) * 4];
          const isEdge = left < 100 || right < 100 || up < 100 || down < 100;
          candidates.push({ x, y, edge: isEdge });
        }
      }
    }
  }

  let seed = 3502026;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const edges = candidates.filter((c) => c.edge);
  const fills = candidates.filter((c) => !c.edge);
  const shuffle = <T,>(arr: T[]) => {
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
  };
  shuffle(edges);
  shuffle(fills);

  const ordered = [...edges, ...fills];
  const count = Math.min(targetCount, Math.max(ordered.length, 1));
  const target = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const colors = new Float32Array(count * 3);

  const ivory = new THREE.Color(0xf6f0e6);
  const champagne = new THREE.Color(0xe4d1ac);
  const gold = new THREE.Color(0xc9a96e);
  const tmp = new THREE.Color();

  const scaleX = 5.4 / w;
  const scaleY = 3.3 / h;

  for (let i = 0; i < count; i += 1) {
    const p = ordered[i % ordered.length];
    target[i * 3] = (p.x - w / 2) * scaleX;
    target[i * 3 + 1] = -(p.y - h / 2) * scaleY;
    target[i * 3 + 2] = p.edge ? (rand() - 0.5) * 0.14 : (rand() - 0.5) * 0.34;

    const angle = rand() * Math.PI * 2;
    const radius = 3.4 + rand() * 5.6;
    scatter[i * 3] = Math.cos(angle) * radius * 1.3;
    scatter[i * 3 + 1] = (rand() - 0.5) * 6.8;
    scatter[i * 3 + 2] = (rand() - 0.5) * 5.8;

    const mix = rand();
    tmp.copy(p.edge ? (mix > 0.45 ? champagne : ivory) : mix > 0.5 ? gold : champagne);
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }

  const result: SampledNumeral = { count, target, scatter, colors };
  cachedSamples.set(targetCount, result);
  return result;
}

/**
 * Builds the procedural 3D "35" sculpture used in Scene 1 (opening) and Scene 7 (finale).
 * Reuses a shared sampled point cloud and shared radial dot texture to minimize startup & GPU overhead.
 */
export function createSculpture35(
  isMobile: boolean,
  sharedDotTexture: THREE.Texture,
): Sculpture35Resources {
  const group = new THREE.Group();
  const sampled = getSampledNumeralPoints(isMobile ? 760 : 1450);
  const { count, target, scatter, colors } = sampled;

  const currentPositions = new Float32Array(scatter.length);
  currentPositions.set(scatter);

  const pointsGeo = new THREE.BufferGeometry();
  const posAttr = new THREE.BufferAttribute(currentPositions, 3);
  pointsGeo.setAttribute('position', posAttr);
  pointsGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const pointsMat = new THREE.PointsMaterial({
    size: isMobile ? 0.19 : 0.165,
    map: sharedDotTexture,
    vertexColors: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    sizeAttenuation: true,
  });
  const pointsMesh = new THREE.Points(pointsGeo, pointsMat);
  group.add(pointsMesh);

  const createOrbitRing = (rx: number, ry: number, segments: number, z: number, colorHex: number) => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= segments; i += 1) {
      const a = (i / segments) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * rx, Math.sin(a) * ry, z));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    return new THREE.Line(geo, mat);
  };

  const outerRing = createOrbitRing(3.45, 2.05, 96, -0.32, 0xc9a96e);
  const innerRing = createOrbitRing(2.95, 1.72, 96, -0.18, 0xe4d1ac);
  outerRing.rotation.z = 0.06;
  innerRing.rotation.z = -0.05;
  group.add(outerRing, innerRing);

  const haloGeo = new THREE.PlaneGeometry(7.2, 4.4);
  const haloMat = new THREE.MeshBasicMaterial({
    map: sharedDotTexture,
    color: 0xc9a96e,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const haloMesh = new THREE.Mesh(haloGeo, haloMat);
  haloMesh.position.z = -0.45;
  group.add(haloMesh);

  return {
    group,
    update(formProgress, opacity, glowStrength, timeSec, reducedMotion) {
      if (!group.visible) return;
      const p = Math.max(0, Math.min(1, formProgress));
      const eased = 1 - Math.pow(1 - p, 3);
      const arr = posAttr.array as Float32Array;
      const sway = reducedMotion ? 0 : 0.032;

      for (let i = 0; i < count; i += 1) {
        const i3 = i * 3;
        const drift = reducedMotion
          ? 0
          : Math.sin(timeSec * 0.9 + i * 0.17) * sway * (1 - eased * 0.55);
        arr[i3] = scatter[i3] + (target[i3] - scatter[i3]) * eased;
        arr[i3 + 1] = scatter[i3 + 1] + (target[i3 + 1] - scatter[i3 + 1]) * eased + drift;
        arr[i3 + 2] = scatter[i3 + 2] + (target[i3 + 2] - scatter[i3 + 2]) * eased;
      }
      posAttr.needsUpdate = true;

      pointsMat.opacity = opacity * (0.55 + eased * 0.45);
      outerRing.material.opacity = opacity * eased * 0.36;
      innerRing.material.opacity = opacity * eased * 0.24;
      haloMat.opacity = opacity * eased * glowStrength * 0.28;

      if (!reducedMotion) {
        outerRing.rotation.z = 0.06 + Math.sin(timeSec * 0.18) * 0.04;
        innerRing.rotation.z = -0.05 - Math.sin(timeSec * 0.15) * 0.04;
        group.rotation.y = Math.sin(timeSec * 0.28) * 0.055;
      } else {
        group.rotation.y = 0;
      }
    },
    dispose() {
      pointsGeo.dispose();
      pointsMat.dispose();
      outerRing.geometry.dispose();
      outerRing.material.dispose();
      innerRing.geometry.dispose();
      innerRing.material.dispose();
      haloGeo.dispose();
      haloMat.dispose();
    },
  };
}

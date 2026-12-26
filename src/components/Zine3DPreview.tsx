'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw } from 'lucide-react';
import { renderIssuePageToCanvas } from '@/lib/exporter';
import { playShuffleRustle } from '@/lib/foley';
import type { ZineIssue } from '@/types/zine';

interface Zine3DPreviewProps {
  issue: ZineIssue;
  /** Spread index: 0 = Closed Front, 1 = 01-02, 2 = 03-04, 3 = 05-06, 4 = Closed Back */
  spreadIndex: number;
  onSpreadChange: (nextIndex: number) => void;
}

const PAGE_W = 1.6;
const PAGE_H = 2.0; // 4:5 aspect
const LEAF_COUNT = 4; // 8 pages: [0/1], [2/3], [4/5], [6/7]
const SEG_X = 22;
const SEG_Y = 2;

function createPaperEdgeColor() {
  return new THREE.Color('#E8E1D3');
}

function makeCurvedLeafGeometry(w: number, h: number): {
  geo: THREE.PlaneGeometry;
  baseX: Float32Array;
  baseZ: Float32Array;
} {
  const geo = new THREE.PlaneGeometry(w, h, SEG_X, SEG_Y);
  // Shift origin so the spine edge sits at x = 0, extending rightward to x = w
  geo.translate(w / 2, 0, 0);
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const baseX = new Float32Array(pos.count);
  const baseZ = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i += 1) {
    baseX[i] = pos.getX(i);
    baseZ[i] = pos.getZ(i);
  }
  return { geo, baseX, baseZ };
}

/** Update a leaf's vertices with realistic sinusoidal curl while flipping. */
function applyLeafCurl(
  geo: THREE.PlaneGeometry,
  baseX: Float32Array,
  baseZ: Float32Array,
  progress: number
) {
  const pos = geo.attributes.position as THREE.BufferAttribute;
  const bend = Math.sin(progress * Math.PI); // 0 when flat, 1 mid-flip
  const amp = 0.22 * bend;
  for (let i = 0; i < pos.count; i += 1) {
    const u = baseX[i] / PAGE_W; // 0 at spine, 1 at outer edge
    const curl = Math.sin(u * Math.PI) * amp;
    pos.setZ(i, baseZ[i] + curl);
  }
  pos.needsUpdate = true;
  geo.computeVertexNormals();
}

export default function Zine3DPreview({
  issue,
  spreadIndex,
  onSpreadChange,
}: Zine3DPreviewProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const spreadRef = useRef(spreadIndex);
  spreadRef.current = spreadIndex;

  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [loadedPages, setLoadedPages] = useState(0);
  const orbitTargetRef = useRef({ rotX: -0.18, rotY: -0.14, camZ: 5.4 });

  const computeIdealCamZ = (w: number, h: number) => {
    const aspect = Math.max(0.55, w / Math.max(1, h));
    // Guarantee an open 2-page spread (width 3.2, height 2.0) fits with generous breathing room
    const vFovRad = (34 * Math.PI) / 180;
    const distForHeight = (PAGE_H * 1.48) / (2 * Math.tan(vFovRad / 2));
    const distForWidth = (PAGE_W * 2 * 1.24) / (2 * Math.tan(vFovRad / 2) * aspect);
    return Math.max(4.6, Math.min(9.5, Math.max(distForHeight, distForWidth)));
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch {
      setStatus('error');
      return;
    }

    const width = container.clientWidth || 800;
    const height = container.clientHeight || 520;
    orbitTargetRef.current.camZ = computeIdealCamZ(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, 0.45, orbitTargetRef.current.camZ);

    // Warm darkroom studio lighting
    const ambient = new THREE.AmbientLight('#f6f1e7', 0.85);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#fff6e5', 1.15);
    keyLight.position.set(3.2, 4.4, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.radius = 4;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#ff7b47', 0.28);
    rimLight.position.set(-4.2, 1.5, -2.5);
    scene.add(rimLight);

    // Grounded shadow-catching dark desk plane
    const deskGeo = new THREE.PlaneGeometry(24, 24);
    const deskMat = new THREE.ShadowMaterial({ opacity: 0.45 });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.position.set(0, -1.35, 0);
    desk.rotation.x = -Math.PI / 2;
    desk.receiveShadow = true;
    scene.add(desk);

    // Booklet root group (for interactive orbit & spine centering)
    const bookGroup = new THREE.Group();
    scene.add(bookGroup);

    // Subtle spine crease bar
    const spineGeo = new THREE.CylinderGeometry(0.025, 0.025, PAGE_H, 12);
    const spineMat = new THREE.MeshStandardMaterial({ color: createPaperEdgeColor(), roughness: 0.9 });
    const spine = new THREE.Mesh(spineGeo, spineMat);
    bookGroup.add(spine);

    const textures: THREE.CanvasTexture[] = [];
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];

    interface LeafState {
      pivot: THREE.Group;
      frontGeo: THREE.PlaneGeometry;
      frontBaseX: Float32Array;
      frontBaseZ: Float32Array;
      backGeo: THREE.PlaneGeometry;
      backBaseX: Float32Array;
      backBaseZ: Float32Array;
      progress: number; // 0 = right side, 1 = flipped to left side
    }

    const leaves: LeafState[] = [];

    // Placeholder paper materials while real pages paint
    const blankMat = () =>
      new THREE.MeshStandardMaterial({
        color: '#F4F0E8',
        roughness: 0.88,
        metalness: 0.02,
      });

    for (let i = 0; i < LEAF_COUNT; i += 1) {
      const pivot = new THREE.Group();
      const { geo: frontGeo, baseX: frontBaseX, baseZ: frontBaseZ } = makeCurvedLeafGeometry(PAGE_W, PAGE_H);
      const { geo: backGeo, baseX: backBaseX, baseZ: backBaseZ } = makeCurvedLeafGeometry(PAGE_W, PAGE_H);
      geometries.push(frontGeo, backGeo);

      const fMat = blankMat();
      const bMat = blankMat();
      materials.push(fMat, bMat);

      const frontMesh = new THREE.Mesh(frontGeo, fMat);
      frontMesh.position.z = 0.004;
      frontMesh.castShadow = true;
      frontMesh.receiveShadow = true;

      // Back face faces -Z and flips horizontally so text reads correctly!
      const backMesh = new THREE.Mesh(backGeo, bMat);
      backMesh.rotation.y = Math.PI;
      backMesh.position.x = PAGE_W;
      backMesh.position.z = -0.004;
      backMesh.castShadow = true;
      backMesh.receiveShadow = true;

      pivot.add(frontMesh);
      pivot.add(backMesh);
      bookGroup.add(pivot);

      const startFlipped = i < spreadRef.current ? 1 : 0;
      leaves.push({
        pivot,
        frontGeo,
        frontBaseX,
        frontBaseZ,
        backGeo,
        backBaseX,
        backBaseZ,
        progress: startFlipped,
      });
    }

    // Asynchronously render the real 8 pages with overlays, drawings, framing & effects!
    let cancelled = false;
    (async () => {
      try {
        for (let p = 0; p < 8; p += 1) {
          if (cancelled) return;
          const canvas = await renderIssuePageToCanvas(issue, p, 560, 700);
          if (cancelled) return;
          const tex = new THREE.CanvasTexture(canvas);
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.anisotropy = Math.min(4, renderer.capabilities.getMaxAnisotropy());
          tex.needsUpdate = true;
          textures.push(tex);

          const leafIdx = Math.floor(p / 2);
          const isBack = p % 2 === 1;
          const mat = materials[leafIdx * 2 + (isBack ? 1 : 0)] as THREE.MeshStandardMaterial;
          mat.map = tex;
          mat.color.set('#ffffff');
          mat.needsUpdate = true;

          setLoadedPages(p + 1);
        }
        if (!cancelled) setStatus('ready');
      } catch (err) {
        console.error('3D preview texture error:', err);
        if (!cancelled) setStatus('error');
      }
    })();

    // Pointer drag orbit + click-to-flip support
    const drag = { active: false, moved: false, startX: 0, startY: 0, baseRotX: 0, baseRotY: 0 };
    const dom = renderer.domElement;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      drag.active = true;
      drag.moved = false;
      drag.startX = e.clientX;
      drag.startY = e.clientY;
      drag.baseRotX = orbitTargetRef.current.rotX;
      drag.baseRotY = orbitTargetRef.current.rotY;
      dom.setPointerCapture(e.pointerId);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!drag.active) return;
      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      if (Math.hypot(dx, dy) > 4) drag.moved = true;
      orbitTargetRef.current.rotY = Math.max(-1.05, Math.min(1.05, drag.baseRotY + dx * 0.0055));
      orbitTargetRef.current.rotX = Math.max(-0.75, Math.min(0.42, drag.baseRotX - dy * 0.0045));
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!drag.active) return;
      drag.active = false;
      if (dom.hasPointerCapture(e.pointerId)) dom.releasePointerCapture(e.pointerId);
      // Quick click on left/right side flips the zine!
      if (!drag.moved) {
        const rect = dom.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width;
        if (relX > 0.56 && spreadRef.current < LEAF_COUNT) {
          onSpreadChange(spreadRef.current + 1);
          playShuffleRustle();
        } else if (relX < 0.44 && spreadRef.current > 0) {
          onSpreadChange(spreadRef.current - 1);
          playShuffleRustle();
        }
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      orbitTargetRef.current.camZ = Math.max(3.2, Math.min(7.2, orbitTargetRef.current.camZ + e.deltaY * 0.002));
    };

    dom.addEventListener('pointerdown', onPointerDown);
    dom.addEventListener('pointermove', onPointerMove);
    dom.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: false });

    const onResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 800;
      const nh = container.clientHeight || 520;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      orbitTargetRef.current.camZ = computeIdealCamZ(nw, nh);
    };
    window.addEventListener('resize', onResize);

    // Smooth animation loop
    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = window.requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const curSpread = spreadRef.current;

      // Smoothly center closed front/back covers vs open spread
      const targetBookX = curSpread === 0 ? -PAGE_W * 0.5 : curSpread === LEAF_COUNT ? PAGE_W * 0.5 : 0;
      bookGroup.position.x += (targetBookX - bookGroup.position.x) * Math.min(1, dt * 8);
      bookGroup.rotation.x += (orbitTargetRef.current.rotX - bookGroup.rotation.x) * Math.min(1, dt * 9);
      bookGroup.rotation.y += (orbitTargetRef.current.rotY - bookGroup.rotation.y) * Math.min(1, dt * 9);
      camera.position.z += (orbitTargetRef.current.camZ - camera.position.z) * Math.min(1, dt * 8);

      // Update each leaf flip angle, dynamic Z-stacking & paper curl
      for (let i = 0; i < LEAF_COUNT; i += 1) {
        const leaf = leaves[i];
        const target = i < curSpread ? 1 : 0;
        leaf.progress += (target - leaf.progress) * Math.min(1, dt * 7.5);
        if (Math.abs(target - leaf.progress) < 0.001) leaf.progress = target;

        leaf.pivot.rotation.y = -leaf.progress * Math.PI;

        // Avoid Z-fighting: right stack ordered top=0, left stack ordered top=LEAF_COUNT-1
        const rightZ = (LEAF_COUNT - i) * 0.012;
        const leftZ = (i + 1) * 0.012;
        leaf.pivot.position.z =
          leaf.progress < 0.5
            ? rightZ + Math.sin(leaf.progress * Math.PI) * 0.04
            : leftZ + Math.sin(leaf.progress * Math.PI) * 0.04;

        applyLeafCurl(leaf.frontGeo, leaf.frontBaseX, leaf.frontBaseZ, leaf.progress);
        applyLeafCurl(leaf.backGeo, leaf.backBaseX, leaf.backBaseZ, leaf.progress);
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      dom.removeEventListener('pointerdown', onPointerDown);
      dom.removeEventListener('pointermove', onPointerMove);
      dom.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      textures.forEach((t) => t.dispose());
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      deskGeo.dispose();
      deskMat.dispose();
      spineGeo.dispose();
      spineMat.dispose();
      renderer.dispose();
    };
  }, [issue]); // Rebuilds textures cleanly whenever issue changes

  if (status === 'error') {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-center text-[#E8E1D3]">
        <p className="font-serif text-xl">3D view isn&apos;t available in this browser.</p>
        <p className="font-mono text-[11px] text-[#9E978B]">
          Switch back to 2D Spreads to flip through your issue.
        </p>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center">
      <div
        ref={mountRef}
        className="h-full w-full cursor-grab active:cursor-grabbing"
        aria-label="Interactive 3D zine preview. Drag to tilt, click left or right side to flip pages."
      />

      {status === 'loading' && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#0b0a09]/95"
        >
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#E8E1D3]">
            Binding 3D booklet… {loadedPages} / 8 pages
          </span>
          <div className="h-[2px] w-48 overflow-hidden bg-white/15">
            <div
              className="h-full bg-[#FF4D00] transition-all duration-150"
              style={{ width: `${(loadedPages / 8) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Top Controls Bar inside 3D stage (never overlaps the 3D book!) */}
      <p className="pointer-events-none absolute left-4 top-2 z-10 hidden rounded-full border border-white/10 bg-black/45 px-2.5 py-1 font-mono text-[10px] text-[#B8B1A6] backdrop-blur-sm sm:block">
        Drag to orbit · Scroll to zoom · Click edge to flip
      </p>

      <button
        type="button"
        onClick={() => {
          const el = mountRef.current;
          orbitTargetRef.current = {
            rotX: -0.18,
            rotY: -0.14,
            camZ: computeIdealCamZ(el?.clientWidth || 800, el?.clientHeight || 520),
          };
        }}
        className="absolute right-4 top-2 z-10 flex items-center gap-1 rounded-full border border-white/15 bg-black/55 px-2.5 py-1 font-mono text-[10px] text-[#E8E1D3] backdrop-blur-md transition hover:border-[#FF4D00] hover:text-white"
      >
        <RotateCcw className="h-3 w-3" />
        Reset angle
      </button>
    </div>
  );
}

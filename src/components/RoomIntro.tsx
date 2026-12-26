'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { playXpClick, playXpOpen } from '@/lib/foley';

interface RoomIntroProps {
  nextIssueNumber: number;
  onEnterDesktop: () => void;
  onJumpToDrop: () => void;
}

interface RoomMeta {
  camA: { pos: number[]; fwd: number[]; up: number[]; fov: number };
  camB: { pos: number[]; fwd: number[]; up: number[]; fov: number };
  screen: { center: number[]; w: number; h: number };
  sunDir: number[];
  window: { x0: number; x1: number; z0: number; z1: number; y: number };
  bulbs: number[][];
  hot: Record<string, number[][]>;
  notes?: { text: string; corners: number[][] }[];
}

const MAX_FOV = 67;
const PN = 0.1;
const PF = 14;
const D2R = Math.PI / 180;
const B = (a: number[]) => new THREE.Vector3(a[0], a[2], -a[1]); // Blender (x, y, z-up) -> Three (x, y-up, z)

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/**
 * Real Three.js 3D Cycles-projected room adapted directly from kayzee-xp/site/room/room.js.
 * Features:
 *  - True 3D PerspectiveCamera moving from chair (camA) to CRT close-up (camB) driven by scroll
 *  - Depth-tested dual-view projection shader (projA + projB + lamp-off projA_off)
 *  - Live CRT tube shader displaying FANG XP desktop glass (power-on flash + scanlines)
 *  - Volumetric sunset sunbeam, 520 drifting golden dust motes, 33 twinkling fairy-light halos
 *  - Subtle breathing + mouse parallax drift, clickable room objects & easter-egg tooltips
 *  - Zero image stretching; full beige CRT bezel stays clearly framed around the glass
 */
export default function RoomIntro({
  nextIssueNumber,
  onEnterDesktop,
  onJumpToDrop,
}: RoomIntroProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);
  const enteredRef = useRef(false);
  const lampTargetRef = useRef(1);
  const partyUntilRef = useRef(0);
  const loadOffRef = useRef<(() => void) | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loadPct, setLoadPct] = useState(6);
  const [hoverTip, setHoverTip] = useState<{ text: string; x: number; y: number } | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const issueBadge = `#${String(nextIssueNumber).padStart(2, '0')}`;

  const showToast = (msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToast(null), 2600);
  };

  // Keep latest callbacks in refs so the Three.js loop stays mounted smoothly
  const onEnterRef = useRef(onEnterDesktop);
  const onJumpRef = useRef(onJumpToDrop);
  onEnterRef.current = onEnterDesktop;
  onJumpRef.current = onJumpToDrop;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    const handleScroll = () => {
      const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
      const p = Math.max(0, Math.min(1, el.scrollTop / maxScroll));
      progressRef.current = p;
      setProgress(p);

      if (p >= 0.96 && !enteredRef.current) {
        enteredRef.current = true;
        playXpOpen();
        onEnterRef.current();
      }
    };

    el.addEventListener('scroll', handleScroll, { passive: true });
    return () => el.removeEventListener('scroll', handleScroll);
  }, []);

  const smoothEnter = () => {
    const el = scrollRef.current;
    if (!el) {
      onEnterDesktop();
      return;
    }
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  };

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) return;

    let disposed = false;
    let rafId = 0;

    const pickDpr = () => Math.min(window.devicePixelRatio || 1, 2, Math.max(0.75, 1560 / window.innerHeight));
    let DPR = pickDpr();

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(DPR);
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;
    renderer.domElement.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;';
    host.innerHTML = '';
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x140c07);
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.02, 60);

    const texLoader = new THREE.TextureLoader();
    const loadTex = (url: string) =>
      texLoader.loadAsync(url).then((t) => {
        t.colorSpace = THREE.SRGBColorSpace;
        t.anisotropy = 4;
        t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
        t.minFilter = THREE.LinearFilter;
        t.magFilter = THREE.LinearFilter;
        t.generateMipmaps = false;
        return t;
      });

    // Preload Draco WASM worker immediately so it runs in parallel with room.glb + projA.jpg
    const draco = new DRACOLoader().setDecoderPath('/assets/draco/');
    draco.setDecoderConfig({ type: 'wasm' });
    draco.preload();
    const gltfLoader = new GLTFLoader().setDRACOLoader(draco);

    // Compact crisp CRT texture (512x384 = 4x faster GPU upload than 1024x768)
    const scr = document.createElement('canvas');
    scr.width = 512;
    scr.height = 384;
    const g = scr.getContext('2d');
    const scrTex = new THREE.CanvasTexture(scr);
    scrTex.colorSpace = THREE.SRGBColorSpace;
    scrTex.minFilter = THREE.LinearFilter;
    scrTex.generateMipmaps = false;

    // Defer animated XP wallpaper video download until AFTER the 3D room finishes loading
    // so it never competes for bandwidth with room.glb / projA.jpg / draco WASM.
    const crtVideo = document.createElement('video');
    crtVideo.preload = 'none';
    crtVideo.muted = true;
    crtVideo.loop = true;
    crtVideo.playsInline = true;
    crtVideo.setAttribute('playsinline', '');
    crtVideo.setAttribute('muted', '');
    let crtVideoStarted = false;
    let lastStaticBootDrawn = false;

    const startCrtVideo = () => {
      if (crtVideoStarted || disposed) return;
      crtVideoStarted = true;
      crtVideo.src = '/assets/windows%20xp%20animated%20wallpaper.mp4';
      void crtVideo.play().catch(() => {});
    };

    const drawCrtFrame = (bootTime: number) => {
      if (!g) return;
      const videoReady = crtVideo.readyState >= 2;
      const showDesktop = bootTime > 0.35;
      // Skip redundant CPU redraw + 1MB GPU upload when static fallback is already up
      if (!videoReady && showDesktop && lastStaticBootDrawn) return;
      if (!videoReady && showDesktop) lastStaticBootDrawn = true;

      g.save();
      g.scale(0.5, 0.5); // Reuse crisp 1024x768 drawing coordinates onto 512x384 buffer
      g.fillStyle = '#1b65d6';
      g.fillRect(0, 0, 1024, 768);

      if (videoReady) {
        // Draw real animated Windows XP wallpaper video inside CRT!
        const vw = crtVideo.videoWidth || 16;
        const vh = crtVideo.videoHeight || 9;
        const vr = vw / vh;
        const cr = 1024 / 768;
        let sx = 0, sy = 0, sw = vw, sh = vh;
        if (vr > cr) {
          sw = vh * cr;
          sx = (vw - sw) / 2;
        } else {
          sh = vw / cr;
          sy = (vh - sh) / 2;
        }
        g.drawImage(crtVideo, sx, sy, sw, sh, 0, 0, 1024, 768);
      } else {
        // Clean instant sky/hills fallback while video buffers lazily
        const sky = g.createLinearGradient(0, 0, 0, 520);
        sky.addColorStop(0, '#1b65d6');
        sky.addColorStop(0.65, '#82befa');
        sky.addColorStop(1, '#cfe6fd');
        g.fillStyle = sky;
        g.fillRect(0, 0, 1024, 520);
        const hill = g.createLinearGradient(0, 480, 0, 768);
        hill.addColorStop(0, '#74c236');
        hill.addColorStop(1, '#297618');
        g.fillStyle = hill;
        g.fillRect(0, 490, 1024, 278);
      }

      if (showDesktop) {
        // Left tiny desktop icons
        const iconColors = ['#52627d', '#f7d56a', '#4aa0ff', '#faf7f1'];
        iconColors.forEach((c, i) => {
          g.fillStyle = c;
          g.fillRect(28, 32 + i * 74, 42, 36);
          g.strokeStyle = 'rgba(0,0,0,0.45)';
          g.lineWidth = 2;
          g.strokeRect(28, 32 + i * 74, 42, 36);
        });

        // Centered Welcome to FANG XP dialog inside the CRT glass
        const wx = 262, wy = 232, ww = 500, wh = 248;
        g.fillStyle = 'rgba(0, 12, 42, 0.38)';
        g.fillRect(wx + 6, wy + 8, ww, wh);
        g.fillStyle = '#0b51d9';
        g.fillRect(wx, wy, ww, wh);
        g.fillStyle = '#ece9d8';
        g.fillRect(wx + 5, wy + 38, ww - 10, wh - 43);

        const tb = g.createLinearGradient(0, wy, 0, wy + 38);
        tb.addColorStop(0, '#4aa0ff');
        tb.addColorStop(0.5, '#0a5be0');
        tb.addColorStop(1, '#0a4cc2');
        g.fillStyle = tb;
        g.fillRect(wx, wy, ww, 38);
        g.fillStyle = '#ffffff';
        g.font = 'bold 20px Tahoma, Verdana, sans-serif';
        g.textAlign = 'left';
        g.textBaseline = 'middle';
        g.fillText('Welcome to FANG XP', wx + 16, wy + 19);

        // Close button
        g.fillStyle = '#dc5428';
        g.fillRect(wx + ww - 30, wy + 8, 22, 22);

        g.fillStyle = '#111111';
        g.font = '34px Georgia, serif';
        g.fillText('Turn your camera roll', wx + 28, wy + 92);
        g.fillText('into an issue.', wx + 28, wy + 132);
        g.fillStyle = '#444444';
        g.font = '18px Tahoma, Verdana, sans-serif';
        g.fillText('Drop 3 to 8 photos. Hit shuffle.', wx + 28, wy + 170);

        // Button
        g.fillStyle = '#f7f6f1';
        g.fillRect(wx + 28, wy + 196, 152, 34);
        g.strokeStyle = '#003c74';
        g.lineWidth = 2;
        g.strokeRect(wx + 28, wy + 196, 152, 34);
        g.fillStyle = '#000000';
        g.font = 'bold 16px Tahoma, Verdana, sans-serif';
        g.fillText(`Start ${issueBadge}`, wx + 56, wy + 213);

        // Taskbar
        const barGrad = g.createLinearGradient(0, 720, 0, 768);
        barGrad.addColorStop(0, '#4b93f6');
        barGrad.addColorStop(0.5, '#255fdc');
        barGrad.addColorStop(1, '#1b49ba');
        g.fillStyle = barGrad;
        g.fillRect(0, 720, 1024, 48);

        // Green italic start button
        const startGrad = g.createLinearGradient(0, 720, 0, 768);
        startGrad.addColorStop(0, '#62c262');
        startGrad.addColorStop(0.6, '#318c31');
        startGrad.addColorStop(1, '#236b23');
        g.fillStyle = startGrad;
        g.fillRect(0, 720, 132, 48);
        g.fillStyle = '#ffffff';
        g.font = 'italic bold 28px "Trebuchet MS", Tahoma, sans-serif';
        g.fillText('start', 34, 745);

        // System tray
        g.fillStyle = '#1293e9';
        g.fillRect(880, 720, 144, 48);
      }
      g.restore();
      scrTex.needsUpdate = true;
    };

    const init = async () => {
      try {
        const prog = { meta: 0, glb: 0, a: 0 };
        const updateP = () => {
          if (!disposed) {
            setLoadPct(Math.round(8 + 90 * (prog.meta * 0.1 + prog.glb * 0.45 + prog.a * 0.45)));
          }
        };

        const [meta, gltf, texA] = await Promise.all([
          fetch('/assets/room/room.json').then((r) => r.json() as Promise<RoomMeta>).then((m) => { prog.meta = 1; updateP(); return m; }),
          gltfLoader.loadAsync('/assets/room/room.glb', (e) => { if (e.total) { prog.glb = e.loaded / e.total; updateP(); } }).then((res) => { prog.glb = 1; updateP(); return res; }),
          loadTex('/assets/room/projA.jpg').then((t) => { prog.a = 1; updateP(); return t; }),
        ]);

        if (disposed) return;

        const projector = (c: { pos: number[]; fwd: number[]; up: number[]; fov: number }) => {
          const cam = new THREE.PerspectiveCamera(c.fov, 1, PN, PF);
          cam.position.copy(B(c.pos));
          cam.up.copy(B(c.up));
          cam.lookAt(B(c.pos).add(B(c.fwd)));
          cam.updateMatrixWorld(true);
          cam.updateProjectionMatrix();
          return { cam, vp: new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse) };
        };

        const projA = projector(meta.camA);
        const projB = projector(meta.camB);

        // Exact depth-tested dual-view projection shader from kayzee-xp/site/room/room.js
        const roomMat = new THREE.ShaderMaterial({
          uniforms: {
            tA: { value: texA },
            tAoff: { value: texA },
            tB: { value: texA },
            uVPa: { value: projA.vp },
            uVPb: { value: projB.vp },
            tDa: { value: null },
            tDb: { value: null },
            uCa: { value: projA.cam.position.clone() },
            uCb: { value: projB.cam.position.clone() },
            uMixB: { value: 0 },
            uHasB: { value: 0 },
            uLamp: { value: 1 },
            uHasOff: { value: 0 },
            uB0: { value: 0.004 },
            uBs: { value: 1.1 },
          },
          vertexShader: `
            uniform mat4 uVPa, uVPb; varying vec4 vPa, vPb; varying vec3 vW;
            void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; vPa = uVPa * w; vPb = uVPb * w; gl_Position = projectionMatrix * viewMatrix * w; }`,
          fragmentShader: `
            uniform sampler2D tA, tAoff, tB, tDa, tDb; uniform float uMixB, uHasB, uLamp, uHasOff, uB0, uBs;
            uniform vec3 uCa, uCb; varying vec4 vPa, vPb; varying vec3 vW;
            float lin(float d){ return (2.0 * ${PN.toFixed(2)} * ${PF.toFixed(1)}) / (${(PF + PN).toFixed(2)} - (d * 2.0 - 1.0) * ${(PF - PN).toFixed(2)}); }
            float slack(vec3 n, vec3 c, float dist, float per){ float k = max(abs(dot(n, normalize(c - vW))), 0.05); return clamp(uB0 + dist * per * uBs * sqrt(1.0 - k * k) / k, uB0, 0.02); }
            float seen(sampler2D dm, vec2 uv, float fd, float b){
              vec2 c = clamp(uv, 0.003, 0.997); const float T = 1.0 / 2048.0;
              float far = max(max(texture2D(dm, c).r, texture2D(dm, c + vec2(T, 0.0)).r), max(texture2D(dm, c - vec2(T, 0.0)).r, max(texture2D(dm, c + vec2(0.0, T)).r, texture2D(dm, c - vec2(0.0, T)).r)));
              float near = min(min(texture2D(dm, c + vec2(2.0 * T, 0.0)).r, texture2D(dm, c - vec2(2.0 * T, 0.0)).r), min(texture2D(dm, c + vec2(0.0, 2.0 * T)).r, texture2D(dm, c - vec2(0.0, 2.0 * T)).r));
              return step(fd, lin(far) + b) * step(fd, lin(near) + 0.012 + b * 2.0);
            }
            float inside(vec2 uv, float w){ vec2 e = smoothstep(vec2(0.0), vec2(0.02), uv) * smoothstep(vec2(0.0), vec2(0.02), 1.0 - uv); return e.x * e.y * step(0.0, w); }
            vec3 fill(sampler2D tex, sampler2D tex2, float k2, sampler2D dm, vec2 uv, float fd, vec3 fallback){
              vec3 acc = vec3(0.0); float n = 0.0;
              for (int r = 0; r < 5; r++){
                float rad = 0.0025 * pow(1.8, float(r)), wr = 1.0 / (1.0 + float(r) * float(r));
                for (int k = 0; k < 8; k++){
                  float a = float(k) * 0.7853982 + float(r) * 0.39;
                  vec2 q = uv + vec2(cos(a), sin(a)) * rad;
                  if (q.x < 0.002 || q.y < 0.002 || q.x > 0.998 || q.y > 0.998) continue;
                  float d = lin(texture2D(dm, q).r);
                  if (d > fd - 0.02 && d < fd + 0.5){ acc += mix(texture2D(tex2, q).rgb, texture2D(tex, q).rgb, k2) * wr; n += wr; }
                }
                if (n > 2.5) break;
              }
              return n > 0.0 ? acc / n : fallback * 0.5;
            }
            void main(){
              vec2 ua = vPa.xy / vPa.w * 0.5 + 0.5, ub = vPb.xy / vPb.w * 0.5 + 0.5;
              vec3 n = normalize(cross(dFdx(vW), dFdy(vW)));
              float ina = inside(ua, vPa.w), inb = inside(ub, vPb.w) * uHasB;
              float ia = ina * seen(tDa, ua, vPa.w, slack(n, uCa, vPa.w, ${(2 * Math.tan(meta.camA.fov * Math.PI / 360) / 2048).toFixed(6)}));
              float ib = inb * seen(tDb, ub, vPb.w, slack(n, uCb, vPb.w, ${(2 * Math.tan(meta.camB.fov * Math.PI / 360) / 2048).toFixed(6)}));
              vec2 ca2 = clamp(ua, 0.001, 0.999);
              vec3 ca = texture2D(tA, ca2).rgb;
              if (uHasOff > 0.5 && uLamp < 0.999) ca = mix(texture2D(tAoff, ca2).rgb, ca, uLamp);
              vec3 cb = texture2D(tB, clamp(ub, 0.001, 0.999)).rgb;
              vec3 col;
              if (ia + ib < 0.02) {
                if (inb > 0.5 && (uMixB > 0.5 || ina < 0.02)) col = fill(tB, tB, 1.0, tDb, ub, vPb.w, cb);
                else if (ina > 0.02) col = fill(tA, tAoff, uHasOff > 0.5 ? uLamp : 1.0, tDa, ua, vPa.w, ca);
                else col = ca;
              } else {
                float wb = ib * max(uMixB, 1.0 - ia);
                col = mix(ca, cb, wb);
              }
              col = mix(col, ca, ina * (1.0 - smoothstep(0.04, 0.09, distance(cameraPosition, uCa))));
              col = mix(col, cb, inb * uMixB * (1.0 - smoothstep(0.003, 0.02, distance(cameraPosition, uCb))));
              gl_FragColor = vec4(col, 1.0);
            }`,
          side: THREE.DoubleSide,
        });

        // CRT tube shader straight from kayzee-xp (horizontal power-on flash, scanlines, subtle curvature)
        const crtMat = new THREE.ShaderMaterial({
          uniforms: { uTex: { value: scrTex }, uTime: { value: 0 }, uPower: { value: 0.001 } },
          vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
          fragmentShader: `
            uniform sampler2D uTex; uniform float uTime, uPower; varying vec2 vUv;
            void main(){
              vec2 uv = vec2(vUv.x, 1.0 - vUv.y);
              vec2 c = uv - 0.5; float r2 = dot(c, c);
              vec2 d = 0.5 + c * (1.0 + 0.03 * r2);
              float inside = step(0.0, d.x) * step(d.x, 1.0) * step(0.0, d.y) * step(d.y, 1.0);
              vec3 col = texture2D(uTex, d).rgb;
              col *= 0.89 + 0.11 * sin(d.y * 768.0 * 3.14159);
              col *= 1.0 - 0.45 * r2 * 2.1;
              col += vec3(0.015, 0.025, 0.03);
              float open = smoothstep(0.0, 1.0, uPower);
              float band = 1.0 - smoothstep(open * 0.5, open * 0.5 + 0.004, abs(uv.y - 0.5));
              float flash = (1.0 - smoothstep(0.0, 0.35, uPower)) * smoothstep(0.0, 0.05, uPower);
              col = mix(vec3(0.012, 0.016, 0.016), col * band + vec3(flash) * band, step(0.001, uPower));
              col *= 0.975 + 0.025 * sin(uTime * 60.0);
              gl_FragColor = vec4(col * inside * 1.12, 1.0);
              #include <colorspace_fragment>
            }`,
        });

        let screenMesh: THREE.Mesh | null = null;
        const pickables: THREE.Mesh[] = [];
        gltf.scene.traverse((o) => {
          if (!(o as THREE.Mesh).isMesh) return;
          const mesh = o as THREE.Mesh;
          if (/screen/i.test(mesh.name) || /screen/i.test(mesh.parent?.name || '')) {
            mesh.material = crtMat;
            screenMesh = mesh;
          } else {
            mesh.material = roomMat;
          }
          pickables.push(mesh);
        });
        scene.add(gltf.scene);
        scene.updateMatrixWorld(true);

        // Compute depth map at 512x512 (4x faster than 1024x1024).
        // Only projA depth is needed for initial chair frame; projB depth is computed lazily when projB streams in!
        const depthFrom = (cam: THREE.PerspectiveCamera) => {
          const depthTex = new THREE.DepthTexture(512, 512, THREE.UnsignedIntType);
          depthTex.minFilter = depthTex.magFilter = THREE.NearestFilter;
          const rt = new THREE.WebGLRenderTarget(512, 512, {
            depthTexture: depthTex,
          });
          scene.overrideMaterial = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
          renderer.setRenderTarget(rt);
          renderer.render(scene, cam);
          renderer.setRenderTarget(null);
          scene.overrideMaterial = null;
          return depthTex;
        };
        const depthA = depthFrom(projA.cam);
        roomMat.uniforms.tDa.value = depthA;
        roomMat.uniforms.tDb.value = depthA;

        const screenCenter = B(meta.screen.center);
        const screenH = meta.screen.h;
        const screenW = meta.screen.w;

        // Live volumetric sunset sunbeam shaft
        const SUN = B(meta.sunDir).normalize();
        const W = meta.window;
        const WIN = B([(W.x0 + W.x1) / 2, W.y - 0.04, (W.z0 + W.z1) / 2 + 0.1]);
        const BEAM_LEN = 2.6;
        const beamMat = new THREE.ShaderMaterial({
          uniforms: { uTime: { value: 0 }, uStrength: { value: 0.052 } },
          vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
          fragmentShader: `
            uniform float uTime, uStrength; varying vec3 vP;
            void main(){
              float along = vP.z / ${BEAM_LEN.toFixed(2)};
              float ex = 1.0 - smoothstep(0.10, 0.27, abs(vP.x));
              float ey = 1.0 - smoothstep(0.25, 0.48, abs(vP.y));
              float bars = 0.75 + 0.25 * smoothstep(0.02, 0.06, abs(vP.x)) * smoothstep(0.02, 0.06, abs(vP.y - 0.12));
              float fall = smoothstep(0.0, 0.08, along) * (1.0 - smoothstep(0.35, 1.0, along));
              float shimmer = 0.85 + 0.15 * sin(vP.x * 9.0 + uTime * 0.6) * sin(vP.y * 7.0 - uTime * 0.4);
              float a = ex * ey * bars * fall * shimmer * uStrength;
              gl_FragColor = vec4(vec3(1.0, 0.72, 0.42) * a, a);
            }`,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
        });
        const beamGeo = new THREE.BoxGeometry(0.56, 0.98, BEAM_LEN, 1, 1, 1);
        beamGeo.translate(0, 0, BEAM_LEN / 2);
        const beamMesh = new THREE.Mesh(beamGeo, beamMat);
        beamMesh.renderOrder = 5;
        const beamGroup = new THREE.Group();
        beamGroup.add(beamMesh);
        beamGroup.position.copy(WIN);
        beamGroup.lookAt(WIN.clone().add(SUN));
        scene.add(beamGroup);

        // 520 golden floating dust motes strictly inside the diagonal sunbeam
        const dustMat = new THREE.ShaderMaterial({
          uniforms: { uTime: { value: 0 }, uDpr: { value: DPR } },
          vertexShader: `
            attribute float seed; uniform float uTime, uDpr; varying float vA;
            void main(){
              vec3 p = position;
              p.x += sin(uTime * 0.13 + seed) * 0.04; p.y += sin(uTime * 0.09 + seed * 1.7) * 0.05; p.z += cos(uTime * 0.11 + seed * 0.7) * 0.04;
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              vA = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * (0.5 + fract(seed) * 1.3) + seed * 5.0));
              gl_PointSize = (1.4 + fract(seed * 3.1) * 2.2) * uDpr * (1.3 / max(0.2, -mv.z));
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.0, d) * vA * 0.5; gl_FragColor = vec4(vec3(1.0, 0.80, 0.52) * a, a); }`,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        {
          const s = meta.sunDir;
          const pos: number[] = [];
          const seed: number[] = [];
          let tries = 0;
          while (pos.length < 520 * 3 && tries++ < 60000) {
            const p = [-0.7 + Math.random() * 2.3, -1.3 + Math.random() * 2.05, 0.25 + Math.random() * 1.9];
            const t = (p[1] - W.y) / s[1];
            if (t < 0) continue;
            const hx = p[0] - s[0] * t;
            const hz = p[2] - s[2] * t;
            if (hx < W.x0 + 0.1 || hx > W.x1 - 0.08 || hz < W.z0 + 0.12 || hz > W.z1) continue;
            const v = B(p);
            pos.push(v.x, v.y, v.z);
            seed.push(Math.random() * 100);
          }
          const dg = new THREE.BufferGeometry();
          dg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          dg.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1));
          const dust = new THREE.Points(dg, dustMat);
          dust.renderOrder = 6;
          dust.frustumCulled = false;
          scene.add(dust);
        }

        // 33 twinkling fairy-light bulb halos + party mode
        const glowMat = new THREE.ShaderMaterial({
          uniforms: { uTime: { value: 0 }, uDpr: { value: DPR }, uParty: { value: 0 } },
          vertexShader: `
            attribute float seed; uniform float uTime, uDpr; varying float vA; varying float vS;
            void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.0); vS = seed;
              vA = 0.55 + 0.45 * sin(uTime * (0.7 + fract(seed) * 1.6) + seed * 9.0);
              gl_PointSize = 26.0 * uDpr * (1.6 / max(0.25, -mv.z)); gl_Position = projectionMatrix * mv; }`,
          fragmentShader: `uniform float uParty, uTime; varying float vA; varying float vS; void main(){ float d = length(gl_PointCoord - 0.5) * 2.0; float a = pow(max(0.0, 1.0 - d), 2.2) * vA * 0.55 * (1.0 + uParty * 1.6);
            vec3 c = mix(vec3(1.0, 0.70, 0.36), 0.5 + 0.5 * cos(6.2832 * (vS * 0.37 + uTime * 0.7 + vec3(0.0, 0.33, 0.67))), uParty); gl_FragColor = vec4(c * a, a); }`,
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
        });
        {
          const pos: number[] = [];
          const seed: number[] = [];
          for (const b of meta.bulbs || []) {
            const v = B(b);
            pos.push(v.x, v.y, v.z + 0.012);
            seed.push(Math.random() * 100);
          }
          const gg = new THREE.BufferGeometry();
          gg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          gg.setAttribute('seed', new THREE.Float32BufferAttribute(seed, 1));
          const pts = new THREE.Points(gg, glowMat);
          pts.renderOrder = 7;
          pts.frustumCulled = false;
          scene.add(pts);
        }

        // Exact FANG handwritten sticky notes replacing Kayzee's notes
        const noteOverrides = [`zine ${issueBadge} :)`, 'press it'];
        (meta.notes || []).forEach((n, idx) => {
          const c = n.corners.map(B);
          const nrm = new THREE.Vector3().subVectors(c[1], c[0]).cross(new THREE.Vector3().subVectors(c[3], c[0])).normalize();
          if (nrm.dot(B(meta.camA.pos).sub(c[0])) < 0) nrm.negate();
          const geo = new THREE.BufferGeometry();
          geo.setAttribute(
            'position',
            new THREE.Float32BufferAttribute(
              c.flatMap((v) => {
                const p = v.clone().addScaledVector(nrm, 0.0018);
                return [p.x, p.y, p.z];
              }),
              3
            )
          );
          geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 1, 1, 1, 1, 0, 0, 0], 2));
          geo.setIndex([0, 3, 2, 0, 2, 1]);
          const cv = document.createElement('canvas');
          cv.width = cv.height = 256;
          const x = cv.getContext('2d');
          if (x) {
            x.fillStyle = 'rgba(38, 30, 26, 0.92)';
            x.font = 'bold 46px "Segoe Print", "Bradley Hand", cursive';
            x.textAlign = 'center';
            x.textBaseline = 'middle';
            x.fillText(noteOverrides[idx] ?? 'FANG', 128, 128);
          }
          const tex = new THREE.CanvasTexture(cv);
          tex.colorSpace = THREE.SRGBColorSpace;
          const mesh = new THREE.Mesh(
            geo,
            new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, side: THREE.DoubleSide })
          );
          mesh.renderOrder = 3;
          scene.add(mesh);
        });

        // Camera framing helpers from kayzee-xp
        const camPos0 = B(meta.camA.pos);
        const camUp0 = B(meta.camA.up);
        const fwdA = B(meta.camA.fwd).normalize();
        const lookTarget0 = camPos0.clone().addScaledVector(fwdA, camPos0.distanceTo(screenCenter));
        const UP = new THREE.Vector3(0, 1, 0);

        const roomFov = () => {
          const aspect = window.innerWidth / window.innerHeight;
          return aspect >= 1
            ? THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(MAX_FOV) / 2) / aspect))
            : MAX_FOV;
        };

        // Exact parkPose: keeps the beige CRT bezel visibly framed around the glass (~82% height)!
        const parkPose = () => {
          const pos = B(meta.camB.pos);
          const d = pos.distanceTo(screenCenter);
          const aspect = window.innerWidth / window.innerHeight;
          const th = Math.max(
            (screenH / 0.82) / 2 / d,
            (screenW / 0.90) / 2 / (d * aspect)
          );
          return { pos, look: screenCenter.clone(), fov: (2 * Math.atan(th)) / D2R };
        };

        // Postprocessing: gentle bloom (quarter-res = 4x faster startup), vignette, film grain
        const composer = new EffectComposer(renderer);
        composer.setPixelRatio(DPR);
        composer.setSize(window.innerWidth, window.innerHeight);
        composer.addPass(new RenderPass(scene, camera));
        const bloom = new UnrealBloomPass(
          new THREE.Vector2(Math.max(1, window.innerWidth / 4), Math.max(1, window.innerHeight / 4)),
          0.2,
          0.65,
          0.82
        );
        composer.addPass(bloom);
        composer.addPass(new OutputPass());
        const finish = new ShaderPass({
          uniforms: { tDiffuse: { value: null }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(window.innerWidth, window.innerHeight) } },
          vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
          fragmentShader: `
            uniform sampler2D tDiffuse; uniform float uTime; uniform vec2 uRes; varying vec2 vUv;
            float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
            void main(){
              vec3 c = texture2D(tDiffuse, vUv).rgb;
              vec2 q = vUv - 0.5; c *= 1.0 - 0.65 * dot(q, q);
              c += (h(vUv * uRes + fract(uTime) * 91.0) - 0.5) * 0.022;
              gl_FragColor = vec4(c, 1.0);
            }`,
        });
        composer.addPass(finish);

        // Stream close-up Cycles render (projB) + its depth map lazily AFTER first frame paints!
        const startDeferredAssets = () => {
          void loadTex('/assets/room/projB.jpg').then((t) => {
            if (disposed) return;
            roomMat.uniforms.tDb.value = depthFrom(projB.cam);
            roomMat.uniforms.tB.value = t;
            roomMat.uniforms.uHasB.value = 1;
          });
          startCrtVideo();
        };

        let offLoaded = false;
        loadOffRef.current = () => {
          if (offLoaded) return;
          offLoaded = true;
          void loadTex('/assets/room/projA_off.jpg').then((t) => {
            if (disposed) return;
            roomMat.uniforms.tAoff.value = t;
            roomMat.uniforms.uHasOff.value = 1;
          });
        };

        // Interactive room object bounding boxes (exact kayzee-xp easter eggs!)
        const ACT: Record<string, { tip: string; run: () => void }> = {
          computer: { tip: 'Scroll or click to enter FANG XP', run: smoothEnter },
          camera: { tip: 'Drop your roll (3–8 photos)', run: () => onJumpRef.current() },
          lamp: {
            tip: 'Switch the desk lamp',
            run: () => {
              playXpClick();
              loadOffRef.current?.();
              lampTargetRef.current = lampTargetRef.current > 0.5 ? 0 : 1;
            },
          },
          switch: {
            tip: 'Party lights',
            run: () => {
              playXpClick();
              partyUntilRef.current = performance.now() + 8000;
              showToast('Party mode. Eight seconds only.');
            },
          },
          bear: { tip: 'Teddy', run: () => showToast('He has sat through every draft.') },
          trophy: { tip: 'Trophy', run: () => showToast('Awarded for printing zines past midnight.') },
          alarm: {
            tip: 'Clock',
            run: () =>
              showToast(`It is ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}. Good time for a photo dump.`),
          },
          mug: { tip: 'Mug', run: () => showToast('Empty. Time to make a new issue.') },
          plant: { tip: 'Plant', run: () => showToast('Still alive.') },
          robot: { tip: 'Robot', run: () => { playXpClick(); showToast('BEEP. Zine press ready.'); } },
          note0: { tip: 'FANG XP', run: smoothEnter },
          note1: { tip: 'Make an issue', run: () => onJumpRef.current() },
        };

        const hotBoxes: { k: string; box: THREE.Box3; vol: number }[] = [];
        for (const [k, b] of Object.entries(meta.hot || {})) {
          if (!ACT[k]) continue;
          const box = new THREE.Box3(
            new THREE.Vector3(b[0][0], b[0][2], -b[1][1]),
            new THREE.Vector3(b[1][0], b[1][2], -b[0][1])
          ).expandByScalar(0.014);
          const sz = box.getSize(new THREE.Vector3());
          hotBoxes.push({ k, box, vol: sz.x * sz.y * sz.z });
        }
        hotBoxes.sort((a, b) => a.vol - b.vol);

        const mouse = new THREE.Vector2(0, 0);
        const ray = new THREE.Raycaster();
        const pickObject = (cx: number, cy: number): string | null => {
          ray.setFromCamera(new THREE.Vector2((cx / window.innerWidth) * 2 - 1, -(cy / window.innerHeight) * 2 + 1), camera);
          const hit = ray.intersectObjects(pickables, false)[0];
          if (!hit) return null;
          if (hit.object === screenMesh) return 'computer';
          const match = hotBoxes.find((b) => b.box.containsPoint(hit.point));
          return match ? match.k : null;
        };

        const onPointerMove = (e: PointerEvent) => {
          mouse.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
          if (progressRef.current > 0.25) {
            setHoverTip(null);
            return;
          }
          const k = pickObject(e.clientX, e.clientY);
          if (k && ACT[k]) {
            setHoverTip({ text: ACT[k].tip, x: Math.min(window.innerWidth - 180, e.clientX + 14), y: e.clientY + 18 });
          } else {
            setHoverTip(null);
          }
        };

        const onClickCanvas = (e: MouseEvent) => {
          if (progressRef.current > 0.45) return;
          const k = pickObject(e.clientX, e.clientY);
          if (k && ACT[k]) ACT[k].run();
        };

        const onResize = () => {
          const d = pickDpr();
          if (d !== DPR) {
            DPR = d;
            renderer.setPixelRatio(d);
            composer.setPixelRatio(d);
            dustMat.uniforms.uDpr.value = d;
            glowMat.uniforms.uDpr.value = d;
          }
          camera.aspect = window.innerWidth / window.innerHeight;
          renderer.setSize(window.innerWidth, window.innerHeight);
          composer.setSize(window.innerWidth, window.innerHeight);
          bloom.setSize(Math.max(1, window.innerWidth / 4), Math.max(1, window.innerHeight / 4));
          finish.uniforms.uRes.value.set(window.innerWidth, window.innerHeight);
        };

        renderer.domElement.addEventListener('pointermove', onPointerMove);
        renderer.domElement.addEventListener('click', onClickCanvas);
        window.addEventListener('resize', onResize);

        // Pre-fill CRT fallback frame & show live 3D room immediately at 100%!
        drawCrtFrame(0.4);
        setLoadPct(100);
        setLoaded(true);

        // Kick off deferred high-res close-up & animated XP video on next tick so first paint hits <1s
        setTimeout(() => {
          if (!disposed) startDeferredAssets();
        }, 60);

        const t0 = performance.now();
        let last = t0;
        let power = 0.001;
        let lampCur = 1;
        const lookVec = new THREE.Vector3();
        const parVec = new THREE.Vector3();

        const renderLoop = (now: number) => {
          if (disposed) return;
          const dt = Math.min(0.05, (now - last) / 1000);
          last = now;
          const t = (now - t0) / 1000;

          power = Math.min(1, power + dt * 1.45);
          drawCrtFrame(t);

          crtMat.uniforms.uTime.value = t;
          crtMat.uniforms.uPower.value = power;
          beamMat.uniforms.uTime.value = t;
          dustMat.uniforms.uTime.value = t;
          glowMat.uniforms.uTime.value = t;
          glowMat.uniforms.uParty.value = now < partyUntilRef.current ? 1 : 0;
          finish.uniforms.uTime.value = t;

          lampCur += (lampTargetRef.current - lampCur) * Math.min(1, dt * 14);
          roomMat.uniforms.uLamp.value = lampCur;

          // Scroll-driven TRUE 3D CAMERA move (camA -> parkPose at CRT bezel — NEVER stretches JPG!)
          const p = progressRef.current;
          const e = ease(Math.min(1, p / 0.88));
          const park = parkPose();

          // Subtle breathing + mouse parallax drift when near chair view
          const parScale = 1 - e;
          parVec.set(
            (Math.sin(t * 0.21) * 0.010 + mouse.x * 0.028) * parScale,
            (Math.sin(t * 0.17 + 1.3) * 0.007 + mouse.y * 0.016) * parScale,
            0
          );

          camera.position.lerpVectors(camPos0, park.pos, e).add(parVec);
          camera.up.lerpVectors(camUp0, UP, e).normalize();
          const fov0 = roomFov();
          camera.fov =
            (2 *
              Math.atan(
                THREE.MathUtils.lerp(
                  Math.tan((fov0 * D2R) / 2),
                  Math.tan((park.fov * D2R) / 2),
                  e
                )
              )) /
            D2R;
          camera.aspect = window.innerWidth / window.innerHeight;
          camera.updateProjectionMatrix();

          lookVec.lerpVectors(lookTarget0, park.look, e);
          camera.lookAt(lookVec);

          roomMat.uniforms.uMixB.value = THREE.MathUtils.smoothstep(e, 0.2, 0.85);

          composer.render();
          rafId = requestAnimationFrame(renderLoop);
        };

        rafId = requestAnimationFrame(renderLoop);

        return () => {
          renderer.domElement.removeEventListener('pointermove', onPointerMove);
          renderer.domElement.removeEventListener('click', onClickCanvas);
          window.removeEventListener('resize', onResize);
        };
      } catch (err) {
        console.error('3D Room init error:', err);
        if (!disposed) setLoaded(true);
      }
    };

    const cleanupPromise = init();

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      crtVideo.pause();
      void cleanupPromise.then((fn) => fn?.());
      renderer.dispose();
    };
  }, [issueBadge]);

  const hintOpacity = Math.max(0, 1 - progress / 0.12);
  const handoffOpacity = Math.max(0, Math.min(1, (progress - 0.86) / 0.12));

  return (
    <div
      ref={scrollRef}
      className="fixed inset-0 z-[100] h-dvh overflow-y-auto overflow-x-hidden bg-[#140c07]"
      aria-label="FANG XP 3D Room — scroll to move camera to the CRT monitor"
    >
      {/* Scroll runway driving the REAL 3D camera forward toward the CRT */}
      <div className="relative h-[260dvh] w-full">
        <div className="sticky top-0 h-dvh w-full overflow-hidden bg-[#140c07]">
          {/* Instant poster while Three.js loads room.glb */}
          <img
            src="/assets/room/poster.jpg"
            alt="Cozy dusk bedroom desk"
            fetchPriority="high"
            decoding="sync"
            className={`pointer-events-none absolute inset-0 z-10 h-full w-full object-cover transition-opacity duration-200 ${
              loaded ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {/* Live 3D WebGL Canvas */}
          <div ref={canvasHostRef} className="absolute inset-0 z-0" />

          {/* Seamless handoff crossfade into the full interactive FANG XP desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20"
            style={{
              opacity: handoffOpacity,
              background: '#0a3a82',
            }}
          />

          {/* Loading bar (only while room.glb loads) */}
          {!loaded && (
            <div className="fixed bottom-[9vh] left-1/2 z-30 h-3.5 w-44 -translate-x-1/2 overflow-hidden rounded-[4px] border-2 border-[#c9c2b8] bg-black/55">
              <div
                className="h-full rounded-[2px] transition-[width] duration-200"
                style={{
                  width: `${loadPct}%`,
                  background: 'linear-gradient(#a9bdff, #2a52e8 55%, #5b7dff)',
                }}
              />
            </div>
          )}

          {/* Hover tooltip for interactive room objects */}
          {hoverTip && loaded && progress < 0.25 && (
            <div
              className="pointer-events-none fixed z-40 whitespace-nowrap rounded-[3px] border border-[#fff6e6]/35 bg-[#140c07]/85 px-2 py-1 font-[Tahoma,sans-serif] text-[12px] text-[#fff6e6]"
              style={{ left: hoverTip.x, top: hoverTip.y }}
            >
              {hoverTip.text}
            </div>
          )}

          {/* Easter-egg room toast */}
          {toast && (
            <div
              role="status"
              className="pointer-events-none fixed left-1/2 top-[16vh] z-40 -translate-x-1/2 rounded-[4px] border border-[#fff6e6]/40 bg-[#140c07]/88 px-3.5 py-2 font-[Tahoma,sans-serif] text-[13px] text-[#fff6e6]"
            >
              {toast}
            </div>
          )}

          {/* Bottom-center pulse prompt (matches kayzee-xp) */}
          {loaded && (
            <div
              className="pointer-events-none fixed inset-x-0 bottom-[7vh] z-30 text-center transition-opacity"
              style={{ opacity: hintOpacity }}
            >
              <p className="font-[Tahoma,sans-serif] text-[14px] tracking-wide text-[#fff6e6] drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
                Scroll to move toward the computer · or click the screen
              </p>
            </div>
          )}

          {/* Bottom-left quick Start button */}
          <div
            className="fixed bottom-4 left-4 z-30 transition-opacity"
            style={{ opacity: Math.max(0, 1 - (progress - 0.72) / 0.16) }}
          >
            <button
              type="button"
              onClick={onJumpToDrop}
              className="rounded-[3px] border border-[#fff6e6] bg-[#fff6e6] px-3.5 py-1.5 font-[Tahoma,sans-serif] text-[12px] font-bold text-[#2a1d14] shadow-[0_3px_12px_rgba(0,0,0,0.45)] hover:bg-white"
            >
              Start Issue {issueBadge}
            </button>
          </div>

          {/* Bottom-right skip button */}
          <div
            className="fixed bottom-4 right-4 z-30 transition-opacity"
            style={{ opacity: Math.max(0, 1 - (progress - 0.72) / 0.16) }}
          >
            <button
              type="button"
              onClick={smoothEnter}
              className="rounded-[3px] border border-[#fff6e6]/45 bg-[#140c07]/65 px-3.5 py-1.5 font-[Tahoma,sans-serif] text-[12px] text-[#fff6e6] hover:bg-[#140c07]/90"
            >
              Skip to desktop ›
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

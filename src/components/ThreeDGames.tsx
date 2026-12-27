import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  ArrowLeft,
  ArrowRight,
  Box,
  Gamepad2,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import { playGentlePop, playSuccessChime, playTone, playTryAgainTone, speakText } from '@/src/lib/audio';

export type ThreeDGameId = 'stacker' | 'bubbles' | 'catcher';

interface ThreeDGameMeta {
  id: ThreeDGameId;
  title: string;
  subtitle: string;
  badge: string;
  accent: string;
  bg: string;
  emoji: string;
}

export const THREE_D_GAMES: ThreeDGameMeta[] = [
  {
    id: 'stacker',
    title: '3D Block Stacker',
    subtitle: 'Drop glowing wooden blocks, count higher & build a rainbow tower!',
    badge: 'Maths & Timing',
    accent: '#f59e0b',
    bg: 'linear-gradient(135deg,#fffbeb,#fef3c7)',
    emoji: '🧱',
  },
  {
    id: 'bubbles',
    title: '3D Bubble Pop',
    subtitle: 'Pop floating 3D number & letter spheres in a sunlit sky garden!',
    badge: 'Numbers & ABC',
    accent: '#3b82f6',
    bg: 'linear-gradient(135deg,#eff6ff,#dbeafe)',
    emoji: '🫧',
  },
  {
    id: 'catcher',
    title: '3D Toy Catcher',
    subtitle: 'Slide your smiling toy cart to catch the matching 3D shapes!',
    badge: 'Shapes & Colours',
    accent: '#10b981',
    bg: 'linear-gradient(135deg,#ecfdf5,#d1fae5)',
    emoji: '🧺',
  },
];

function detectSoftwareGl(): boolean {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createStudioRenderer(container: HTMLElement, isSoftwareGl: boolean) {
  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const w = Math.max(300, container.clientWidth);
  const h = Math.max(260, container.clientHeight);
  renderer.setSize(w, h);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);
  return renderer;
}

function setupStudioScene(renderer: THREE.WebGLRenderer, skyHex = 0xe8f4ff) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(skyHex);
  scene.fog = new THREE.Fog(skyHex, 18, 48);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  const hemi = new THREE.HemisphereLight(0xffffff, 0xc8e6c9, 1.1);
  hemi.position.set(0, 20, 0);
  scene.add(hemi);

  const sun = new THREE.DirectionalLight(0xfff6e5, 1.45);
  sun.position.set(8, 16, 10);
  sun.castShadow = renderer.shadowMap.enabled;
  sun.shadow.mapSize.width = 1024;
  sun.shadow.mapSize.height = 1024;
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 45;
  sun.shadow.camera.left = -12;
  sun.shadow.camera.right = 12;
  sun.shadow.camera.top = 14;
  sun.shadow.camera.bottom = -12;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.02;
  scene.add(sun);

  const rim = new THREE.DirectionalLight(0xdbeafe, 0.45);
  rim.position.set(-10, 8, -8);
  scene.add(rim);

  return { scene, envTex };
}

function makeLabelTexture(text: string, bgHex: string, fgHex = '#182018'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle wooden sheen border
  ctx.strokeStyle = 'rgba(255,255,255,0.45)';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, 236, 236);

  ctx.fillStyle = fgHex;
  ctx.font = '800 132px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 134);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function makeBubbleTexture(label: string, topColor: string, botColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, topColor);
  grad.addColorStop(1, botColor);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 256);

  // Crisp repeated badge on front & back so rotation always shows the label!
  for (const cx of [128, 384]) {
    ctx.beginPath();
    ctx.arc(cx, 128, 72, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255,255,255,0.92)';
    ctx.fill();
    ctx.fillStyle = '#171717';
    ctx.font = '800 92px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, cx, 134);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function createCloudGroup(scale = 1): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0.0 });
  const puffs = [
    [0, 0, 0, 0.9],
    [-0.75, -0.1, 0, 0.65],
    [0.8, -0.12, 0.05, 0.68],
    [0.25, 0.35, -0.05, 0.62],
  ];
  for (const [x, y, z, r] of puffs) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat);
    m.position.set(x, y, z);
    g.add(m);
  }
  g.scale.setScalar(scale);
  return g;
}

function createScheduleLoop(renderer: THREE.WebGLRenderer, isSoftwareGl: boolean) {
  let frameId = 0;
  let disposed = false;

  const scheduleNext = (cb: () => void) => {
    if (disposed) return;
    if (isSoftwareGl) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    } else {
      frameId = requestAnimationFrame(cb);
    }
  };

  const cancel = () => {
    disposed = true;
    cancelAnimationFrame(frameId);
    window.clearTimeout(frameId);
  };

  return { scheduleNext, cancel };
}

function disposeScene(scene: THREE.Scene, envTex: THREE.Texture, renderer: THREE.WebGLRenderer) {
  scene.traverse((obj) => {
    if (obj instanceof THREE.Mesh) {
      obj.geometry.dispose();
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (m instanceof THREE.MeshStandardMaterial || m instanceof THREE.MeshPhysicalMaterial) {
          m.map?.dispose();
        }
        m.dispose();
      }
    }
  });
  envTex.dispose();
  renderer.dispose();
  renderer.domElement.remove();
}

/* ============================================================
 *  GAME 1: 3D RAINBOW BLOCK STACKER
 * ============================================================ */
const BLOCK_PALETTE = ['#fb7185', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#a78bfa', '#f472b6'];

function Stacker3DGame({
  muted,
  onWin,
}: {
  muted: boolean;
  onWin: (score: number, stars: number) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const dropRef = useRef<(() => void) | null>(null);
  const resetRef = useRef<(() => void) | null>(null);
  const [heightCount, setHeightCount] = useState(1);
  const [best, setBest] = useState(1);
  const [gameOver, setGameOver] = useState(false);
  const [toast, setToast] = useState('Tap the scene or Spacebar to drop the block!');

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = createStudioRenderer(container, isSoftwareGl);
    const { scene, envTex } = setupStudioScene(renderer, 0xdff2ff);
    const camera = new THREE.PerspectiveCamera(
      42,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      100,
    );
    camera.position.set(6.8, 6.2, 8.8);
    camera.lookAt(0, 1.5, 0);

    // Sunny grassy meadow & natural horizon ring
    const ground = new THREE.Mesh(
      new THREE.CylinderGeometry(28, 30, 1.2, 48),
      new THREE.MeshStandardMaterial({ color: 0xa7e09c, roughness: 0.92, metalness: 0.0 }),
    );
    ground.position.y = -0.6;
    ground.receiveShadow = true;
    scene.add(ground);

    const pad = new THREE.Mesh(
      new THREE.CylinderGeometry(3.2, 3.6, 0.35, 32),
      new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.65, metalness: 0.05 }),
    );
    pad.position.y = 0.175;
    pad.receiveShadow = true;
    scene.add(pad);

    // Distant rounded pastel trees & clouds for depth
    const treeMat = new THREE.MeshStandardMaterial({ color: 0x4ade80, roughness: 0.8 });
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.9 });
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2 + 0.3;
      const rad = 11 + (i % 2) * 3;
      const tree = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 1.5, 10), trunkMat);
      trunk.position.y = 0.75;
      const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 + (i % 3) * 0.25, 1), treeMat);
      crown.position.y = 2.1;
      tree.add(trunk, crown);
      tree.position.set(Math.cos(ang) * rad, 0, Math.sin(ang) * rad);
      scene.add(tree);
    }

    const clouds: THREE.Group[] = [];
    for (let i = 0; i < 5; i++) {
      const cl = createCloudGroup(0.75 + (i % 3) * 0.2);
      cl.position.set(-10 + i * 5.2, 8 + (i % 2) * 2.5, -10 - (i % 3) * 2);
      scene.add(cl);
      clouds.push(cl);
    }

    const blockGroup = new THREE.Group();
    scene.add(blockGroup);

    const shardGroup = new THREE.Group();
    scene.add(shardGroup);

    const BLOCK_H = 0.65;
    type PlacedBlock = { mesh: THREE.Group; w: number; d: number; x: number; z: number; y: number };
    let placed: PlacedBlock[] = [];
    let activeMesh: THREE.Group | null = null;
    let activeAxis: 'x' | 'z' = 'x';
    let activeDir = 1;
    let activeW = 3.0;
    let activeD = 3.0;
    let over = false;
    let score = 1;
    let falling: { mesh: THREE.Object3D; vx: number; vy: number; vr: number; life: number }[] = [];

    function buildToyBlock(w: number, d: number, colorHex: string, labelText: string): THREE.Group {
      const g = new THREE.Group();
      const tex = makeLabelTexture(labelText, colorHex, '#182018');
      const bodyMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex), roughness: 0.42, metalness: 0.08 });
      const faceMat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.48, metalness: 0.04 });
      const body = new THREE.Mesh(
        new THREE.BoxGeometry(w, BLOCK_H, d),
        [faceMat, faceMat, bodyMat, bodyMat, faceMat, faceMat],
      );
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);

      // Toy wood peg trim on top for composite silhouette
      const pegMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25, metalness: 0.15 });
      const pegCount = w > 1.8 && d > 1.8 ? 4 : 2;
      const geo = new THREE.CylinderGeometry(0.16, 0.18, 0.1, 14);
      for (let i = 0; i < pegCount; i++) {
        const px = pegCount === 4 ? (i % 2 === 0 ? -w * 0.24 : w * 0.24) : (i === 0 ? -w * 0.2 : w * 0.2);
        const pz = pegCount === 4 ? (i < 2 ? -d * 0.24 : d * 0.24) : 0;
        const peg = new THREE.Mesh(geo, pegMat);
        peg.position.set(px, BLOCK_H / 2 + 0.05, pz);
        g.add(peg);
      }
      return g;
    }

    function spawnMovingBlock() {
      const prev = placed[placed.length - 1];
      activeAxis = placed.length % 2 === 1 ? 'x' : 'z';
      activeW = prev.w;
      activeD = prev.d;
      activeDir = 1;
      const y = prev.y + BLOCK_H;
      const colorHex = BLOCK_PALETTE[placed.length % BLOCK_PALETTE.length];
      activeMesh = buildToyBlock(activeW, activeD, colorHex, String(placed.length + 1));
      if (activeAxis === 'x') {
        activeMesh.position.set(-4.2, y, prev.z);
      } else {
        activeMesh.position.set(prev.x, y, -4.2);
      }
      blockGroup.add(activeMesh);
    }

    function burstConfetti(pos: THREE.Vector3, colorHex: string) {
      const mat = new THREE.MeshStandardMaterial({ color: new THREE.Color(colorHex), roughness: 0.3, metalness: 0.2 });
      const geo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
      for (let i = 0; i < 10; i++) {
        const m = new THREE.Mesh(geo, mat);
        m.position.copy(pos);
        shardGroup.add(m);
        falling.push({
          mesh: m,
          vx: (Math.random() - 0.5) * 4.5,
          vy: 2.5 + Math.random() * 3.5,
          vr: (Math.random() - 0.5) * 8,
          life: 1.2,
        });
      }
    }

    function resetGame() {
      while (blockGroup.children.length > 0) blockGroup.remove(blockGroup.children[0]);
      while (shardGroup.children.length > 0) shardGroup.remove(shardGroup.children[0]);
      falling = [];
      placed = [];
      over = false;
      score = 1;
      setHeightCount(1);
      setGameOver(false);
      setToast('Tap anywhere or press Space to stack!');

      const base = buildToyBlock(3.0, 3.0, BLOCK_PALETTE[0], '1');
      base.position.set(0, 0.35 + BLOCK_H / 2, 0);
      blockGroup.add(base);
      placed.push({ mesh: base, w: 3.0, d: 3.0, x: 0, z: 0, y: base.position.y });
      spawnMovingBlock();
    }

    function dropBlock() {
      if (over || !activeMesh) return;
      const prev = placed[placed.length - 1];
      const delta =
        activeAxis === 'x' ? activeMesh.position.x - prev.x : activeMesh.position.z - prev.z;
      const size = activeAxis === 'x' ? activeW : activeD;
      const overlap = size - Math.abs(delta);

      if (overlap <= 0.18) {
        over = true;
        setGameOver(true);
        setToast(`Awesome tower of ${score}! Tap Play Again to beat it!`);
        falling.push({ mesh: activeMesh, vx: delta * 0.8, vy: -1, vr: 3, life: 2.4 });
        activeMesh = null;
        playTryAgainTone(muted);
        onWin(score * 10, Math.max(1, Math.min(5, Math.floor(score / 3))));
        return;
      }

      const perfect = Math.abs(delta) < 0.2;
      const nextW = activeAxis === 'x' ? (perfect ? prev.w : overlap) : activeW;
      const nextD = activeAxis === 'z' ? (perfect ? prev.d : overlap) : activeD;
      const nextX = activeAxis === 'x' ? (perfect ? prev.x : prev.x + delta / 2) : prev.x;
      const nextZ = activeAxis === 'z' ? (perfect ? prev.z : prev.z + delta / 2) : prev.z;
      const nextY = activeMesh.position.y;
      const colorHex = BLOCK_PALETTE[placed.length % BLOCK_PALETTE.length];

      blockGroup.remove(activeMesh);
      const settled = buildToyBlock(nextW, nextD, colorHex, String(placed.length + 1));
      settled.position.set(nextX, nextY, nextZ);
      blockGroup.add(settled);
      placed.push({ mesh: settled, w: nextW, d: nextD, x: nextX, z: nextZ, y: nextY });
      activeMesh = null;

      score = placed.length;
      setHeightCount(score);
      setBest((b) => Math.max(b, score));
      burstConfetti(new THREE.Vector3(nextX, nextY + 0.35, nextZ), colorHex);

      if (perfect) {
        playSuccessChime(muted);
        setToast(`Perfect! Tower level ${score}!`);
      } else {
        playTone(300 + (score % 8) * 55, 0.16, 'triangle', muted);
        setToast(`Great stack! Count: ${score}`);
      }

      if (score % 5 === 0) {
        onWin(score * 10, 2);
      }
      spawnMovingBlock();
    }

    dropRef.current = dropBlock;
    resetRef.current = resetGame;
    resetGame();

    const clock = new THREE.Clock();
    const loop = createScheduleLoop(renderer, isSoftwareGl);

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !over) {
        e.preventDefault();
        dropBlock();
      }
    };
    window.addEventListener('keydown', onKey);

    const ro = new ResizeObserver(() => {
      const nw = Math.max(300, container.clientWidth);
      const nh = Math.max(260, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    const tick = () => {
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;

      clouds.forEach((cl, i) => {
        cl.position.x += dt * (0.28 + (i % 2) * 0.12);
        if (cl.position.x > 16) cl.position.x = -16;
      });

      if (activeMesh && !over) {
        const speed = 2.6 + Math.min(2.6, placed.length * 0.14);
        const pos = activeAxis === 'x' ? activeMesh.position.x : activeMesh.position.z;
        const next = pos + activeDir * speed * dt;
        if (next > 4.2) activeDir = -1;
        if (next < -4.2) activeDir = 1;
        if (activeAxis === 'x') activeMesh.position.x = next;
        else activeMesh.position.z = next;
      }

      for (let i = falling.length - 1; i >= 0; i--) {
        const f = falling[i];
        f.life -= dt;
        f.vy -= 11 * dt;
        f.mesh.position.x += f.vx * dt;
        f.mesh.position.y += f.vy * dt;
        f.mesh.rotation.z += f.vr * dt;
        if (f.life <= 0) {
          shardGroup.remove(f.mesh);
          blockGroup.remove(f.mesh);
          falling.splice(i, 1);
        }
      }

      // Smoothly lift camera as tower grows taller
      const topY = placed[placed.length - 1]?.y ?? 1;
      const targetCamY = Math.max(6.2, topY + 4.8);
      camera.position.y += (targetCamY - camera.position.y) * Math.min(1, dt * 4);
      camera.position.x = 6.8 + Math.sin(t * 0.25) * 0.8;
      camera.lookAt(0, Math.max(1.2, topY - 0.8), 0);

      renderer.render(scene, camera);
      loop.scheduleNext(tick);
    };
    loop.scheduleNext(tick);

    return () => {
      loop.cancel();
      ro.disconnect();
      window.removeEventListener('keydown', onKey);
      disposeScene(scene, envTex, renderer);
    };
  }, [muted, onWin]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--line)] bg-white px-4 py-2.5 shadow-sm dark:bg-white/[0.04]">
        <div className="flex items-center gap-3 text-xs font-bold text-[var(--ink)]">
          <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-900">Tower: {heightCount}</span>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-900">Best: {best}</span>
          <span className="hidden text-[var(--ink-3)] sm:inline">{toast}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => dropRef.current?.()}
            disabled={gameOver}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#171717] px-4 py-1.5 text-xs font-bold text-white transition hover:bg-[#2c2c2b] disabled:opacity-40"
          >
            <Box className="h-3.5 w-3.5" /> Drop Block
          </button>
          <button
            type="button"
            onClick={() => resetRef.current?.()}
            className="inline-flex items-center gap-1 rounded-full border border-[var(--line)] bg-[#f6f4f0] px-3 py-1.5 text-xs font-bold text-[#171717]"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset
          </button>
        </div>
      </div>

      <div
        className="relative h-[420px] w-full cursor-pointer select-none overflow-hidden rounded-[28px] border border-black/[0.08] bg-[#dff2ff] shadow-lg sm:h-[460px]"
        onPointerDown={() => (gameOver ? resetRef.current?.() : dropRef.current?.())}
      >
        <div ref={hostRef} className="h-full w-full" />
        {gameOver && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/65 p-5 text-center backdrop-blur-sm">
            <div className="text-4xl">🏆</div>
            <h3 className="mt-2 font-display text-3xl font-bold text-[#171717]">Tower Level {heightCount}!</h3>
            <p className="mt-1 text-sm font-medium text-[#525252]">{toast}</p>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                resetRef.current?.();
              }}
              className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#171717] px-6 py-2.5 text-sm font-bold text-white shadow-lg"
            >
              <RotateCcw className="h-4 w-4" /> Play Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================
 *  GAME 2: 3D BUBBLE NUMBER & LETTER POP
 * ============================================================ */
const BUBBLE_COLORS: [string, string][] = [
  ['#fecdd3', '#fb7185'],
  ['#fed7aa', '#fb923c'],
  ['#fef08a', '#facc15'],
  ['#bbf7d0', '#34d399'],
  ['#bae6fd', '#38bdf8'],
  ['#ddd6fe', '#a78bfa'],
];

function BubblePop3DGame({
  muted,
  onWin,
}: {
  muted: boolean;
  onWin: (score: number, stars: number) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<'numbers' | 'letters'>('numbers');
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [targetLabel, setTargetLabel] = useState('1');
  const [feedback, setFeedback] = useState('Tap the matching 3D bubble!');
  const targetRef = useRef('1');
  const scoreRef = useRef(0);
  const streakRef = useRef(0);

  const pool =
    mode === 'numbers'
      ? ['1', '2', '3', '4', '5', '6', '7', '8', '9']
      : ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = createStudioRenderer(container, isSoftwareGl);
    const { scene, envTex } = setupStudioScene(renderer, 0xe8f6ff);
    const camera = new THREE.PerspectiveCamera(
      46,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      80,
    );
    camera.position.set(0, 1.5, 11.5);
    camera.lookAt(0, 1.2, 0);

    // Dreamy floating clouds in the sky
    const clouds: THREE.Group[] = [];
    for (let i = 0; i < 6; i++) {
      const c = createCloudGroup(0.65 + (i % 3) * 0.25);
      c.position.set(-10 + i * 4, -2 + (i % 3) * 3.5, -8 - (i % 2) * 3);
      scene.add(c);
      clouds.push(c);
    }

    type BubbleObj = { group: THREE.Group; hitMesh: THREE.Mesh; label: string; speed: number; phase: number; baseX: number };
    const bubbles: BubbleObj[] = [];
    const shards: { mesh: THREE.Mesh; vel: THREE.Vector3; life: number }[] = [];
    const pickTarget = () => {
      const next = pool[Math.floor(Math.random() * pool.length)];
      targetRef.current = next;
      setTargetLabel(next);
      setFeedback(`Find and pop "${next}"!`);
      if (!muted) speakText(`Find ${next}`, 'en', { muted });
    };

    const spawnBubble = (label: string, idx: number): BubbleObj => {
      const [c1, c2] = BUBBLE_COLORS[idx % BUBBLE_COLORS.length];
      const tex = makeBubbleTexture(label, c1, c2);
      const group = new THREE.Group();
      const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.92, 24, 18),
        new THREE.MeshPhysicalMaterial({
          map: tex,
          roughness: 0.14,
          metalness: 0.05,
          clearcoat: 0.9,
          clearcoatRoughness: 0.12,
        }),
      );
      sphere.userData.label = label;
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(1.06, 0.04, 10, 28),
        new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.2, metalness: 0.3 }),
      );
      halo.rotation.x = Math.PI / 2.2;
      group.add(sphere, halo);

      const cols = 3;
      const col = idx % cols;
      const row = Math.floor(idx / cols);
      const bx = (col - 1) * 3.1 + (Math.random() - 0.5) * 0.5;
      const by = (row - 1) * 2.1 + 0.8;
      group.position.set(bx, by, (Math.random() - 0.5) * 1.4);
      scene.add(group);
      return {
        group,
        hitMesh: sphere,
        label,
        speed: 0.45 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        baseX: bx,
      };
    };

    pool.forEach((lbl, i) => bubbles.push(spawnBubble(lbl, i)));
    pickTarget();

    const burstAt = (pos: THREE.Vector3) => {
      const geo = new THREE.OctahedronGeometry(0.14);
      for (let i = 0; i < 14; i++) {
        const mat = new THREE.MeshStandardMaterial({
          color: new THREE.Color(BUBBLE_COLORS[i % BUBBLE_COLORS.length][1]),
          roughness: 0.25,
          metalness: 0.25,
        });
        const m = new THREE.Mesh(geo, mat);
        m.position.copy(pos);
        scene.add(m);
        shards.push({
          mesh: m,
          vel: new THREE.Vector3((Math.random() - 0.5) * 5, (Math.random() - 0.2) * 5, (Math.random() - 0.5) * 3),
          life: 0.9,
        });
      }
    };

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    const handlePointerDown = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(bubbles.map((b) => b.hitMesh), false);
      if (hits.length === 0) return;

      const label = String(hits[0].object.userData.label);
      const hitPos = hits[0].object.getWorldPosition(new THREE.Vector3());

      if (label === targetRef.current) {
        burstAt(hitPos);
        playSuccessChime(muted);
        scoreRef.current += 10;
        streakRef.current += 1;
        setScore(scoreRef.current);
        setStreak(streakRef.current);
        setFeedback(`Yay! You popped "${label}"!`);
        if (scoreRef.current % 30 === 0) onWin(scoreRef.current, 2);
        pickTarget();
      } else {
        playGentlePop(muted);
        setFeedback(`That's "${label}". Try finding "${targetRef.current}"!`);
      }
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    const clock = new THREE.Clock();
    const loop = createScheduleLoop(renderer, isSoftwareGl);
    const ro = new ResizeObserver(() => {
      const nw = Math.max(300, container.clientWidth);
      const nh = Math.max(260, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    const tick = () => {
      const dt = Math.min(0.05, clock.getDelta());
      const t = clock.elapsedTime;

      clouds.forEach((c, i) => {
        c.position.x += dt * (0.22 + (i % 2) * 0.1);
        if (c.position.x > 14) c.position.x = -14;
      });

      bubbles.forEach((b, i) => {
        const isTarget = b.label === targetRef.current;
        b.group.position.x = b.baseX + Math.sin(t * b.speed + b.phase) * 0.35;
        b.group.position.y += Math.sin(t * (b.speed + 0.3) + b.phase) * dt * 0.4;
        b.group.rotation.y = Math.sin(t * 0.7 + i) * 0.32;
        const s = isTarget ? 1.06 + Math.sin(t * 4) * 0.05 : 0.96;
        b.group.scale.setScalar(s);
      });

      for (let i = shards.length - 1; i >= 0; i--) {
        const sh = shards[i];
        sh.life -= dt;
        sh.vel.y -= 9 * dt;
        sh.mesh.position.addScaledVector(sh.vel, dt);
        sh.mesh.rotation.x += dt * 6;
        sh.mesh.scale.setScalar(Math.max(0.01, sh.life));
        if (sh.life <= 0) {
          scene.remove(sh.mesh);
          shards.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
      loop.scheduleNext(tick);
    };
    loop.scheduleNext(tick);

    return () => {
      loop.cancel();
      ro.disconnect();
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      disposeScene(scene, envTex, renderer);
    };
  }, [mode, muted, onWin]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--line)] bg-white px-4 py-2.5 shadow-sm dark:bg-white/[0.04]">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-full bg-[#171717] px-3.5 py-1 text-sm text-white">
            Pop: {targetLabel}
          </span>
          <button
            type="button"
            onClick={() => speakText(`Find ${targetLabel}`, 'en', { muted })}
            className="flex h-7 w-7 items-center justify-center rounded-full bg-[#f6f4f0] text-[#171717]"
            title="Hear target"
          >
            <Volume2 className="h-3.5 w-3.5" />
          </button>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-blue-900">Score: {score}</span>
          <span className="rounded-full bg-amber-100 px-3 py-1 text-amber-900">Streak: {streak}</span>
          <span className="hidden text-[var(--ink-3)] md:inline">{feedback}</span>
        </div>

        <div className="inline-flex rounded-full border border-[var(--line)] bg-[#f6f4f0] p-0.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('numbers')}
            className={`rounded-full px-3 py-1 ${mode === 'numbers' ? 'bg-[#171717] text-white' : 'text-[#525252]'}`}
          >
            1–9
          </button>
          <button
            type="button"
            onClick={() => setMode('letters')}
            className={`rounded-full px-3 py-1 ${mode === 'letters' ? 'bg-[#171717] text-white' : 'text-[#525252]'}`}
          >
            A–I
          </button>
        </div>
      </div>

      <div className="relative h-[420px] w-full cursor-pointer select-none overflow-hidden rounded-[28px] border border-black/[0.08] bg-[#e8f6ff] shadow-lg sm:h-[460px]">
        <div ref={hostRef} className="h-full w-full" />
      </div>
    </div>
  );
}

/* ============================================================
 *  GAME 3: 3D TOY SHAPE CATCHER
 * ============================================================ */
type ShapeKind = 'cube' | 'ball' | 'star' | 'ring';
const SHAPE_DEFS: { kind: ShapeKind; label: string; colorHex: string }[] = [
  { kind: 'cube', label: 'BLUE Cube', colorHex: '#3b82f6' },
  { kind: 'ball', label: 'RED Ball', colorHex: '#ef4444' },
  { kind: 'star', label: 'GOLD Crystal', colorHex: '#f59e0b' },
  { kind: 'ring', label: 'GREEN Ring', colorHex: '#10b981' },
];

function ToyCatcher3DGame({
  muted,
  onWin,
}: {
  muted: boolean;
  onWin: (score: number, stars: number) => void;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const moveDirRef = useRef(0);
  const cartXTargetRef = useRef(0);
  const [score, setScore] = useState(0);
  const [targetLabel, setTargetLabel] = useState(SHAPE_DEFS[0].label);
  const [targetColor, setTargetColor] = useState(SHAPE_DEFS[0].colorHex);
  const [msg, setMsg] = useState('Slide the smiling toy cart left or right!');

  useEffect(() => {
    const container = hostRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    const renderer = createStudioRenderer(container, isSoftwareGl);
    const { scene, envTex } = setupStudioScene(renderer, 0xfff8ea);
    const camera = new THREE.PerspectiveCamera(
      45,
      Math.max(1, container.clientWidth) / Math.max(1, container.clientHeight),
      0.1,
      80,
    );
    camera.position.set(0, 4.8, 12.2);
    camera.lookAt(0, 2.2, 0);

    // Sunny wooden boardwalk & grass horizon
    const grass = new THREE.Mesh(
      new THREE.CylinderGeometry(30, 32, 1, 48),
      new THREE.MeshStandardMaterial({ color: 0xbbe8a8, roughness: 0.92 }),
    );
    grass.position.y = -0.5;
    grass.receiveShadow = true;
    scene.add(grass);

    const track = new THREE.Mesh(
      new THREE.BoxGeometry(11.4, 0.25, 3.0),
      new THREE.MeshStandardMaterial({ color: 0xf4dec1, roughness: 0.65 }),
    );
    track.position.y = 0.125;
    track.receiveShadow = true;
    scene.add(track);

    // Composite 7-part smiling 3D toy cart!
    const cart = new THREE.Group();
    const basket = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, 0.85, 1.5),
      new THREE.MeshStandardMaterial({ color: 0xfb923c, roughness: 0.45, metalness: 0.08 }),
    );
    basket.position.y = 0.95;
    basket.castShadow = true;
    const rim = new THREE.Mesh(
      new THREE.BoxGeometry(2.42, 0.18, 1.72),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.28, metalness: 0.12 }),
    );
    rim.position.y = 1.42;
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.1, metalness: 0.2 });
    const leftEye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), eyeMat);
    leftEye.position.set(-0.42, 0.98, 0.77);
    const rightEye = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), eyeMat);
    rightEye.position.set(0.42, 0.98, 0.77);
    cart.add(basket, rim, leftEye, rightEye);

    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.2, 16);
    wheelGeo.rotateX(Math.PI / 2);
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6, metalness: 0.25 });
    for (const [wx, wz] of [
      [-0.75, 0.72],
      [0.75, 0.72],
      [-0.75, -0.72],
      [0.75, -0.72],
    ]) {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(wx, 0.45, wz);
      cart.add(w);
    }
    scene.add(cart);

    let targetDef = SHAPE_DEFS[0];
    let points = 0;
    const setNextTarget = () => {
      targetDef = SHAPE_DEFS[Math.floor(Math.random() * SHAPE_DEFS.length)];
      setTargetLabel(targetDef.label);
      setTargetColor(targetDef.colorHex);
    };
    setNextTarget();

    type DropToy = { mesh: THREE.Mesh; kind: ShapeKind; speed: number; spin: number };
    const drops: DropToy[] = [];
    let spawnTimer = 0.4;

    const buildToyShape = (kind: ShapeKind, colorHex: string): THREE.Mesh => {
      let geo: THREE.BufferGeometry;
      if (kind === 'cube') geo = new THREE.BoxGeometry(0.85, 0.85, 0.85);
      else if (kind === 'ball') geo = new THREE.SphereGeometry(0.5, 20, 16);
      else if (kind === 'star') geo = new THREE.OctahedronGeometry(0.58);
      else geo = new THREE.TorusGeometry(0.45, 0.16, 12, 24);
      const mat = new THREE.MeshStandardMaterial({
        color: new THREE.Color(colorHex),
        roughness: 0.25,
        metalness: kind === 'star' ? 0.55 : 0.12,
      });
      const m = new THREE.Mesh(geo, mat);
      m.castShadow = true;
      return m;
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      cartXTargetRef.current = Math.max(-4.3, Math.min(4.3, nx * 4.8));
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') moveDirRef.current = -1;
      if (e.key === 'ArrowRight') moveDirRef.current = 1;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') moveDirRef.current = 0;
    };
    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerMove);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const clock = new THREE.Clock();
    const loop = createScheduleLoop(renderer, isSoftwareGl);
    const ro = new ResizeObserver(() => {
      const nw = Math.max(300, container.clientWidth);
      const nh = Math.max(260, container.clientHeight);
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
    ro.observe(container);

    const tick = () => {
      const dt = Math.min(0.05, clock.getDelta());
      if (moveDirRef.current !== 0) {
        cartXTargetRef.current = Math.max(-4.3, Math.min(4.3, cartXTargetRef.current + moveDirRef.current * dt * 7.5));
      }
      cart.position.x += (cartXTargetRef.current - cart.position.x) * Math.min(1, dt * 11);
      cart.rotation.z = (cart.position.x - cartXTargetRef.current) * 0.08;

      spawnTimer -= dt;
      if (spawnTimer <= 0 && drops.length < 5) {
        spawnTimer = 1.05;
        const pick = Math.random() < 0.45 ? targetDef : SHAPE_DEFS[Math.floor(Math.random() * SHAPE_DEFS.length)];
        const m = buildToyShape(pick.kind, pick.colorHex);
        m.position.set((Math.random() - 0.5) * 8.2, 8.2, 0);
        scene.add(m);
        drops.push({ mesh: m, kind: pick.kind, speed: 2.3 + Math.random() * 1.1, spin: 1.4 + Math.random() * 1.6 });
      }

      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.mesh.position.y -= d.speed * dt;
        d.mesh.rotation.x += d.spin * dt;
        d.mesh.rotation.y += d.spin * 0.7 * dt;

        // Basket catch collision
        if (d.mesh.position.y <= 1.65 && d.mesh.position.y >= 0.7 && Math.abs(d.mesh.position.x - cart.position.x) < 1.35) {
          scene.remove(d.mesh);
          drops.splice(i, 1);
          if (d.kind === targetDef.kind) {
            points += 10;
            setScore(points);
            playSuccessChime(muted);
            setMsg(`Caught the ${targetDef.label}! +10`);
            if (points % 30 === 0) {
              onWin(points, 2);
              setNextTarget();
            }
          } else {
            playGentlePop(muted);
            setMsg(`Oops! Try catching the ${targetDef.label}!`);
          }
          continue;
        }
        if (d.mesh.position.y < -0.5) {
          scene.remove(d.mesh);
          drops.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
      loop.scheduleNext(tick);
    };
    loop.scheduleNext(tick);

    return () => {
      loop.cancel();
      ro.disconnect();
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      disposeScene(scene, envTex, renderer);
    };
  }, [muted, onWin]);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[var(--line)] bg-white px-4 py-2.5 shadow-sm dark:bg-white/[0.04]">
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span
            className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-white"
            style={{ backgroundColor: targetColor }}
          >
            <Sparkles className="h-3.5 w-3.5" /> Catch: {targetLabel}
          </span>
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-900">Score: {score}</span>
          <span className="hidden text-[var(--ink-3)] sm:inline">{msg}</span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onPointerDown={() => (moveDirRef.current = -1)}
            onPointerUp={() => (moveDirRef.current = 0)}
            onPointerLeave={() => (moveDirRef.current = 0)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f6f4f0] text-[#171717]"
            aria-label="Move cart left"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onPointerDown={() => (moveDirRef.current = 1)}
            onPointerUp={() => (moveDirRef.current = 0)}
            onPointerLeave={() => (moveDirRef.current = 0)}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[#f6f4f0] text-[#171717]"
            aria-label="Move cart right"
          >
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div
        className="relative h-[420px] w-full select-none overflow-hidden rounded-[28px] border border-black/[0.08] bg-[#fff8ea] shadow-lg sm:h-[460px]"
        style={{ touchAction: 'none' }}
      >
        <div ref={hostRef} className="h-full w-full" />
      </div>
    </div>
  );
}

/* ============================================================
 *  UNIFIED 3D PLAYGROUND HUB (Exports Game Picker + Active Player)
 * ============================================================ */
export function ThreeDGamesHub({
  activeGameId,
  onSelectGame,
  muted,
  onSaveGameScore,
}: {
  activeGameId: ThreeDGameId | null;
  onSelectGame: (id: ThreeDGameId | null) => void;
  muted: boolean;
  onSaveGameScore: (gameId: string, title: string, score: number, stars: number) => void;
}) {
  const activeMeta = THREE_D_GAMES.find((g) => g.id === activeGameId) ?? null;

  if (activeMeta) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelectGame(null)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--line-strong)] bg-white px-4 py-2 text-xs font-bold text-[#171717] shadow-sm transition hover:bg-[#f6f4f0]"
          >
            <ArrowLeft className="h-4 w-4" />
            All Games
          </button>
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--ink)]">
            <span className="text-xl">{activeMeta.emoji}</span>
            <span>{activeMeta.title}</span>
          </div>
          <div className="flex items-center gap-1">
            {THREE_D_GAMES.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => onSelectGame(g.id)}
                className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                  g.id === activeMeta.id ? 'bg-[#171717] text-white' : 'bg-[#f6f4f0] text-[#525252] hover:bg-[#ece9e2]'
                }`}
              >
                {g.emoji}
              </button>
            ))}
          </div>
        </div>

        {activeMeta.id === 'stacker' && (
          <Stacker3DGame
            muted={muted}
            onWin={(score, stars) => onSaveGameScore('3d-stacker', '3D Block Stacker', score, stars)}
          />
        )}
        {activeMeta.id === 'bubbles' && (
          <BubblePop3DGame
            muted={muted}
            onWin={(score, stars) => onSaveGameScore('3d-bubbles', '3D Bubble Pop', score, stars)}
          />
        )}
        {activeMeta.id === 'catcher' && (
          <ToyCatcher3DGame
            muted={muted}
            onWin={(score, stars) => onSaveGameScore('3d-catcher', '3D Toy Catcher', score, stars)}
          />
        )}
      </div>
    );
  }

  return (
    <section className="space-y-3 rounded-[28px] border border-black/[0.06] bg-white p-4 shadow-sm sm:p-5 dark:border-white/[0.08] dark:bg-white/[0.04]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#171717] text-white shadow-sm">
            <Gamepad2 className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              3D Playground Games
            </h2>
            <p className="text-xs text-[var(--ink-3)]">
              Real interactive 3D games built right in LittleBloom
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-[11px] font-bold text-amber-900">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />
          Earn Stars!
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {THREE_D_GAMES.map((game) => (
          <button
            key={game.id}
            type="button"
            onClick={() => onSelectGame(game.id)}
            style={{ background: game.bg }}
            className="group flex flex-col justify-between rounded-[22px] border border-black/[0.06] p-4 text-left transition hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/90 text-2xl shadow-sm transition group-hover:scale-110">
                {game.emoji}
              </span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[10px] font-bold text-white"
                style={{ backgroundColor: game.accent }}
              >
                {game.badge}
              </span>
            </div>
            <div className="mt-3">
              <h3 className="font-display text-base font-bold text-[#171717]">{game.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-[#4f4e4b]">{game.subtitle}</p>
            </div>
            <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#171717]">
              Play 3D Game <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}

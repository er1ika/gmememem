import { useEffect, useRef, useState, type Ref } from 'react';
import * as THREE from 'three';
import type { Look } from '../types';
import { applyLook, loadVRM } from '../three/vrm';
import { createScene, type BuiltScene } from '../three/scene';
import type { VRM } from '@pixiv/three-vrm';

interface Avatar3DProps {
  look: Look;
  className?: string;
  canvasRef?: Ref<HTMLCanvasElement>;
  spinning?: boolean;
  angle?: number;
  interactive?: boolean;
}

interface Runtime {
  renderer: THREE.WebGLRenderer;
  camera: THREE.PerspectiveCamera;
  scene?: BuiltScene;
  vrm?: VRM;
  root?: THREE.Group;
  velocity: number;
  targetY?: number;
}

/** Настоящая VRM-модель (GLB + MToon), осмотр: вращение, зум, автоспин. */
export function Avatar3D({ look, className, canvasRef, spinning = false, angle, interactive = true }: Avatar3DProps) {
  const localRef = useRef<HTMLCanvasElement | null>(null);
  const runtime = useRef<Runtime | null>(null);
  const spinRef = useRef(spinning);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState(0);
  const [modelReady, setModelReady] = useState(0);

  const assignCanvas = (node: HTMLCanvasElement | null) => {
    localRef.current = node;
    if (!canvasRef) return;
    if (typeof canvasRef === 'function') canvasRef(node);
    else (canvasRef as { current: HTMLCanvasElement | null }).current = node;
  };

  useEffect(() => { spinRef.current = spinning; }, [spinning]);

  /* инициализация WebGL один раз */
  useEffect(() => {
    const canvas = localRef.current;
    if (!canvas) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, alpha: false });
    } catch {
      setFailed(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.NoToneMapping;

    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
    camera.position.set(0, 2.05, 8.3);
    camera.lookAt(0, 1.98, 0);
    const rt: Runtime = { renderer, camera, velocity: 0 };
    runtime.current = rt;
    setReady((v) => v + 1);

    const resize = () => {
      const w = canvas.clientWidth || 1;
      const h = canvas.clientHeight || 1;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    /* вращение пальцем / мышью + инерция, как в Custom Cast */
    let dragging = false;
    let lastX = 0;
    const pointers = new Map<number, { x: number; y: number }>();
    let pinch = 0;
    const down = (e: PointerEvent) => {
      if (!interactive) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      dragging = pointers.size === 1;
      lastX = e.clientX;
      rt.velocity = 0;
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      if (!interactive || !pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointers.size === 2) {
        const [a, b] = [...pointers.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        if (pinch) camera.position.z = THREE.MathUtils.clamp(camera.position.z - (d - pinch) * 0.004, 2.6, 11);
        pinch = d;
        return;
      }
      if (!dragging || !rt.root) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      rt.root.rotation.y += dx * 0.009;
      rt.velocity = dx * 0.0035;
      rt.targetY = undefined;
      e.preventDefault();
    };
    const up = (e: PointerEvent) => {
      pointers.delete(e.pointerId);
      if (pointers.size < 2) pinch = 0;
      dragging = pointers.size === 1;
      if (pointers.size === 1) lastX = [...pointers.values()][0].x;
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
    };
    const wheel = (e: WheelEvent) => {
      if (!interactive) return;
      camera.position.z = THREE.MathUtils.clamp(camera.position.z + e.deltaY * 0.003, 2.6, 11);
      e.preventDefault();
    };
    canvas.addEventListener('pointerdown', down);
    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', wheel, { passive: false });
    const zoomEvent = (e: Event) => {
      const dir = (e as CustomEvent<number>).detail || 0;
      camera.position.z = THREE.MathUtils.clamp(camera.position.z + dir * 0.65, 2.6, 11);
    };
    window.addEventListener('cc-zoom', zoomEvent);


    let raf = 0;
    let last = performance.now();
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const now = performance.now();
      const delta = Math.min(0.06, (now - last) / 1000);
      last = now;
      const { scene, vrm, root } = rt;
      if (!scene || !vrm || !root) return;
      if (spinRef.current) root.rotation.y += 0.0075;
      else if (Math.abs(rt.velocity) > 0.00012) {
        root.rotation.y += rt.velocity;
        rt.velocity *= 0.93;
      }
      if (rt.targetY !== undefined) {
        root.rotation.y += (rt.targetY - root.rotation.y) * 0.16;
        if (Math.abs(rt.targetY - root.rotation.y) < 0.005) rt.targetY = undefined;
      }
      scene.animated.forEach((o, i) => {
        o.rotation.z += 0.0015 + (i % 3) * 0.0006;
        if (o.type === 'Group') o.rotation.y += 0.004;
      });
      vrm.update(delta);
      renderer.render(scene.scene, camera);
    };
    tick();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', down);
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerup', up);
      canvas.removeEventListener('pointercancel', up);
      canvas.removeEventListener('wheel', wheel);
      window.removeEventListener('cc-zoom', zoomEvent);
      rt.scene?.dispose();
      renderer.dispose();
      runtime.current = null;
    };
  }, [interactive]);

  /* однократная загрузка настоящего VRM-ассета */
  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    loadVRM().then((vrm) => {
      const rt = runtime.current;
      if (cancelled || !rt) return;
      rt.vrm = vrm;
      const root = new THREE.Group();
      root.add(vrm.scene);               // VRM0 уже повёрнут на π вокруг Y — не трогаем его
      rt.root = root;
      setModelReady((v) => v + 1);
    }).catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, [ready]);

  /* фон, освещение и весь образ applied к модели */
  useEffect(() => {
    const rt = runtime.current;
    if (!rt?.vrm || !rt.root || !modelReady) return;
    const built = createScene(look, { sparkles: true });
    built.scene.add(rt.root!);
    rt.scene?.dispose();
    rt.scene = built;
    applyLook(rt.vrm, look);
  }, [look, modelReady]);

  /* предустановленные ракурсы */
  useEffect(() => {
    if (angle === undefined || !runtime.current) return;
    runtime.current.targetY = angle;
    runtime.current.velocity = 0;
  }, [angle]);

  return (
    <>
      <canvas ref={assignCanvas} className={className} style={{ display: 'block', width: '100%', height: '100%', touchAction: 'none' }} />
      {failed && <div className="gl-error">Модель не загрузилась 😢<br />нужен WebGL</div>}
    </>
  );
}

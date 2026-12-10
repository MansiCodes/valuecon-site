import { useEffect, useRef } from "react";
import * as THREE from "three";

type Props = {
  images: string[];
  /** Auto drift — lower = slower. Keep small (1–3). */
  speed?: number;
  /** mdw gap percent (10 → spacing 1.10). */
  gap?: number;
  /** mdw curve bend (15 = original). */
  curve?: number;
  className?: string;
};

function getWidth(gap: number) {
  return 1 + gap / 100;
}

function getPlaneWidth(el: HTMLElement, camera: THREE.PerspectiveCamera) {
  const vFov = (camera.fov * Math.PI) / 180;
  const height = 2 * Math.tan(vFov / 2) * camera.position.z;
  const aspect = el.clientWidth / el.clientHeight;
  const width = height * aspect;
  return el.clientWidth / width;
}

function loadTexture(loader: THREE.TextureLoader, src: string) {
  return new Promise<THREE.Texture>((resolve, reject) => {
    loader.load(src, resolve, undefined, reject);
  });
}

/**
 * Exact mdw-curved-slider math (gap/curve/shader/camera).
 * Only change: slow auto-drift + hover pause (no stacking).
 */
export function CurvedGallery({
  images,
  speed = 4,
  gap = 10,
  curve = 8,
  className = "",
}: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !images.length) return;

    let disposed = false;
    let raf = 0;
    let previousTime = 0;
    let dragging = false;
    let paused = false;
    let pointerId: number | null = null;
    let lastX = 0;

    const direction = -1;
    const spacing = getWidth(gap);
    // Taller frames (mdw was 1×1); mild curve still reads clearly
    const planeScaleX = 1.08;
    const planeScaleY = 1.48;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(70, 1, 0.1, 20);
    camera.position.z = 1.85;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    host.appendChild(renderer.domElement);

    const geometry = new THREE.PlaneGeometry(1, 1, 20, 20);
    const materials: THREE.ShaderMaterial[] = [];
    const textures: THREE.Texture[] = [];
    const planes: THREE.Mesh[] = [];
    let loopWidth = spacing;

    const vertexShader = /* glsl */ `
      uniform float curve;
      varying vec2 vertexUV;
      void main(){
        vertexUV = uv;
        vec3 newPosition = position;
        float distanceFromCenter = abs(modelMatrix*vec4(position, 1.0)).x;
        newPosition.y *= 1.0 + (curve/100.0)*pow(distanceFromCenter,2.0);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(newPosition, 1.0);
      }
    `;

    const fragmentShader = /* glsl */ `
      uniform sampler2D tex;
      varying vec2 vertexUV;
      void main(){
        gl_FragColor = texture2D(tex, vertexUV);
      }
    `;

    const resize = () => {
      const w = Math.max(host.clientWidth, 1);
      const h = Math.max(host.clientHeight, 1);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };

    const wrapPlanes = () => {
      const half = loopWidth / 2;
      for (const plane of planes) {
        if (plane.position.x > half) plane.position.x -= loopWidth;
        else if (plane.position.x < -half) plane.position.x += loopWidth;
      }
    };

    const shiftPlanes = (dx: number) => {
      if (!planes.length || Math.abs(dx) < 1e-8) return;
      for (const p of planes) p.position.x += dx;
      wrapPlanes();
    };

    // Pause only while the pointer is over the gallery
    const onPointerEnter = () => {
      paused = true;
    };
    const onPointerLeave = () => {
      paused = false;
      dragging = false;
      pointerId = null;
    };
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragging = true;
      paused = true;
      pointerId = e.pointerId;
      lastX = e.clientX;
      host.setPointerCapture(e.pointerId);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging || pointerId !== e.pointerId) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      shiftPlanes((dx / Math.max(host.clientWidth, 1)) * 3);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      dragging = false;
      pointerId = null;
      try {
        host.releasePointerCapture(e.pointerId);
      } catch {
        /* ok */
      }
      // Keep paused only if still hovering; otherwise resume motion
      paused = host.matches(":hover");
    };

    const animate = (now: number) => {
      if (disposed) return;
      const dt = Math.min(0.05, (now - previousTime) / 1000 || 0.016);
      previousTime = now;

      // Always drifting unless hovered / dragged
      if (!dragging && !paused && planes.length) {
        shiftPlanes(direction * speed * 0.00035 * (dt * 60));
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(animate);
    };

    resize();
    raf = requestAnimationFrame(animate);
    window.addEventListener("resize", resize);
    host.addEventListener("pointerenter", onPointerEnter);
    host.addEventListener("pointerleave", onPointerLeave);
    host.addEventListener("pointerdown", onPointerDown);
    host.addEventListener("pointermove", onPointerMove);
    host.addEventListener("pointerup", onPointerUp);
    host.addEventListener("pointercancel", onPointerUp);

    const boot = async () => {
      const loader = new THREE.TextureLoader();
      const loaded: THREE.Texture[] = [];
      for (const src of images) {
        try {
          const tex = await loadTexture(loader, src);
          if (disposed) {
            tex.dispose();
            return;
          }
          tex.colorSpace = THREE.SRGBColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          loaded.push(tex);
          textures.push(tex);
        } catch {
          /* skip */
        }
      }
      if (disposed || !loaded.length) return;

      resize();

      // Exact mdw fill math
      const planeSpace = getPlaneWidth(host, camera) * spacing;
      const totalImage = Math.ceil(host.clientWidth / planeSpace) + 1 + loaded.length;
      const initialOffset = Math.ceil(host.clientWidth / (2 * planeSpace) - 0.5);

      const allImages: THREE.Texture[] = [];
      for (let i = 0; i < totalImage; i++) {
        allImages.push(loaded[i % loaded.length]);
      }

      loopWidth = spacing * allImages.length;

      allImages.forEach((texture, i) => {
        const material = new THREE.ShaderMaterial({
          uniforms: {
            tex: { value: texture },
            curve: { value: curve },
          },
          vertexShader,
          fragmentShader,
        });
        materials.push(material);

        const mesh = new THREE.Mesh(geometry, material);
        mesh.frustumCulled = false;
        mesh.scale.set(planeScaleX, planeScaleY, 1);
        mesh.position.x = -1 * direction * (i - initialOffset) * spacing;
        planes.push(mesh);
        scene.add(mesh);
      });
    };

    void boot();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      host.removeEventListener("pointerenter", onPointerEnter);
      host.removeEventListener("pointerleave", onPointerLeave);
      host.removeEventListener("pointerdown", onPointerDown);
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerup", onPointerUp);
      host.removeEventListener("pointercancel", onPointerUp);
      for (const mesh of planes) scene.remove(mesh);
      for (const m of materials) m.dispose();
      geometry.dispose();
      for (const t of textures) t.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === host) {
        host.removeChild(renderer.domElement);
      }
    };
  }, [images, speed, gap, curve]);

  return (
    <div
      ref={hostRef}
      className={`curved-gallery ${className}`.trim()}
      role="img"
      aria-label="3D curved exhibition gallery"
    />
  );
}

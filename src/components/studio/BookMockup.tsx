import { useEffect, useRef, useState } from "react";
import { renderCover } from "@/lib/cover-renderer";
import type { Project } from "@/lib/store";
export function BookMockup({ project }: { project: Project }) {
  const ref = useRef<HTMLDivElement>(null); const [failed, setFailed] = useState(false);
  useEffect(() => {
    const host = ref.current; if (!host) return;
    let disposed = false; let cleanup = () => {};
    void Promise.all([import("three"), import("three/addons/controls/OrbitControls.js"), renderCover(project)]).then(([T, { OrbitControls }, canvas]) => {
      if (disposed) return;
      const scene = new T.Scene(); const camera = new T.PerspectiveCamera(35, host.clientWidth / host.clientHeight, 0.1, 100); camera.position.set(2.5, 0.7, 6);
      const renderer = new T.WebGLRenderer({ antialias: true, alpha: true }); renderer.setSize(host.clientWidth, host.clientHeight); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); host.appendChild(renderer.domElement);
      const texture = new T.CanvasTexture(canvas); texture.colorSpace = T.SRGBColorSpace;
      const probe = document.createElement("span"); probe.style.color = "var(--book-paper)"; host.appendChild(probe); const paper = getComputedStyle(probe).color; probe.style.color = "var(--cover-ink)"; const ink = getComputedStyle(probe).color; probe.remove();
      const materials = [new T.MeshStandardMaterial({ color: paper }), new T.MeshStandardMaterial({ color: ink }), new T.MeshStandardMaterial({ color: paper }), new T.MeshStandardMaterial({ color: paper }), new T.MeshStandardMaterial({ map: texture }), new T.MeshStandardMaterial({ color: ink })];
      const geometry = new T.BoxGeometry(2, 3, 0.22); const book = new T.Mesh(geometry, materials); scene.add(book);
      const ambient = new T.AmbientLight(paper, 2.5); scene.add(ambient); const light = new T.DirectionalLight(paper, 3); light.position.set(3, 5, 6); scene.add(light);
      const controls = new OrbitControls(camera, renderer.domElement); controls.enablePan = false; controls.minDistance = 4; controls.maxDistance = 9; controls.enableDamping = true;
      controls.autoRotate = !matchMedia("(prefers-reduced-motion: reduce)").matches; controls.autoRotateSpeed = 0.5;
      renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });
      const observer = new ResizeObserver(() => { camera.aspect = host.clientWidth / host.clientHeight; camera.updateProjectionMatrix(); renderer.setSize(host.clientWidth, host.clientHeight); }); observer.observe(host);
      cleanup = () => { observer.disconnect(); controls.dispose(); renderer.setAnimationLoop(null); renderer.dispose(); texture.dispose(); geometry.dispose(); materials.forEach(m => m.dispose()); renderer.domElement.remove(); };
    }).catch(() => { if (!disposed) setFailed(true); });
    return () => { disposed = true; cleanup(); };
  }, [project.title, project.subtitle, project.author, project.cover]);
  return <div ref={ref} className="h-[500px] w-full max-w-2xl" role="img" aria-label="Interactive 3D book preview">{failed && <p className="p-6 text-center text-muted-foreground">3D preview is unavailable on this device. Switch to flat cover.</p>}</div>;
}

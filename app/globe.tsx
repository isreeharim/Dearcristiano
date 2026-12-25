import { useEffect, useRef } from "react";
import * as T from "three";
import { feature } from "topojson-client";
import map from "world-atlas/land-110m.json";
import world from "./world.json";
export default function Globe({
  marks,
  choose,
}: {
  marks: string[];
  choose: (code: string) => void;
}) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
    } catch {
      el.innerText = "Use the country list to explore.";
      return;
    }
    const scene = new T.Scene(),
      camera = new T.PerspectiveCamera(40, 1, 0.1, 80);
    camera.position.z = 3.15;
    renderer.setSize(320, 320);
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    el.append(renderer.domElement);
    const canvas = document.createElement("canvas");
    canvas.width = 2048;
    canvas.height = 1024;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#13141a";
    ctx.fillRect(0, 0, 2048, 1024);
    const land: any = feature(map as any, map.objects.land as any);
    ctx.fillStyle = "#b09564";
    for (const poly of land.features[0].geometry.coordinates) {
      ctx.beginPath();
      for (const ring of poly) {
        ring.forEach(([lon, lat]: number[], i: number) =>
          ctx[i ? "lineTo" : "moveTo"](
            ((lon + 180) / 360) * 2048,
            ((90 - lat) / 180) * 1024,
          ),
        );
        ctx.closePath();
      }
      ctx.fill("evenodd");
    }
    ctx.fillStyle = "#07070777";
    for (let i = 0; i < 2048; i += 8) {
      ctx.fillRect(i, 0, 2, 1024);
      ctx.fillRect(0, i, 2048, 2);
    }
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    const sphere = new T.Mesh(
      new T.SphereGeometry(1, 80, 64),
      new T.MeshStandardMaterial({ map: texture }),
    );
    scene.add(sphere, new T.AmbientLight(0xffffff, 0.65));
    const light = new T.DirectionalLight(0xffffff, 3);
    light.position.set(-3, 4, 4);
    scene.add(light);
    const dot = new T.SphereGeometry(0.034, 12, 12),
      red = new T.MeshBasicMaterial({ color: 0xff152b });
    marks.forEach((code) => {
      const point = world[code as keyof typeof world];
      if (!point) return;
      const mesh = new T.Mesh(dot, red);
      mesh.name = code;
      mesh.position.setFromSphericalCoords(
        1.01,
        ((90 - point[1]) * Math.PI) / 180,
        ((point[0] + 90) * Math.PI) / 180,
      );
      sphere.add(mesh);
    });
    sphere.rotation.order = "YXZ";
    sphere.rotation.y = -Math.PI / 2;
    let dragging = false,
      x = 0,
      y = 0,
      moved = 0,
      frame = 0;
    const draw = () => renderer.render(scene, camera);
    el.onpointerdown = (e) => {
      dragging = true;
      x = e.clientX;
      y = e.clientY;
      moved = 0;
      el.setPointerCapture(e.pointerId);
    };
    el.onpointermove = (e) => {
      if (!dragging) return;
      moved += Math.abs(e.clientX - x) + Math.abs(e.clientY - y);
      sphere.rotation.y += (e.clientX - x) * 0.012;
      sphere.rotation.x = Math.max(
        -1.5,
        Math.min(1.5, sphere.rotation.x + (e.clientY - y) * 0.01),
      );
      x = e.clientX;
      y = e.clientY;
      draw();
    };
    el.onpointerup = (e) => {
      dragging = false;
      if (moved > 4) return;
      const r = el.getBoundingClientRect(),
        ray = new T.Raycaster();
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - r.left) / r.width) * 2 - 1,
          1 - (2 * (e.clientY - r.top)) / r.height,
        ),
        camera,
      );
      const code = ray.intersectObject(sphere, true)[0]?.object.name;
      if (code) choose(code);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      el.onpointerdown = el.onpointermove = el.onpointerup = null;
      renderer.domElement.remove();
      sphere.geometry.dispose();
      sphere.material.dispose();
      dot.dispose();
      red.dispose();
      texture.dispose();
      renderer.dispose();
    };
  }, [marks.join()]);
  return (
    <div
      ref={root}
      className="earth"
      aria-label="Drag to rotate the globe or use the country list below"
    />
  );
}

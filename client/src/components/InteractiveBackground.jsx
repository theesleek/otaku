import { useEffect, useMemo, useRef } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  WebGLRenderer,
} from "three";

const basePalette = {
  horror: "#7f1d1d",
  romance: "#f472b6",
  action: "#ef4444",
  comedy: "#fbbf24",
  drama: "#818cf8",
  fantasy: "#22d3ee",
  sciFi: "#38bdf8",
  mystery: "#a78bfa",
  sliceOfLife: "#34d399",
  default: "#94a3b8",
};

const normalizeGenre = (genre = "") => {
  const value = genre.toLowerCase();
  if (value.includes("horror")) return "horror";
  if (value.includes("romance")) return "romance";
  if (value.includes("action")) return "action";
  if (value.includes("comedy")) return "comedy";
  if (value.includes("drama")) return "drama";
  if (value.includes("fantasy")) return "fantasy";
  if (value.includes("sci-fi") || value.includes("science")) return "sciFi";
  if (value.includes("mystery")) return "mystery";
  if (value.includes("slice")) return "sliceOfLife";
  return "default";
};

const getTimeTone = () => {
  const hour = new Date().getHours();
  if (hour >= 19 || hour < 5) return 0.75;
  if (hour >= 5 && hour < 11) return 1.15;
  return 1;
};

const InteractiveBackground = ({ selectedGenre }) => {
  const mountRef = useRef(null);
  const themeKey = useMemo(() => normalizeGenre(selectedGenre), [selectedGenre]);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return undefined;

    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    const scene = new Scene();
    const camera = new PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 45;

    const renderer = new WebGLRenderer({ antialias: false, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(window.innerWidth, window.innerHeight);
    mount.appendChild(renderer.domElement);

    const particleCount = prefersReducedMotion ? 0 : isMobile ? 70 : 170;
    const positions = new Float32Array(particleCount * 3);
    const speeds = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i += 1) {
      const idx = i * 3;
      positions[idx] = (Math.random() - 0.5) * 140;
      positions[idx + 1] = (Math.random() - 0.5) * 90;
      positions[idx + 2] = (Math.random() - 0.5) * 100;
      speeds[i] = 0.02 + Math.random() * 0.06;
    }

    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(positions, 3));
    const material = new PointsMaterial({
      color: new Color(basePalette.default),
      size: isMobile ? 0.55 : 0.75,
      transparent: true,
      opacity: 0.65,
    });
    const points = new Points(geometry, material);
    scene.add(points);

    let mouseX = 0;
    let mouseY = 0;
    const onMouseMove = (event) => {
      mouseX = (event.clientX / window.innerWidth) * 2 - 1;
      mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
    };

    const onResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("resize", onResize);

    let targetColor = new Color(basePalette[themeKey]);
    let frameId = null;
    const tick = () => {
      if (!prefersReducedMotion && particleCount > 0) {
        const pos = geometry.attributes.position.array;
        for (let i = 0; i < particleCount; i += 1) {
          const idx = i * 3 + 1;
          pos[idx] += speeds[i];
          if (pos[idx] > 48) pos[idx] = -48;
        }
        geometry.attributes.position.needsUpdate = true;
      }

      targetColor = new Color(basePalette[normalizeGenre(selectedGenre)]);
      material.color.lerp(targetColor, 0.03);
      material.opacity = 0.45 * getTimeTone();
      camera.position.x += (mouseX * 2 - camera.position.x) * 0.03;
      camera.position.y += (mouseY * 1.2 - camera.position.y) * 0.03;
      camera.lookAt(scene.position);
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);

    return () => {
      if (frameId) cancelAnimationFrame(frameId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("resize", onResize);
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      mount.removeChild(renderer.domElement);
    };
  }, [selectedGenre, themeKey]);

  return <div ref={mountRef} className="pointer-events-none fixed inset-0 -z-10" aria-hidden="true" />;
};

export default InteractiveBackground;

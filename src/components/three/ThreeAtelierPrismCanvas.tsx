'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const PLEATED_RIBBON_VERTEX = `
  uniform float uTime;
  uniform float uOffset;
  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying vec3 vViewDir;
  varying float vCrest;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Couture pleated S-curve drape + fine vertical fabric pleating
    float pleat = sin(pos.x * 5.2 + uTime * 0.85 + uOffset) * 0.095;
    float sCurve = sin(pos.x * 1.15 - uTime * 0.65 + uOffset) * 0.55;
    float twist = sin(pos.x * 0.75 + uTime * 0.4) * pos.y * 0.52;

    pos.z += pleat + sCurve + twist;
    pos.y += cos(pos.x * 1.3 + uTime * 0.7 + uOffset) * 0.18;

    float dx = 5.2 * cos(pos.x * 5.2 + uTime * 0.85 + uOffset) * 0.095
             + 1.15 * cos(pos.x * 1.15 - uTime * 0.65 + uOffset) * 0.55;
    float dy = sin(pos.x * 0.75 + uTime * 0.4) * 0.52;

    vec3 n = normalize(normalMatrix * normalize(vec3(-dx, -dy, 1.0)));
    vNormalDir = n;
    vCrest = pleat * 3.0 + sCurve * 0.5;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    vViewDir = normalize(-mvPos.xyz);
    gl_Position = projectionMatrix * mvPos;
  }
`;

const PLEATED_RIBBON_FRAGMENT = `
  uniform float uTime;
  uniform float uMode;
  varying vec2 vUv;
  varying vec3 vNormalDir;
  varying vec3 vViewDir;
  varying float vCrest;

  void main() {
    vec3 lavender = vec3(0.955, 0.935, 0.988); // Soft Lavender highlight
    vec3 powder   = vec3(0.435, 0.655, 0.824); // Saturated Powder Blue
    vec3 cerulean = vec3(0.165, 0.345, 0.502); // Deep Slate Powder fold depth
    vec3 peach    = vec3(0.941, 0.573, 0.431); // Rich Warm Sunset Peach
    vec3 coral    = vec3(0.765, 0.310, 0.180); // Deep Coral Sunset rim

    vec3 n = normalize(vNormalDir);
    vec3 v = normalize(vViewDir);
    float fresnel = pow(1.0 - max(dot(abs(n), v), 0.0), 1.9);

    vec3 keyLight = normalize(vec3(0.45, 0.82, 0.6));
    float diff = dot(n, keyLight) * 0.5 + 0.5;

    float fold = smoothstep(-0.35, 0.45, vCrest);
    vec3 primaryTone = uMode < 0.5
      ? mix(cerulean, mix(powder, lavender, 0.55), diff * 0.72 + fold * 0.28)
      : mix(coral, mix(peach, lavender, 0.45), diff * 0.68 + fold * 0.32);

    vec3 accentRim = uMode < 0.5
      ? mix(peach, coral, fresnel * 0.5)
      : mix(powder, cerulean, fresnel * 0.55);

    vec3 finalCol = mix(primaryTone, accentRim, clamp(fresnel * 0.76 + (1.0 - vUv.y) * 0.16, 0.0, 0.82));
    float edgeMask = smoothstep(0.0, 0.12, vUv.x) * smoothstep(1.0, 0.88, vUv.x)
                   * smoothstep(0.0, 0.15, vUv.y) * smoothstep(1.0, 0.85, vUv.y);

    gl_FragColor = vec4(finalCol, 0.96 * edgeMask);
  }
`;

/**
 * ThreeAtelierPrismCanvas — Sculpted dual-ribbon pleated silk fabric weave
 * representing AV Brothers textile drapery in Powder Blue, Soft Lavender White, and Warm Sunset Peach.
 */
export function ThreeAtelierPrismCanvas({ className = '' }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setFallback(true);
      return;
    }

    let renderer: THREE.WebGLRenderer | null = null;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setFallback(true);
      return;
    }

    const w = container.clientWidth || 380;
    const h = container.clientHeight || 320;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallback(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, w / h, 0.1, 50);
    camera.position.set(0, 0.1, 4.9);

    const group = new THREE.Group();
    scene.add(group);

    const ribbonGeo = new THREE.PlaneGeometry(4.4, 1.55, 96, 36);

    const powderUniforms = { uTime: { value: 0 }, uOffset: { value: 0 }, uMode: { value: 0 } };
    const powderMat = new THREE.ShaderMaterial({
      vertexShader: PLEATED_RIBBON_VERTEX,
      fragmentShader: PLEATED_RIBBON_FRAGMENT,
      uniforms: powderUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const powderRibbon = new THREE.Mesh(ribbonGeo, powderMat);
    powderRibbon.position.set(0, 0.25, 0);
    powderRibbon.rotation.set(-0.28, 0.12, -0.14);
    group.add(powderRibbon);

    const peachUniforms = { uTime: { value: 0 }, uOffset: { value: 2.1 }, uMode: { value: 1 } };
    const peachMat = new THREE.ShaderMaterial({
      vertexShader: PLEATED_RIBBON_VERTEX,
      fragmentShader: PLEATED_RIBBON_FRAGMENT,
      uniforms: peachUniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const peachRibbon = new THREE.Mesh(ribbonGeo, peachMat);
    peachRibbon.position.set(0.15, -0.35, -0.35);
    peachRibbon.rotation.set(-0.34, -0.18, 0.18);
    group.add(peachRibbon);

    const pointer = new THREE.Vector2(0, 0);
    const smoothed = new THREE.Vector2(0, 0);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      const ny = Math.max(-1, Math.min(1, -(((e.clientY - rect.top) / rect.height) * 2 - 1)));
      pointer.set(nx, ny);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const resizeObs = new ResizeObserver(() => {
      if (!container || !renderer) return;
      const cw = container.clientWidth;
      const ch = container.clientHeight;
      if (cw === 0 || ch === 0) return;
      camera.aspect = cw / ch;
      camera.updateProjectionMatrix();
      renderer.setSize(cw, ch);
    });
    resizeObs.observe(container);

    let inView = true;
    const visObs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.05 },
    );
    visObs.observe(container);

    let rafId = 0;
    const startMs = performance.now();

    const loop = () => {
      rafId = requestAnimationFrame(loop);
      if (!inView) return;
      const t = (performance.now() - startMs) * 0.001;
      smoothed.lerp(pointer, 0.045);
      powderUniforms.uTime.value = t;
      peachUniforms.uTime.value = t;

      group.rotation.y = smoothed.x * 0.22 + Math.sin(t * 0.25) * 0.08;
      group.rotation.x = smoothed.y * 0.14;
      renderer?.render(scene, camera);
    };
    loop();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      resizeObs.disconnect();
      visObs.disconnect();
      renderer?.domElement.removeEventListener('webglcontextlost', onContextLost);
      ribbonGeo.dispose();
      powderMat.dispose();
      peachMat.dispose();
      if (renderer) {
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        renderer.dispose();
      }
    };
  }, []);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none rounded-3xl av-pastel-gradient opacity-75 blur-xl ${className}`}
      />
    );
  }

  return <div ref={containerRef} aria-hidden="true" className={`pointer-events-none select-none ${className}`} />;
}

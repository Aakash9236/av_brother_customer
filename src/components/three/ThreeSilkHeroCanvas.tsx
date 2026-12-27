'use client';

import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const SILK_VERTEX_SHADER = `
  uniform float uTime;
  uniform vec2 uMouse;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormalDir;
  varying float vFresnel;

  void main() {
    vUv = uv;
    vec3 pos = position;

    // Multi-layered couture silk folds
    float wave1 = sin(pos.x * 0.68 + uTime * 0.55) * cos(pos.y * 0.52 + uTime * 0.38) * 0.48;
    float wave2 = sin(pos.x * 1.35 - pos.y * 0.9 + uTime * 0.85) * 0.18;
    float wave3 = cos(pos.y * 1.7 + uTime * 0.62) * 0.11;

    // Interactive pointer ripple across the fabric
    vec2 pointerWorld = vec2(uMouse.x * 4.5, uMouse.y * 2.8);
    float dist = distance(pos.xy, pointerWorld);
    float pointerRipple = sin(dist * 1.8 - uTime * 2.4) * exp(-dist * 0.35) * 0.32;

    float elevation = wave1 + wave2 + wave3 + pointerRipple;
    pos.z += elevation;

    // Approximate surface normal analytically for smooth lighting
    float dx = 0.68 * cos(pos.x * 0.68 + uTime * 0.55) * cos(pos.y * 0.52 + uTime * 0.38) * 0.48
             + 1.35 * cos(pos.x * 1.35 - pos.y * 0.9 + uTime * 0.85) * 0.18;
    float dy = -0.52 * sin(pos.x * 0.68 + uTime * 0.55) * sin(pos.y * 0.52 + uTime * 0.38) * 0.48
             - 0.9 * cos(pos.x * 1.35 - pos.y * 0.9 + uTime * 0.85) * 0.18
             - 1.7 * sin(pos.y * 1.7 + uTime * 0.62) * 0.11;

    vec3 transformedNormal = normalize(normalMatrix * normalize(vec3(-dx, -dy, 1.0)));
    vNormalDir = transformedNormal;
    vElevation = elevation;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    vec3 viewDir = normalize(-mvPosition.xyz);
    vFresnel = pow(1.0 - max(dot(viewDir, transformedNormal), 0.0), 2.3);

    gl_Position = projectionMatrix * mvPosition;
  }
`;

const SILK_FRAGMENT_SHADER = `
  uniform float uTime;
  varying vec2 vUv;
  varying float vElevation;
  varying vec3 vNormalDir;
  varying float vFresnel;

  void main() {
    // Palette: Soft Lavender White, Powder Blue, Warm Sunset Peach
    vec3 lavenderWhite = vec3(0.968, 0.953, 0.992); // #F7F3FD
    vec3 powderBlue    = vec3(0.616, 0.773, 0.886); // #9DC5E2
    vec3 deepPowder    = vec3(0.320, 0.498, 0.640); // #527FA3
    vec3 sunsetPeach   = vec3(0.957, 0.678, 0.557); // #F4AD8E
    vec3 warmCoral     = vec3(0.902, 0.518, 0.396); // #E68465

    // Directional light sweeping like golden hour sunset over powder sky
    vec3 lightDir = normalize(vec3(0.55 + sin(uTime * 0.25) * 0.15, 0.72, 0.65));
    float diffuse = dot(normalize(vNormalDir), lightDir) * 0.5 + 0.5;

    // Blend powder blue in valleys and lavender white across peaks
    float foldBlend = smoothstep(-0.45, 0.55, vElevation);
    vec3 baseColor = mix(powderBlue, lavenderWhite, foldBlend);

    // Add gentle cerulean-powder depth on lower-left diagonal
    float diag = smoothstep(0.0, 1.0, vUv.x * 0.65 + (1.0 - vUv.y) * 0.35);
    baseColor = mix(baseColor, mix(deepPowder, powderBlue, 0.62), (1.0 - diffuse) * 0.42 * (1.0 - foldBlend));

    // Iridescent Warm Sunset Peach rim sheen & crest highlights
    float peachZone = smoothstep(0.32, 0.96, vUv.x * 0.62 + vUv.y * 0.38);
    float sheen = pow(diffuse, 3.0) * 0.45 + vFresnel * 0.72;
    vec3 peachSheen = mix(sunsetPeach, warmCoral, vFresnel * 0.45);
    vec3 finalColor = mix(baseColor, peachSheen, clamp(sheen * (0.48 + peachZone * 0.52), 0.0, 0.78));

    // Subtle specular pearl gleam
    finalColor += lavenderWhite * pow(diffuse, 8.0) * 0.18;

    // Edge vignette alpha fade into surrounding Soft Lavender White section
    float edgeFade = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x)
                   * smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
    float alpha = 0.88 * edgeFade * (0.75 + 0.25 * diag);

    gl_FragColor = vec4(finalColor, alpha);
  }
`;

function createSoftParticleTexture() {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.65)');
  grad.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

export function ThreeSilkHeroCanvas({ className = '' }: { className?: string }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [fallbackMode, setFallbackMode] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) {
      setFallbackMode(true);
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
      setFallbackMode(true);
      return;
    }

    const width = container.clientWidth || 1200;
    const height = container.clientHeight || 720;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setFallbackMode(true);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, -0.25, 5.2);

    const mouseTarget = new THREE.Vector2(0.15, 0.08);
    const mouseCurrent = new THREE.Vector2(0.15, 0.08);

    const uniforms = {
      uTime: { value: 0 },
      uMouse: { value: mouseCurrent },
    };

    const silkGeo = new THREE.PlaneGeometry(14, 9.5, 110, 72);
    const silkMat = new THREE.ShaderMaterial({
      vertexShader: SILK_VERTEX_SHADER,
      fragmentShader: SILK_FRAGMENT_SHADER,
      uniforms,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const silkMesh = new THREE.Mesh(silkGeo, silkMat);
    silkMesh.rotation.set(-0.42, -0.14, 0.12);
    silkMesh.position.set(0.35, -0.1, -0.6);
    scene.add(silkMesh);

    // Floating iridescent motes in Powder Blue, Soft Lavender White, and Warm Sunset Peach
    const particleCount = 85;
    const pPositions = new Float32Array(particleCount * 3);
    const pBaseY = new Float32Array(particleCount);
    const pColors = new Float32Array(particleCount * 3);
    const pSeeds = new Float32Array(particleCount);
    const palette = [
      new THREE.Color('#9DC5E2'),
      new THREE.Color('#F4AD8E'),
      new THREE.Color('#F6F3FC'),
    ];

    for (let i = 0; i < particleCount; i++) {
      const y = (Math.random() - 0.5) * 6.5;
      pPositions[i * 3] = (Math.random() - 0.5) * 11;
      pPositions[i * 3 + 1] = y;
      pPositions[i * 3 + 2] = (Math.random() - 0.3) * 2.5;
      pBaseY[i] = y;
      pSeeds[i] = Math.random() * Math.PI * 2;
      const col = palette[i % palette.length]!;
      pColors[i * 3] = col.r;
      pColors[i * 3 + 1] = col.g;
      pColors[i * 3 + 2] = col.b;
    }

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(pPositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(pColors, 3));
    const spriteTex = createSoftParticleTexture();
    const particleMat = new THREE.PointsMaterial({
      size: 0.18,
      map: spriteTex ?? undefined,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.NormalBlending,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
      mouseTarget.set(nx, ny);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      if (!container || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      if (w === 0 || h === 0) return;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    let inView = true;
    const visObs = new IntersectionObserver(
      (entries) => {
        inView = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.02 },
    );
    visObs.observe(container);

    let rafId = 0;
    const startMs = performance.now();

    const renderFrame = (elapsed: number) => {
      mouseCurrent.lerp(mouseTarget, 0.045);
      uniforms.uTime.value = elapsed;

      silkMesh.rotation.y = -0.14 + mouseCurrent.x * 0.08;
      silkMesh.rotation.x = -0.42 + mouseCurrent.y * 0.06;

      const posAttr = particleGeo.getAttribute('position') as THREE.BufferAttribute;
      for (let i = 0; i < particleCount; i++) {
        const seed = pSeeds[i]!;
        const originY = pBaseY[i]!;
        posAttr.setY(i, originY + Math.sin(elapsed * 0.6 + seed) * 0.14);
      }
      posAttr.needsUpdate = true;
      particles.rotation.y = Math.sin(elapsed * 0.08) * 0.08 + mouseCurrent.x * 0.05;

      renderer?.render(scene, camera);
    };

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      if (!inView) return;
      renderFrame((performance.now() - startMs) * 0.001);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      resizeObs.disconnect();
      visObs.disconnect();
      renderer?.domElement.removeEventListener('webglcontextlost', onContextLost);
      silkGeo.dispose();
      silkMat.dispose();
      particleGeo.dispose();
      particleMat.dispose();
      spriteTex?.dispose();
      if (renderer) {
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
        renderer.dispose();
      }
    };
  }, []);

  if (fallbackMode) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none av-aurora-band ${className}`}
      />
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}

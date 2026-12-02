import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LandingScrollState } from '@/components/landing/Landing3DStage';
import type { ThemeMode } from '@/types';

interface SceneProps {
  theme: ThemeMode;
  lowPower: boolean;
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollRef: React.MutableRefObject<LandingScrollState>;
  chapterRef: React.MutableRefObject<number>;
}

const TEX_SIZE = 1024;
const C = TEX_SIZE / 2;

function finalizeTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number
) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const x = cx + Math.cos(ang) * r;
    const y = cy + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
}

/** Layer 1 (Front): Astrolabe degree ticks, compass diamonds & 8 Moon Phases */
function createCompassMoonDisc(ink: string, gold: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_SIZE;
  canvas.height = TEX_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return finalizeTexture(canvas);

  ctx.clearRect(0, 0, TEX_SIZE, TEX_SIZE);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(C, C, 480, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(C, C, 464, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(C, C, 434, 0, Math.PI * 2);
  ctx.stroke();

  // 180 precision ticks
  for (let i = 0; i < 180; i++) {
    const ang = (i * 2 * Math.PI) / 180;
    const isMajor = i % 15 === 0;
    const isMid = i % 5 === 0;
    const r0 = 464;
    const r1 = isMajor ? 440 : isMid ? 449 : 457;
    ctx.strokeStyle = isMajor ? gold : ink;
    ctx.lineWidth = isMajor ? 2.4 : 1.1;
    ctx.beginPath();
    ctx.moveTo(C + Math.cos(ang) * r0, C + Math.sin(ang) * r0);
    ctx.lineTo(C + Math.cos(ang) * r1, C + Math.sin(ang) * r1);
    ctx.stroke();
  }

  // 8 Moon Phase medallions around perimeter
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const mx = C + Math.cos(ang) * 402;
    const my = C + Math.sin(ang) * 402;

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(ang + Math.PI / 2);

    ctx.strokeStyle = gold;
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = gold;
    if (i === 0) {
      // Full moon
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (i === 4) {
      // New moon ring + star
      ctx.fillStyle = ink;
      drawFourPointStar(ctx, 0, 0, 11, 3.2);
    } else if (i % 2 === 1) {
      // Crescent phase
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(i < 4 ? -6 : 6, -2, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    } else {
      // Half moon
      ctx.beginPath();
      ctx.arc(0, 0, 12, -Math.PI / 2, Math.PI / 2, i > 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  return finalizeTexture(canvas);
}

/** Layer 2: Japanese Calligraphy & Rune Inscription Band */
function createCalligraphyRunesDisc(ink: string, gold: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_SIZE;
  canvas.height = TEX_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return finalizeTexture(canvas);

  ctx.clearRect(0, 0, TEX_SIZE, TEX_SIZE);

  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(C, C, 386, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = gold;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(C, C, 336, 0, Math.PI * 2);
  ctx.stroke();

  // Curved Japanese text inscription around radius 360
  const phrase = '✦ 白音ミカ · 星雪の序章 · 月詠の旋律 · ✦ 白音ミカ · 星雪の序章 · ';
  const chars = Array.from(phrase);
  const step = (Math.PI * 2) / chars.length;

  ctx.font = '600 22px "Shippori Mincho", "Hiragino Mincho ProN", serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const ang = i * step - Math.PI / 2;
    const tx = C + Math.cos(ang) * 361;
    const ty = C + Math.sin(ang) * 361;

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(ang + Math.PI / 2);
    ctx.fillStyle = ch === '✦' ? gold : ink;
    ctx.fillText(ch, 0, 0);
    ctx.restore();
  }

  return finalizeTexture(canvas);
}

/** Layer 3: Sacred Geometric Mandala (Octagram + Hexagram + Star Nodes) */
function createMandalaDisc(ink: string, gold: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_SIZE;
  canvas.height = TEX_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return finalizeTexture(canvas);

  ctx.clearRect(0, 0, TEX_SIZE, TEX_SIZE);

  const rSquare = 328;
  // Rotated dual squares (Octagram)
  for (let s = 0; s < 2; s++) {
    ctx.save();
    ctx.translate(C, C);
    ctx.rotate((s * Math.PI) / 4);
    ctx.strokeStyle = s === 0 ? gold : ink;
    ctx.lineWidth = s === 0 ? 2.2 : 1.5;
    const side = rSquare * Math.SQRT2;
    ctx.strokeRect(-side / 2, -side / 2, side, side);
    ctx.restore();
  }

  // Dual interlocking equilateral triangles
  const rTri = 304;
  for (let t = 0; t < 2; t++) {
    ctx.strokeStyle = t === 0 ? ink : gold;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    for (let k = 0; k < 3; k++) {
      const ang = (k * Math.PI * 2) / 3 + (t === 0 ? -Math.PI / 2 : Math.PI / 2);
      const x = C + Math.cos(ang) * rTri;
      const y = C + Math.sin(ang) * rTri;
      if (k === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
  }

  // Vertex Star Nodes at Octagram corners
  ctx.fillStyle = gold;
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    drawFourPointStar(ctx, C + Math.cos(ang) * rSquare, C + Math.sin(ang) * rSquare, 14, 4);
  }

  ctx.strokeStyle = gold;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(C, C, 232, 0, Math.PI * 2);
  ctx.stroke();

  return finalizeTexture(canvas);
}

/** Layer 4: Inner Astrolabe Meridian Spokes & Dashed Constellation Arcs */
function createAstrolabeInnerDisc(ink: string, gold: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_SIZE;
  canvas.height = TEX_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return finalizeTexture(canvas);

  ctx.clearRect(0, 0, TEX_SIZE, TEX_SIZE);

  // Dashed orbital track
  ctx.save();
  ctx.setLineDash([7, 10]);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(C, C, 265, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // 12 radial celestial spokes
  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI) / 6;
    ctx.strokeStyle = i % 3 === 0 ? gold : ink;
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 1.0;
    ctx.beginPath();
    ctx.moveTo(C + Math.cos(ang) * 90, C + Math.sin(ang) * 90);
    ctx.lineTo(C + Math.cos(ang) * 265, C + Math.sin(ang) * 265);
    ctx.stroke();
  }

  // Nested eccentric planetary orbits
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(C + 34, C - 22, 165, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = gold;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(C - 30, C + 26, 145, 0, Math.PI * 2);
  ctx.stroke();

  // Central Star Emblem
  ctx.fillStyle = gold;
  drawFourPointStar(ctx, C, C, 78, 18);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(C, C, 92, 0, Math.PI * 2);
  ctx.stroke();

  return finalizeTexture(canvas);
}

/** Layer 5 (Rear): Radiant Starburst Rays & Golden Aura Pulse Ring */
function createSolarBurstDisc(gold: string, softGlow: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = TEX_SIZE;
  canvas.height = TEX_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return finalizeTexture(canvas);

  ctx.clearRect(0, 0, TEX_SIZE, TEX_SIZE);

  const grad = ctx.createRadialGradient(C, C, 30, C, C, 470);
  grad.addColorStop(0, softGlow);
  grad.addColorStop(0.55, 'rgba(247,228,164,0.08)');
  grad.addColorStop(1, 'rgba(247,228,164,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(C, C, 470, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 24; i++) {
    const ang = (i * Math.PI) / 12;
    const len = i % 2 === 0 ? 450 : 340;
    ctx.strokeStyle = gold;
    ctx.lineWidth = i % 2 === 0 ? 1.6 : 0.9;
    ctx.beginPath();
    ctx.moveTo(C + Math.cos(ang) * 110, C + Math.sin(ang) * 110);
    ctx.lineTo(C + Math.cos(ang) * len, C + Math.sin(ang) * len);
    ctx.stroke();
  }

  return finalizeTexture(canvas);
}

function createAuraPulseTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const c = 256;
    const grad = ctx.createRadialGradient(c, c, 150, c, c, 246);
    grad.addColorStop(0, 'rgba(247,228,164,0)');
    grad.addColorStop(0.45, 'rgba(247,228,164,0.85)');
    grad.addColorStop(0.75, 'rgba(247,228,164,0.35)');
    grad.addColorStop(1, 'rgba(247,228,164,0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(c, c, 248, 0, Math.PI * 2);
    ctx.fill();
  }
  return finalizeTexture(canvas);
}

function createStarSpriteTexture(color: string, glowColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 26);
    grad.addColorStop(0, glowColor);
    grad.addColorStop(1, 'rgba(247,228,164,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);
    ctx.fillStyle = color;
    drawFourPointStar(ctx, 32, 32, 22, 4.5);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const MagicCircleScene: React.FC<SceneProps> = ({
  theme,
  lowPower,
  reducedMotion,
  pointerRef,
  scrollRef,
  chapterRef,
}) => {
  const circleGroupRef = useRef<THREE.Group>(null);
  const discRefs = useRef<Array<THREE.Mesh | null>>([]);
  const pulseMeshRef = useRef<THREE.Mesh>(null);
  const starsRef = useRef<THREE.Points>(null);

  const prevChapterRef = useRef<number>(chapterRef.current);
  const snapAngleRef = useRef<number>(0);
  const targetSnapAngleRef = useRef<number>(0);
  const auraPulseRef = useRef<number>(0);
  const smoothScrollRef = useRef<number>(0);

  const isLight = theme === 'light';

  const { discs, auraTex, starTex } = useMemo(() => {
    const ink = isLight ? 'rgba(32,42,86,0.68)' : 'rgba(240,245,255,0.72)';
    const gold = isLight ? '#C99B2C' : '#F7E4A4';
    const softGlow = isLight ? 'rgba(247,228,164,0.42)' : 'rgba(247,228,164,0.34)';

    return {
      discs: [
        {
          tex: createCompassMoonDisc(ink, gold),
          size: 5.05,
          z: -1.5,
          speed: 0.055,
          parallax: 0.16,
          opacity: isLight ? 0.68 : 0.78,
        },
        {
          tex: createCalligraphyRunesDisc(ink, gold),
          size: 4.55,
          z: -2.25,
          speed: -0.085,
          parallax: 0.34,
          opacity: isLight ? 0.62 : 0.72,
        },
        {
          tex: createMandalaDisc(ink, gold),
          size: 4.15,
          z: -3.0,
          speed: 0.072,
          parallax: 0.54,
          opacity: isLight ? 0.52 : 0.64,
        },
        {
          tex: createAstrolabeInnerDisc(ink, gold),
          size: 3.7,
          z: -3.75,
          speed: -0.105,
          parallax: 0.76,
          opacity: isLight ? 0.46 : 0.58,
        },
        {
          tex: createSolarBurstDisc(gold, softGlow),
          size: 5.4,
          z: -4.5,
          speed: 0.038,
          parallax: 0.98,
          opacity: isLight ? 0.55 : 0.62,
        },
      ],
      auraTex: createAuraPulseTexture(),
      starTex: createStarSpriteTexture(
        isLight ? '#202A56' : '#F7E4A4',
        isLight ? 'rgba(247,228,164,0.7)' : 'rgba(247,228,164,0.92)'
      ),
    };
  }, [isLight]);

  useEffect(() => {
    return () => {
      discs.forEach((d) => d.tex.dispose());
      auraTex.dispose();
      starTex.dispose();
    };
  }, [discs, auraTex, starTex]);

  const starCount = lowPower ? 45 : 95;
  const { starPos, starSpeeds } = useMemo(() => {
    const pos = new Float32Array(starCount * 3);
    const spd = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = -2.2 - Math.random() * 3.5;
      spd[i] = 0.05 + Math.random() * 0.09;
    }
    return { starPos: pos, starSpeeds: spd };
  }, [starCount]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const px = reducedMotion ? 0 : pointerRef.current.x;
    const py = reducedMotion ? 0 : pointerRef.current.y;
    const ch = chapterRef.current;

    smoothScrollRef.current = THREE.MathUtils.lerp(
      smoothScrollRef.current,
      scrollRef.current.progress,
      0.07
    );
    const sp = smoothScrollRef.current;

    // Trigger Lock-Click snap rotation & Golden Aura Pulse on chapter / character change
    if (ch !== prevChapterRef.current) {
      prevChapterRef.current = ch;
      targetSnapAngleRef.current += Math.PI / 3;
      auraPulseRef.current = 1.0;
    }

    snapAngleRef.current = THREE.MathUtils.lerp(
      snapAngleRef.current,
      targetSnapAngleRef.current,
      0.14
    );

    if (auraPulseRef.current > 0.005) {
      auraPulseRef.current = Math.max(0, auraPulseRef.current - dt * 1.45);
    }

    // Position Magic Circle rig cleanly behind the Name/Intro column (right side on desktop, lower title on mobile)
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 768;
    const anchorX = isNarrow ? 0 : 1.72;
    const anchorY = isNarrow ? -0.78 : 0.06;

    if (circleGroupRef.current) {
      circleGroupRef.current.position.x = THREE.MathUtils.lerp(
        circleGroupRef.current.position.x,
        anchorX + px * 0.14,
        0.08
      );
      circleGroupRef.current.position.y = THREE.MathUtils.lerp(
        circleGroupRef.current.position.y,
        anchorY + py * 0.1,
        0.08
      );
      circleGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        circleGroupRef.current.rotation.y,
        px * 0.32,
        0.07
      );
      circleGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        circleGroupRef.current.rotation.x,
        -py * 0.24,
        0.07
      );
    }

    // Deep Z-axis Parallax + Counter-Rotating Layers
    for (let i = 0; i < discs.length; i++) {
      const mesh = discRefs.current[i];
      if (!mesh) continue;
      const spec = discs[i];
      const baseSpin = reducedMotion ? 0 : t * spec.speed;
      const dir = spec.speed >= 0 ? 1 : -1;
      const scrollSpin = sp * 0.6 * dir;

      mesh.rotation.z = baseSpin + snapAngleRef.current * dir + scrollSpin;
      mesh.position.x = THREE.MathUtils.lerp(mesh.position.x, -px * spec.parallax * 0.72, 0.08);
      mesh.position.y = THREE.MathUtils.lerp(mesh.position.y, -py * spec.parallax * 0.56, 0.08);
    }

    // Expanding Golden Aura Pulse wave
    if (pulseMeshRef.current) {
      const pulse = auraPulseRef.current;
      if (pulse > 0.01) {
        pulseMeshRef.current.visible = true;
        const pNorm = 1 - pulse;
        const sc = 4.2 + pNorm * 2.4;
        pulseMeshRef.current.scale.set(sc, sc, 1);
        const mat = pulseMeshRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = pulse * (isLight ? 0.75 : 0.9);
      } else {
        pulseMeshRef.current.visible = false;
      }
    }

    // Drift subtle ambient sparkles
    if (!reducedMotion && starsRef.current) {
      const attr = starsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < starCount; i++) {
        const iy = i * 3 + 1;
        arr[iy] -= starSpeeds[i] * dt;
        if (arr[iy] < -5) {
          arr[iy] = 5;
          arr[i * 3] = (Math.random() - 0.5) * 16;
        }
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Multi-Layered Z-Stacked Magic Circle Discs behind Name & Intro Column */}
      <group ref={circleGroupRef} position={[1.72, 0.06, 0]}>
        {discs.map((spec, idx) => (
          <mesh
            key={`magic-disc-${idx}`}
            ref={(el) => {
              discRefs.current[idx] = el;
            }}
            position={[0, 0, spec.z]}
          >
            <planeGeometry args={[spec.size, spec.size]} />
            <meshBasicMaterial
              map={spec.tex}
              transparent
              opacity={spec.opacity}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        ))}

        {/* Golden Aura Pulse Wave triggered on character/chapter switch */}
        <mesh ref={pulseMeshRef} position={[0, 0, -1.25]} visible={false}>
          <planeGeometry args={[1, 1]} />
          <meshBasicMaterial map={auraTex} transparent opacity={0} depthWrite={false} />
        </mesh>
      </group>

      {/* Delicate Ambient Starlight Sparkles */}
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={starTex}
          size={isLight ? 0.15 : 0.19}
          transparent
          opacity={isLight ? 0.48 : 0.8}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </group>
  );
};

interface LandingCelestialCanvasProps {
  theme: ThemeMode;
  lowPower: boolean;
  reducedMotion: boolean;
  paused: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollRef: React.MutableRefObject<LandingScrollState>;
  chapterRef: React.MutableRefObject<number>;
}

const LandingCelestialCanvas: React.FC<LandingCelestialCanvasProps> = ({
  theme,
  lowPower,
  reducedMotion,
  paused,
  pointerRef,
  scrollRef,
  chapterRef,
}) => {
  return (
    <Canvas
      frameloop={paused ? 'never' : 'always'}
      dpr={[1, lowPower ? 1.25 : 1.75]}
      camera={{ position: [0, 0, 6.4], fov: 44 }}
      gl={{ alpha: true, antialias: !lowPower, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <MagicCircleScene
        theme={theme}
        lowPower={lowPower}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        chapterRef={chapterRef}
      />
    </Canvas>
  );
};

export default LandingCelestialCanvas;

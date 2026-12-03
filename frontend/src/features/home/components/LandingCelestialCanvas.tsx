import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LandingScrollState } from '@/features/home/components/Landing3DStage';
import type { ThemeMode } from '@/shared/types';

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
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(C, C, 480, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = ink;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(C, C, 464, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(C, C, 434, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 180; i++) {
    const ang = (i * 2 * Math.PI) / 180;
    const isMajor = i % 15 === 0;
    const isMid = i % 5 === 0;
    const r0 = 464;
    const r1 = isMajor ? 440 : isMid ? 449 : 457;
    ctx.strokeStyle = isMajor ? gold : ink;
    ctx.lineWidth = isMajor ? 2.5 : 1.15;
    ctx.beginPath();
    ctx.moveTo(C + Math.cos(ang) * r0, C + Math.sin(ang) * r0);
    ctx.lineTo(C + Math.cos(ang) * r1, C + Math.sin(ang) * r1);
    ctx.stroke();
  }

  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 - Math.PI / 2;
    const mx = C + Math.cos(ang) * 402;
    const my = C + Math.sin(ang) * 402;

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(ang + Math.PI / 2);

    ctx.strokeStyle = gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 20, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = gold;
    if (i === 0) {
      ctx.beginPath();
      ctx.arc(0, 0, 12, 0, Math.PI * 2);
      ctx.fill();
    } else if (i === 4) {
      ctx.fillStyle = ink;
      drawFourPointStar(ctx, 0, 0, 11, 3.2);
    } else if (i % 2 === 1) {
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.beginPath();
      ctx.arc(i < 4 ? -6 : 6, -2, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = 'source-over';
    } else {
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
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(C, C, 386, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(C, C, 336, 0, Math.PI * 2);
  ctx.stroke();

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

  ctx.save();
  ctx.setLineDash([7, 10]);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(C, C, 265, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  for (let i = 0; i < 12; i++) {
    const ang = (i * Math.PI) / 6;
    ctx.strokeStyle = i % 3 === 0 ? gold : ink;
    ctx.lineWidth = i % 3 === 0 ? 1.8 : 1.0;
    ctx.beginPath();
    ctx.moveTo(C + Math.cos(ang) * 90, C + Math.sin(ang) * 90);
    ctx.lineTo(C + Math.cos(ang) * 265, C + Math.sin(ang) * 265);
    ctx.stroke();
  }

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
  grad.addColorStop(0.55, 'rgba(247,228,164,0.12)');
  grad.addColorStop(1, 'rgba(247,228,164,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(C, C, 470, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < 24; i++) {
    const ang = (i * Math.PI) / 12;
    const len = i % 2 === 0 ? 450 : 340;
    ctx.strokeStyle = gold;
    ctx.lineWidth = i % 2 === 0 ? 1.8 : 1.0;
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
    grad.addColorStop(0.45, 'rgba(247,228,164,0.88)');
    grad.addColorStop(0.75, 'rgba(247,228,164,0.38)');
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

/** Crisp 6-arm crystalline snowflake texture for Starlight theme */
function createSnowflakeTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 96;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const mid = 48;
    const grad = ctx.createRadialGradient(mid, mid, 2, mid, mid, 44);
    grad.addColorStop(0, 'rgba(255,255,255,0.95)');
    grad.addColorStop(0.45, 'rgba(176,204,255,0.42)');
    grad.addColorStop(1, 'rgba(240,245,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 96, 96);

    ctx.strokeStyle = 'rgba(72,102,178,0.85)';
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(mid, mid);
      ctx.lineTo(mid + dx * 30, mid + dy * 30);
      ctx.stroke();

      // Tiny branches
      const bx = mid + dx * 18;
      const by = mid + dy * 18;
      for (const side of [-1, 1]) {
        const ba = a + side * 0.65;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx + Math.cos(ba) * 9, by + Math.sin(ba) * 9);
        ctx.stroke();
      }
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/** Soft translucent sunlit sky clouds for Light theme */
function createDayCloudTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const puffs = [
      { x: 75, y: 74, r: 42 },
      { x: 118, y: 56, r: 52 },
      { x: 162, y: 66, r: 44 },
      { x: 196, y: 80, r: 32 },
      { x: 46, y: 84, r: 28 },
    ];
    for (const puff of puffs) {
      const grad = ctx.createRadialGradient(puff.x, puff.y - 6, 4, puff.x, puff.y, puff.r);
      grad.addColorStop(0, 'rgba(255,255,255,0.92)');
      grad.addColorStop(0.45, 'rgba(182,208,255,0.48)');
      grad.addColorStop(1, 'rgba(240,245,255,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
      ctx.fill();
    }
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
  const snowFlakesRef = useRef<THREE.Points>(null);
  const cloudRefs = useRef<Array<THREE.Sprite | null>>([]);
  const prismRefs = useRef<Array<THREE.Mesh | null>>([]);
  const cursorHaloRef = useRef<THREE.Sprite>(null);

  const prevChapterRef = useRef<number>(chapterRef.current);
  const snapAngleRef = useRef<number>(0);
  const targetSnapAngleRef = useRef<number>(0);
  const auraPulseRef = useRef<number>(0);
  const smoothScrollRef = useRef<number>(0);

  const isLight = theme === 'light';

  const { discs, auraTex, starTex, snowTex, dayCloudTex, cursorGlowTex } = useMemo(() => {
    const ink = isLight ? 'rgba(32,42,86,0.78)' : 'rgba(240,245,255,0.74)';
    const gold = isLight ? '#C08A1A' : '#F7E4A4';
    const softGlow = isLight ? 'rgba(247,228,164,0.58)' : 'rgba(247,228,164,0.34)';

    // Soft cursor aura texture
    const cCanvas = document.createElement('canvas');
    cCanvas.width = 128;
    cCanvas.height = 128;
    const cCtx = cCanvas.getContext('2d');
    if (cCtx) {
      const g = cCtx.createRadialGradient(64, 64, 2, 64, 64, 60);
      g.addColorStop(0, isLight ? 'rgba(247,228,164,0.65)' : 'rgba(247,228,164,0.35)');
      g.addColorStop(0.5, isLight ? 'rgba(164,196,255,0.28)' : 'rgba(155,114,242,0.16)');
      g.addColorStop(1, 'rgba(240,245,255,0)');
      cCtx.fillStyle = g;
      cCtx.fillRect(0, 0, 128, 128);
    }

    return {
      discs: [
        {
          tex: createCompassMoonDisc(ink, gold),
          size: 5.05,
          z: -1.5,
          speed: 0.055,
          parallax: 0.16,
          opacity: isLight ? 0.86 : 0.8,
        },
        {
          tex: createCalligraphyRunesDisc(ink, gold),
          size: 4.55,
          z: -2.25,
          speed: -0.085,
          parallax: 0.34,
          opacity: isLight ? 0.78 : 0.74,
        },
        {
          tex: createMandalaDisc(ink, gold),
          size: 4.15,
          z: -3.0,
          speed: 0.072,
          parallax: 0.54,
          opacity: isLight ? 0.68 : 0.66,
        },
        {
          tex: createAstrolabeInnerDisc(ink, gold),
          size: 3.7,
          z: -3.75,
          speed: -0.105,
          parallax: 0.76,
          opacity: isLight ? 0.62 : 0.6,
        },
        {
          tex: createSolarBurstDisc(gold, softGlow),
          size: 5.4,
          z: -4.5,
          speed: 0.038,
          parallax: 0.98,
          opacity: isLight ? 0.72 : 0.64,
        },
      ],
      auraTex: createAuraPulseTexture(),
      starTex: createStarSpriteTexture(
        isLight ? '#2D418A' : '#F7E4A4',
        isLight ? 'rgba(122,162,255,0.75)' : 'rgba(247,228,164,0.92)'
      ),
      snowTex: createSnowflakeTexture(),
      dayCloudTex: createDayCloudTexture(),
      cursorGlowTex: finalizeTexture(cCanvas),
    };
  }, [isLight]);

  useEffect(() => {
    return () => {
      discs.forEach((d) => d.tex.dispose());
      auraTex.dispose();
      starTex.dispose();
      snowTex.dispose();
      dayCloudTex.dispose();
      cursorGlowTex.dispose();
    };
  }, [discs, auraTex, starTex, snowTex, dayCloudTex, cursorGlowTex]);

  const starCount = lowPower ? 55 : 120;
  const { starPos, starSpeeds } = useMemo(() => {
    const pos = new Float32Array(starCount * 3);
    const spd = new Float32Array(starCount);
    for (let i = 0; i < starCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = -2.2 - Math.random() * 3.5;
      spd[i] = 0.06 + Math.random() * 0.1;
    }
    return { starPos: pos, starSpeeds: spd };
  }, [starCount]);

  // Light theme crisp drifting Snowflakes
  const snowCount = lowPower ? 18 : 38;
  const { snowPos, snowMeta } = useMemo(() => {
    const pos = new Float32Array(snowCount * 3);
    const meta = new Float32Array(snowCount * 2);
    for (let i = 0; i < snowCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 15;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 9.5;
      pos[i * 3 + 2] = -1.2 - Math.random() * 2.8;
      meta[i * 2] = 0.14 + Math.random() * 0.2;
      meta[i * 2 + 1] = Math.random() * Math.PI * 2;
    }
    return { snowPos: pos, snowMeta: meta };
  }, [snowCount]);

  // Light theme backlit sunlit clouds
  const dayClouds = useMemo(() => {
    const count = lowPower ? 5 : 9;
    return Array.from({ length: count }, (_, i) => ({
      x: -7.5 + (i / count) * 16,
      y: -1.4 + (i % 3) * 1.45 + (Math.random() - 0.5) * 0.4,
      z: -4.9 - (i % 3) * 0.4,
      scaleX: 4.5 + (i % 3) * 1.3,
      scaleY: 1.85 + (i % 2) * 0.45,
      speed: 0.05 + (i % 3) * 0.02,
      opacity: 0.72,
    }));
  }, [lowPower]);

  // Light theme floating prismatic sapphire / gold crystals
  const lightPrisms = useMemo(() => {
    const count = lowPower ? 7 : 14;
    const palette = ['#F7E4A4', '#8EB6FF', '#C4B5FD', '#FFFFFF'];
    return Array.from({ length: count }, (_, i) => ({
      basePos: [
        (Math.random() - 0.5) * 12.5,
        (Math.random() - 0.5) * 6.8,
        -1.6 - Math.random() * 2.8,
      ] as [number, number, number],
      scale: 0.08 + Math.random() * 0.11,
      phase: Math.random() * Math.PI * 2,
      color: palette[i % palette.length],
    }));
  }, [lowPower]);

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

    // Cursor luminous halo
    if (cursorHaloRef.current) {
      cursorHaloRef.current.position.x = THREE.MathUtils.lerp(
        cursorHaloRef.current.position.x,
        px * 4.8,
        0.09
      );
      cursorHaloRef.current.position.y = THREE.MathUtils.lerp(
        cursorHaloRef.current.position.y,
        py * 2.8,
        0.09
      );
    }

    // Position Magic Circle rig cleanly behind the Name/Intro column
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

    if (pulseMeshRef.current) {
      const pulse = auraPulseRef.current;
      if (pulse > 0.01) {
        pulseMeshRef.current.visible = true;
        const pNorm = 1 - pulse;
        const sc = 4.2 + pNorm * 2.4;
        pulseMeshRef.current.scale.set(sc, sc, 1);
        const mat = pulseMeshRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = pulse * (isLight ? 0.85 : 0.9);
      } else {
        pulseMeshRef.current.visible = false;
      }
    }

    if (reducedMotion) return;

    if (starsRef.current) {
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

    if (isLight && snowFlakesRef.current) {
      const attr = snowFlakesRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < snowCount; i++) {
        const ix = i * 3;
        const iy = i * 3 + 1;
        const spd = snowMeta[i * 2];
        const ph = snowMeta[i * 2 + 1];
        arr[iy] -= spd * dt;
        arr[ix] += Math.sin(t * 0.8 + ph) * 0.14 * dt + px * 0.08 * dt;
        if (arr[iy] < -4.8) {
          arr[iy] = 4.8;
          arr[ix] = (Math.random() - 0.5) * 15;
        }
      }
      attr.needsUpdate = true;
    }

    if (isLight) {
      for (let i = 0; i < dayClouds.length; i++) {
        const cl = cloudRefs.current[i];
        if (!cl) continue;
        cl.position.x += dayClouds[i].speed * dt;
        if (cl.position.x > 10.5) cl.position.x = -10.5;
      }

      for (let i = 0; i < lightPrisms.length; i++) {
        const pm = prismRefs.current[i];
        if (!pm) continue;
        const spec = lightPrisms[i];
        pm.position.x = THREE.MathUtils.lerp(
          pm.position.x,
          spec.basePos[0] + Math.sin(t * 0.5 + spec.phase) * 0.25 - px * 0.35,
          0.06
        );
        pm.position.y = THREE.MathUtils.lerp(
          pm.position.y,
          spec.basePos[1] + Math.cos(t * 0.42 + spec.phase) * 0.22 - py * 0.25 + (sp - 0.5) * 1.1,
          0.06
        );
        pm.rotation.x += 0.45 * dt;
        pm.rotation.y += 0.6 * dt;
      }
    }
  });

  return (
    <group>
      <ambientLight intensity={isLight ? 1.2 : 0.9} />
      <directionalLight position={[4, 6, 5]} intensity={1.4} color="#F7E4A4" />

      {/* Interactive Cursor Glow Halo */}
      <sprite ref={cursorHaloRef} position={[0, 0, -4.6]} scale={[4.4, 4.4, 1]}>
        <spriteMaterial map={cursorGlowTex} transparent opacity={0.8} depthWrite={false} />
      </sprite>

      {/* Light Mode: Luminous Sunlit Clouds, Snowflakes & Crystal Prisms */}
      {isLight && (
        <>
          {dayClouds.map((c, idx) => (
            <sprite
              key={`day-cloud-${idx}`}
              ref={(el) => {
                cloudRefs.current[idx] = el;
              }}
              position={[c.x, c.y, c.z]}
              scale={[c.scaleX, c.scaleY, 1]}
            >
              <spriteMaterial map={dayCloudTex} transparent opacity={c.opacity} depthWrite={false} />
            </sprite>
          ))}

          {lightPrisms.map((p, idx) => (
            <mesh
              key={`light-prism-${idx}`}
              ref={(el) => {
                prismRefs.current[idx] = el;
              }}
              position={p.basePos}
              scale={p.scale}
            >
              <octahedronGeometry args={[1, 0]} />
              <meshStandardMaterial
                color={p.color}
                emissive={p.color}
                emissiveIntensity={0.32}
                metalness={0.4}
                roughness={0.18}
                transparent
                opacity={0.78}
              />
            </mesh>
          ))}

          <points ref={snowFlakesRef}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" args={[snowPos, 3]} />
            </bufferGeometry>
            <pointsMaterial
              map={snowTex}
              size={0.28}
              transparent
              opacity={0.78}
              depthWrite={false}
              sizeAttenuation
            />
          </points>
        </>
      )}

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

      {/* Ambient Starlight Sparkles */}
      <points ref={starsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[starPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={starTex}
          size={isLight ? 0.18 : 0.19}
          transparent
          opacity={isLight ? 0.68 : 0.8}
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

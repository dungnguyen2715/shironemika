import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { LandingScrollState, MeteorBurstEvent } from '@/components/landing/Landing3DStage';
import type { ThemeMode } from '@/types';

interface SceneProps {
  theme: ThemeMode;
  lowPower: boolean;
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
  scrollRef: React.MutableRefObject<LandingScrollState>;
  chapterRef: React.MutableRefObject<number>;
  meteorQueueRef: React.MutableRefObject<MeteorBurstEvent[]>;
}

function createStarSpriteTexture(color: string, glowColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 64, 64);
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 26);
    grad.addColorStop(0, glowColor);
    grad.addColorStop(0.45, 'rgba(247,228,164,0.22)');
    grad.addColorStop(1, 'rgba(247,228,164,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(32, 8);
    ctx.lineTo(35, 29);
    ctx.lineTo(56, 32);
    ctx.lineTo(35, 35);
    ctx.lineTo(32, 56);
    ctx.lineTo(29, 35);
    ctx.lineTo(8, 32);
    ctx.lineTo(29, 29);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createAnimeCloudTexture(isLight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 128);
    const puffs = [
      { x: 75, y: 74, r: 42 },
      { x: 118, y: 56, r: 52 },
      { x: 162, y: 66, r: 44 },
      { x: 196, y: 80, r: 32 },
      { x: 46, y: 84, r: 28 },
    ];
    for (const puff of puffs) {
      const grad = ctx.createRadialGradient(puff.x, puff.y - 8, 4, puff.x, puff.y, puff.r);
      if (isLight) {
        grad.addColorStop(0, 'rgba(255,255,255,0.85)');
        grad.addColorStop(0.48, 'rgba(224,234,255,0.42)');
        grad.addColorStop(1, 'rgba(240,245,255,0)');
      } else {
        grad.addColorStop(0, 'rgba(247,228,164,0.24)');
        grad.addColorStop(0.36, 'rgba(138,104,196,0.28)');
        grad.addColorStop(1, 'rgba(53,35,79,0)');
      }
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

function createGlowTexture(inner: string, mid: string, outer: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 60);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.4, mid);
    grad.addColorStop(1, outer);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const moonVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const moonFragmentShader = `
  uniform vec3 uColor;
  uniform vec3 uRimColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float outer = length(p);
    float inner = length(p - vec2(0.24, 0.16));
    float outerMask = smoothstep(0.68, 0.655, outer);
    float innerMask = smoothstep(0.555, 0.59, inner);
    float crescent = outerMask * innerMask;
    float aura = exp(-outer * 3.2) * 0.28;
    vec3 col = mix(uRimColor, uColor, crescent);
    float alpha = clamp(crescent * uOpacity + aura, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

const meteorVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const meteorFragmentShader = `
  uniform vec3 uHeadColor;
  uniform vec3 uTailColor;
  uniform float uLife;
  varying vec2 vUv;

  void main() {
    // vUv.x = 1 is head (leading right edge), 0 is tail tip
    float along = smoothstep(0.0, 1.0, vUv.x);
    float tail = pow(along, 2.2);
    float coreLine = exp(-abs(vUv.y - 0.5) * 9.0);
    float headFlare = exp(-length(vec2((vUv.x - 0.94) * 3.8, (vUv.y - 0.5) * 2.6)) * 3.6);
    float fadeLife = sin(clamp(uLife, 0.0, 1.0) * 3.14159265);
    vec3 col = mix(uTailColor, uHeadColor, clamp(along * 0.8 + headFlare * 0.5, 0.0, 1.0));
    float alpha = clamp((tail * coreLine * 0.9 + headFlare * 0.85) * fadeLife, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

interface MeteorSlot {
  active: boolean;
  startX: number;
  startY: number;
  z: number;
  vx: number;
  vy: number;
  age: number;
  duration: number;
  scale: number;
  angle: number;
}

const NightSkyPanoramaScene: React.FC<SceneProps> = ({
  theme,
  lowPower,
  reducedMotion,
  pointerRef,
  scrollRef,
  chapterRef,
  meteorQueueRef,
}) => {
  const skyGroupRef = useRef<THREE.Group>(null);
  const balconyRef = useRef<THREE.Group>(null);
  const telescopeRef = useRef<THREE.Group>(null);
  const starsRef = useRef<THREE.Points>(null);
  const goldStarsRef = useRef<THREE.Points>(null);

  const cloudRefs = useRef<Array<THREE.Sprite | null>>([]);
  const lanternRefs = useRef<Array<THREE.Group | null>>([]);
  const prismRefs = useRef<Array<THREE.Mesh | null>>([]);
  const meteorMeshRefs = useRef<Array<THREE.Mesh | null>>([]);

  const smoothScrollRef = useRef(0);
  const autoMeteorTimerRef = useRef(0.6);

  const isLight = theme === 'light';

  const starTex = useMemo(
    () =>
      createStarSpriteTexture(
        isLight ? '#202A56' : '#F0F5FF',
        isLight ? 'rgba(32,42,86,0.75)' : 'rgba(240,245,255,0.92)'
      ),
    [isLight]
  );
  const goldStarTex = useMemo(
    () => createStarSpriteTexture('#F7E4A4', 'rgba(247,228,164,0.95)'),
    []
  );
  const cloudTex = useMemo(() => createAnimeCloudTexture(isLight), [isLight]);
  const lanternGlowTex = useMemo(
    () =>
      createGlowTexture(
        'rgba(247,228,164,0.9)',
        'rgba(247,228,164,0.32)',
        'rgba(247,228,164,0)'
      ),
    []
  );

  const moonMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: moonVertexShader,
        fragmentShader: moonFragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uColor: { value: new THREE.Color(isLight ? '#E6C25A' : '#F7E4A4') },
          uRimColor: { value: new THREE.Color(isLight ? '#F7E4A4' : '#F0F5FF') },
          uOpacity: { value: isLight ? 0.94 : 0.98 },
        },
      }),
    [isLight]
  );

  const meteorPoolSize = 7;
  const meteorMaterials = useMemo(() => {
    const headHex = isLight ? '#F7E4A4' : '#FFFFFF';
    const tailHex = isLight ? '#8BB6FF' : '#B99AFF';
    return Array.from({ length: meteorPoolSize }, () =>
      new THREE.ShaderMaterial({
        vertexShader: meteorVertexShader,
        fragmentShader: meteorFragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uHeadColor: { value: new THREE.Color(headHex) },
          uTailColor: { value: new THREE.Color(tailHex) },
          uLife: { value: 0 },
        },
      })
    );
  }, [isLight]);

  const meteorSlotsRef = useRef<MeteorSlot[]>(
    Array.from({ length: meteorPoolSize }, () => ({
      active: false,
      startX: 0,
      startY: 0,
      z: -3,
      vx: -3.2,
      vy: -1.8,
      age: 0,
      duration: 1.1,
      scale: 1,
      angle: 0.52,
    }))
  );

  useEffect(() => {
    return () => {
      starTex.dispose();
      goldStarTex.dispose();
      cloudTex.dispose();
      lanternGlowTex.dispose();
      moonMat.dispose();
    };
  }, [starTex, goldStarTex, cloudTex, lanternGlowTex, moonMat]);

  useEffect(() => {
    return () => {
      meteorMaterials.forEach((m) => m.dispose());
    };
  }, [meteorMaterials]);

  // Precomputed stars
  const starCount = lowPower ? 70 : 145;
  const starPos = useMemo(() => {
    const pos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.35) * 12;
      pos[i * 3 + 2] = -2 - Math.random() * 5;
    }
    return pos;
  }, [starCount]);

  // Stylized Anime Clouds
  const clouds = useMemo(() => {
    const count = lowPower ? 7 : 12;
    return Array.from({ length: count }, (_, i) => ({
      x: -7.5 + (i / count) * 16 + (Math.random() - 0.5) * 1.4,
      y: -0.9 + (i % 3) * 1.1 + (Math.random() - 0.5) * 0.5,
      z: -4.8 - (i % 4) * 0.45,
      scaleX: 4.2 + (i % 3) * 1.4,
      scaleY: 1.65 + (i % 2) * 0.55,
      speed: 0.06 + (i % 4) * 0.025,
      opacity: isLight ? 0.58 : 0.72,
    }));
  }, [lowPower, isLight]);

  // Galaxy Sky Lanterns
  const lanterns = useMemo(() => {
    const count = lowPower ? 8 : 15;
    return Array.from({ length: count }, (_, i) => ({
      x: -6 + Math.random() * 13,
      y: -3.2 + Math.random() * 4.4,
      z: -2.4 - Math.random() * 3.0,
      speedY: 0.09 + Math.random() * 0.1,
      swayPhase: Math.random() * Math.PI * 2,
      scale: 0.7 + Math.random() * 0.55,
      idx: i,
    }));
  }, [lowPower]);

  // Starlight Ice-Prism & Iridescent Rainbow Sparkles
  const icePrisms = useMemo(() => {
    const count = lowPower ? 10 : 18;
    const rainbowPalette = ['#F7E4A4', '#B8E1FF', '#E4C7FF', '#FFD7E8', '#9CE8DC'];
    return Array.from({ length: count }, (_, i) => ({
      x: (Math.random() - 0.5) * 14,
      y: (Math.random() - 0.35) * 9,
      z: -1.5 - Math.random() * 3.5,
      scale: 0.065 + Math.random() * 0.09,
      speedY: 0.12 + Math.random() * 0.14,
      phase: Math.random() * Math.PI * 2,
      color: rainbowPalette[i % rainbowPalette.length],
    }));
  }, [lowPower]);

  const spawnMeteor = (targetNx?: number, targetNy?: number) => {
    const slots = meteorSlotsRef.current;
    const slotIdx = slots.findIndex((s) => !s.active);
    const chosen = slotIdx >= 0 ? slotIdx : 0;
    const s = slots[chosen];

    const worldX = targetNx !== undefined ? targetNx * 5.2 + 1.5 : 1.5 + Math.random() * 5.5;
    const worldY = targetNy !== undefined ? targetNy * 2.8 + 1.5 : 1.4 + Math.random() * 2.5;
    const angle = 0.48 + Math.random() * 0.18;
    const speed = 6.2 + Math.random() * 2.6;

    s.active = true;
    s.startX = worldX;
    s.startY = worldY;
    s.z = -3.4 - Math.random() * 1.4;
    s.vx = -Math.cos(angle) * speed;
    s.vy = -Math.sin(angle) * speed;
    s.age = 0;
    s.duration = 0.78 + Math.random() * 0.35;
    s.scale = targetNx !== undefined ? 1.25 : 0.95 + Math.random() * 0.35;
    s.angle = angle;
  };

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const px = reducedMotion ? 0 : pointerRef.current.x;
    const py = reducedMotion ? 0 : pointerRef.current.y;

    smoothScrollRef.current = THREE.MathUtils.lerp(
      smoothScrollRef.current,
      scrollRef.current.progress,
      0.065
    );
    scrollRef.current.velocity *= 0.92;
    const sp = smoothScrollRef.current;
    const ch = chapterRef.current;

    // Camera descends cleanly from high night sky (Hero) down toward observatory balcony (Scroll bottom)
    const targetCamY = 1.48 - sp * 3.05 + py * 0.25;
    const targetCamX = px * 0.45 + (ch === 2 ? 0.22 : ch === 3 ? -0.18 : 0);
    const targetCamZ = 6.35 - sp * 0.75;

    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetCamX, 0.055);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetCamY, 0.055);
    state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetCamZ, 0.055);
    state.camera.lookAt(px * 0.2, 0.92 - sp * 2.55, -3.2);

    if (reducedMotion) return;

    // Consume click/fast-swipe meteor burst events
    while (meteorQueueRef.current.length > 0) {
      const ev = meteorQueueRef.current.shift();
      if (ev) spawnMeteor(ev.nx, ev.ny);
    }

    // Periodic ambient shooting stars
    autoMeteorTimerRef.current -= dt;
    if (autoMeteorTimerRef.current <= 0) {
      spawnMeteor();
      autoMeteorTimerRef.current = 1.65 + Math.random() * 1.9;
    }

    // Update all meteor streak slots
    for (let i = 0; i < meteorPoolSize; i++) {
      const slot = meteorSlotsRef.current[i];
      const mesh = meteorMeshRefs.current[i];
      const mat = meteorMaterials[i];
      if (!mesh || !mat) continue;

      if (!slot.active) {
        mesh.visible = false;
        continue;
      }

      slot.age += dt;
      const life = slot.age / slot.duration;
      if (life >= 1) {
        slot.active = false;
        mesh.visible = false;
        continue;
      }

      mesh.visible = true;
      mesh.position.set(
        slot.startX + slot.vx * slot.age,
        slot.startY + slot.vy * slot.age,
        slot.z
      );
      mesh.rotation.z = slot.angle + Math.PI;
      mesh.scale.set(slot.scale, slot.scale, 1);
      mat.uniforms.uLife.value = life;
    }

    // Parallax clouds gliding peacefully across sky
    for (let i = 0; i < clouds.length; i++) {
      const spSprite = cloudRefs.current[i];
      if (!spSprite) continue;
      spSprite.position.x += clouds[i].speed * dt;
      if (spSprite.position.x > 10.5) {
        spSprite.position.x = -10.5;
      }
    }

    // Galaxy floating warm sky lanterns
    if (!isLight) {
      for (let i = 0; i < lanterns.length; i++) {
        const grp = lanternRefs.current[i];
        if (!grp) continue;
        const l = lanterns[i];
        grp.position.y += l.speedY * dt;
        grp.position.x += Math.sin(t * 0.7 + l.swayPhase) * 0.045 * dt;
        grp.rotation.z = Math.sin(t * 0.9 + l.swayPhase) * 0.06;
        if (grp.position.y > 4.2) {
          grp.position.y = -3.6;
          grp.position.x = -6 + Math.random() * 13;
        }
      }
    } else {
      // Starlight rainbow ice-crystal glints drifting cleanly in winter breeze
      for (let i = 0; i < icePrisms.length; i++) {
        const mesh = prismRefs.current[i];
        if (!mesh) continue;
        const p = icePrisms[i];
        mesh.position.y -= p.speedY * dt;
        mesh.position.x += Math.sin(t * 0.8 + p.phase) * 0.06 * dt;
        mesh.rotation.x += 0.45 * dt;
        mesh.rotation.y += 0.65 * dt;
        if (mesh.position.y < -4.2) {
          mesh.position.y = 4.6;
          mesh.position.x = (Math.random() - 0.5) * 14;
        }
      }
    }

    // Subtle twinkle drift of starfield
    if (starsRef.current) {
      starsRef.current.rotation.z = Math.sin(t * 0.04) * 0.015;
    }

    // Gentle telescope idle rotation on balcony
    if (telescopeRef.current) {
      telescopeRef.current.rotation.z = 0.42 + Math.sin(t * 0.45) * 0.03;
    }
  });

  const silhouetteInk = isLight ? '#202A56' : '#1E1132';
  const balustradeTrim = isLight ? '#38467E' : '#4C3375';
  const pillarPositions = [-4.2, -3.1, -2.0, -0.9, 0.2, 1.3, 2.4, 3.5, 4.6];

  return (
    <group>
      <ambientLight intensity={isLight ? 1.1 : 0.85} />
      <directionalLight position={[3, 6, 4]} intensity={isLight ? 1.4 : 1.2} color="#F7E4A4" />

      {/* High Sky Group: Crescent Moon + Twinkling Stars + Stylized Anime Clouds */}
      <group ref={skyGroupRef}>
        {/* Crisp Distance Tapered Crescent Moon (high upper-right sky clear of title) */}
        <mesh position={[3.55, 3.08, -5.8]} scale={[1.85, 1.85, 1]} material={moonMat}>
          <planeGeometry args={[1, 1]} />
        </mesh>

        {/* Starfield */}
        <points ref={starsRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[starPos, 3]} />
          </bufferGeometry>
          <pointsMaterial
            map={starTex}
            size={isLight ? 0.13 : 0.16}
            transparent
            opacity={isLight ? 0.42 : 0.82}
            depthWrite={false}
            sizeAttenuation
          />
        </points>

        <points ref={goldStarsRef}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" args={[starPos, 3]} />
          </bufferGeometry>
          <pointsMaterial
            map={goldStarTex}
            size={isLight ? 0.17 : 0.19}
            transparent
            opacity={isLight ? 0.65 : 0.72}
            depthWrite={false}
            sizeAttenuation
          />
        </points>

        {/* Soft Stylized Painted Anime Clouds */}
        {clouds.map((c, idx) => (
          <sprite
            key={`cloud-${idx}`}
            ref={(el) => {
              cloudRefs.current[idx] = el;
            }}
            position={[c.x, c.y, c.z]}
            scale={[c.scaleX, c.scaleY, 1]}
          >
            <spriteMaterial map={cloudTex} transparent opacity={c.opacity} depthWrite={false} />
          </sprite>
        ))}
      </group>

      {/* Periodic + Click/Swipe Shooting Stars */}
      {Array.from({ length: meteorPoolSize }).map((_, idx) => (
        <mesh
          key={`meteor-${idx}`}
          ref={(el) => {
            meteorMeshRefs.current[idx] = el;
          }}
          visible={false}
          material={meteorMaterials[idx]}
        >
          <planeGeometry args={[2.1, 0.068]} />
        </mesh>
      ))}

      {/* Galaxy Theme: Floating Warm Golden Sky Lanterns */}
      {!isLight &&
        lanterns.map((l, idx) => (
          <group
            key={`lantern-${idx}`}
            ref={(el) => {
              lanternRefs.current[idx] = el;
            }}
            position={[l.x, l.y, l.z]}
            scale={l.scale}
          >
            <mesh>
              <cylinderGeometry args={[0.075, 0.055, 0.16, 8]} />
              <meshStandardMaterial
                color="#F7E4A4"
                emissive="#F7E4A4"
                emissiveIntensity={0.85}
                transparent
                opacity={0.92}
              />
            </mesh>
            <sprite scale={[0.55, 0.55, 1]}>
              <spriteMaterial
                map={lanternGlowTex}
                transparent
                opacity={0.68}
                depthWrite={false}
              />
            </sprite>
          </group>
        ))}

      {/* Starlight Theme: Iridescent Prismatic Ice Crystals */}
      {isLight &&
        icePrisms.map((p, idx) => (
          <mesh
            key={`ice-${idx}`}
            ref={(el) => {
              prismRefs.current[idx] = el;
            }}
            position={[p.x, p.y, p.z]}
            scale={p.scale}
          >
            <octahedronGeometry args={[1, 0]} />
            <meshStandardMaterial
              color={p.color}
              emissive={p.color}
              emissiveIntensity={0.35}
              metalness={0.4}
              roughness={0.18}
              transparent
              opacity={0.82}
            />
          </mesh>
        ))}

      {/* Lower Scroll Destination: Moonlit Observatory Balcony & Telescope Silhouette */}
      <group ref={balconyRef} position={[0, -3.98, -2.5]}>
        {/* Balcony Floor Slab & Top Stone Handrail */}
        <mesh position={[0, -0.45, 0]}>
          <boxGeometry args={[14, 0.45, 1.4]} />
          <meshStandardMaterial color={silhouetteInk} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.52, 0.1]}>
          <boxGeometry args={[14, 0.09, 0.24]} />
          <meshStandardMaterial color={balustradeTrim} roughness={0.6} />
        </mesh>
        <mesh position={[0, -0.18, 0.1]}>
          <boxGeometry args={[14, 0.1, 0.26]} />
          <meshStandardMaterial color={balustradeTrim} roughness={0.6} />
        </mesh>

        {/* Classical Balustrade Pillars */}
        {pillarPositions.map((pxPos) => (
          <mesh key={pxPos} position={[pxPos, 0.16, 0.1]}>
            <cylinderGeometry args={[0.065, 0.08, 0.68, 8]} />
            <meshStandardMaterial color={silhouetteInk} roughness={0.75} />
          </mesh>
        ))}

        {/* Two Glowing Terrace Lamps on Balcony Posts */}
        {[-3.4, 3.6].map((lx) => (
          <group key={lx} position={[lx, 0.72, 0.1]}>
            <mesh>
              <boxGeometry args={[0.14, 0.22, 0.14]} />
              <meshStandardMaterial
                color="#F7E4A4"
                emissive="#F7E4A4"
                emissiveIntensity={0.9}
              />
            </mesh>
            <sprite scale={[0.9, 0.9, 1]}>
              <spriteMaterial map={lanternGlowTex} transparent opacity={0.75} depthWrite={false} />
            </sprite>
          </group>
        ))}

        {/* Observatory Telescope Silhouette Gazing at the Moon */}
        <group position={[2.25, 0.75, -0.3]}>
          {/* Tripod legs */}
          <mesh position={[-0.14, -0.48, 0]} rotation={[0, 0, -0.25]}>
            <cylinderGeometry args={[0.025, 0.02, 1.05, 6]} />
            <meshStandardMaterial color={silhouetteInk} />
          </mesh>
          <mesh position={[0.14, -0.48, 0]} rotation={[0, 0, 0.25]}>
            <cylinderGeometry args={[0.025, 0.02, 1.05, 6]} />
            <meshStandardMaterial color={silhouetteInk} />
          </mesh>
          {/* Brass Telescope Tube tilted skyward */}
          <group ref={telescopeRef} rotation={[0, 0, 0.42]}>
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.07, 0.045, 0.92, 12]} />
              <meshStandardMaterial color="#D9B65B" metalness={0.6} roughness={0.3} />
            </mesh>
          </group>
        </group>
      </group>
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
  meteorQueueRef: React.MutableRefObject<MeteorBurstEvent[]>;
}

const LandingCelestialCanvas: React.FC<LandingCelestialCanvasProps> = ({
  theme,
  lowPower,
  reducedMotion,
  paused,
  pointerRef,
  scrollRef,
  chapterRef,
  meteorQueueRef,
}) => {
  return (
    <Canvas
      frameloop={paused ? 'never' : 'always'}
      dpr={[1, lowPower ? 1.25 : 1.75]}
      camera={{ position: [0, 1.25, 6.35], fov: 44 }}
      gl={{ alpha: true, antialias: !lowPower, powerPreference: 'high-performance' }}
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <NightSkyPanoramaScene
        theme={theme}
        lowPower={lowPower}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
        scrollRef={scrollRef}
        chapterRef={chapterRef}
        meteorQueueRef={meteorQueueRef}
      />
    </Canvas>
  );
};

export default LandingCelestialCanvas;

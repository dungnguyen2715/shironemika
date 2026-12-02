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

function createStarSpriteTexture(color: string, glowColor: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 64, 64);
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 28);
    grad.addColorStop(0, glowColor);
    grad.addColorStop(0.45, 'rgba(247,228,164,0.2)');
    grad.addColorStop(1, 'rgba(247,228,164,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(32, 8);
    ctx.lineTo(35.5, 28.5);
    ctx.lineTo(56, 32);
    ctx.lineTo(35.5, 35.5);
    ctx.lineTo(32, 56);
    ctx.lineTo(28.5, 35.5);
    ctx.lineTo(8, 32);
    ctx.lineTo(28.5, 28.5);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createSoftHaloTexture(isLight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const grad = ctx.createRadialGradient(128, 128, 6, 128, 128, 122);
    if (isLight) {
      grad.addColorStop(0, 'rgba(247,228,164,0.38)');
      grad.addColorStop(0.45, 'rgba(32,42,86,0.06)');
      grad.addColorStop(1, 'rgba(32,42,86,0)');
    } else {
      grad.addColorStop(0, 'rgba(155,114,242,0.34)');
      grad.addColorStop(0.42, 'rgba(247,228,164,0.14)');
      grad.addColorStop(1, 'rgba(53,35,79,0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

interface PrismSpec {
  basePos: [number, number, number];
  scale: number;
  speed: [number, number, number];
  phase: number;
  isGold: boolean;
}

const CelestialWorldScene: React.FC<SceneProps> = ({
  theme,
  lowPower,
  reducedMotion,
  pointerRef,
  scrollRef,
  chapterRef,
}) => {
  const orreryRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const coreWireRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const meridianRef = useRef<THREE.Mesh>(null);
  const beaconsRef = useRef<THREE.Group>(null);
  const haloRef = useRef<THREE.Sprite>(null);
  const cursorLightRef = useRef<THREE.PointLight>(null);

  const constellationLinesRef = useRef<THREE.LineSegments>(null);
  const constellationPtsRef = useRef<THREE.Points>(null);
  const prismRefs = useRef<Array<THREE.Mesh | null>>([]);
  const dustPtsRef = useRef<THREE.Points>(null);

  const smoothScrollRef = useRef(0);
  const smoothChapterRef = useRef(0);

  const isLight = theme === 'light';

  const primaryStarTex = useMemo(
    () =>
      createStarSpriteTexture(
        isLight ? '#202A56' : '#F0F5FF',
        isLight ? 'rgba(32,42,86,0.85)' : 'rgba(240,245,255,0.92)'
      ),
    [isLight]
  );
  const goldStarTex = useMemo(
    () => createStarSpriteTexture('#F7E4A4', 'rgba(247,228,164,0.95)'),
    []
  );
  const haloTex = useMemo(() => createSoftHaloTexture(isLight), [isLight]);

  useEffect(() => {
    return () => {
      primaryStarTex.dispose();
      goldStarTex.dispose();
      haloTex.dispose();
    };
  }, [primaryStarTex, goldStarTex, haloTex]);

  // Pre-allocated Constellation Web nodes & dynamic line buffer
  const nodeCount = lowPower ? 26 : 44;
  const maxLines = (nodeCount * (nodeCount - 1)) / 2;

  const { nodeBase, nodeVel, nodePosBuffer, linePosBuffer } = useMemo(() => {
    const base = new Float32Array(nodeCount * 3);
    const vel = new Float32Array(nodeCount * 3);
    const pos = new Float32Array(nodeCount * 3);
    const lines = new Float32Array(maxLines * 6);

    for (let i = 0; i < nodeCount; i++) {
      const x = (Math.random() - 0.5) * 14.5;
      const y = (Math.random() - 0.5) * 8.2;
      const z = -3.4 + (Math.random() - 0.5) * 2.2;
      base[i * 3] = x;
      base[i * 3 + 1] = y;
      base[i * 3 + 2] = z;
      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;
      vel[i * 3] = (Math.random() - 0.5) * 0.22;
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.16;
      vel[i * 3 + 2] = Math.random() * Math.PI * 2;
    }

    return {
      nodeBase: base,
      nodeVel: vel,
      nodePosBuffer: pos,
      linePosBuffer: lines,
    };
  }, [nodeCount, maxLines]);

  // Floating 3D Prisms across depth layers
  const prisms: PrismSpec[] = useMemo(() => {
    const count = lowPower ? 8 : 15;
    const list: PrismSpec[] = [];
    for (let i = 0; i < count; i++) {
      list.push({
        basePos: [
          (Math.random() - 0.5) * 12.5,
          (Math.random() - 0.5) * 6.8,
          -3.2 + Math.random() * 2.8,
        ],
        scale: 0.12 + Math.random() * 0.19,
        speed: [
          (Math.random() - 0.5) * 0.45,
          (Math.random() - 0.5) * 0.55,
          (Math.random() - 0.5) * 0.35,
        ],
        phase: Math.random() * Math.PI * 2,
        isGold: i % 2 === 0,
      });
    }
    return list;
  }, [lowPower]);

  // Ambient drifting stardust motes
  const dustCount = lowPower ? 40 : 95;
  const { dustPos, dustMeta } = useMemo(() => {
    const pos = new Float32Array(dustCount * 3);
    const meta = new Float32Array(dustCount * 2);
    for (let i = 0; i < dustCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 9.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4.5 - 0.8;
      meta[i * 2] = 0.06 + Math.random() * 0.13;
      meta[i * 2 + 1] = Math.random() * Math.PI * 2;
    }
    return { dustPos: pos, dustMeta: meta };
  }, [dustCount]);

  const beaconAngles = useMemo(() => [0, 1.05, 2.1, 3.14, 4.19, 5.24], []);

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
    smoothChapterRef.current = THREE.MathUtils.lerp(
      smoothChapterRef.current,
      chapterRef.current,
      0.07
    );
    scrollRef.current.velocity *= 0.92;

    const sp = smoothScrollRef.current;
    const ch = smoothChapterRef.current;
    const velBoost = Math.abs(scrollRef.current.velocity) * 1.8;

    // Cursor spotlight tracks pointer across scene
    if (cursorLightRef.current) {
      cursorLightRef.current.position.x = THREE.MathUtils.lerp(
        cursorLightRef.current.position.x,
        px * 4.8,
        0.1
      );
      cursorLightRef.current.position.y = THREE.MathUtils.lerp(
        cursorLightRef.current.position.y,
        py * 3.0,
        0.1
      );
    }

    // Soft halo drifts subtly behind orrery
    if (haloRef.current && orreryRef.current) {
      haloRef.current.position.x = orreryRef.current.position.x;
      haloRef.current.position.y = orreryRef.current.position.y;
    }

    // Camera parallax & scroll arc
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      px * 0.45 + Math.sin(sp * Math.PI) * 0.42,
      0.05
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      py * 0.3 + (sp - 0.3) * -0.22,
      0.05
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      6.4 - Math.sin(sp * Math.PI) * 0.85,
      0.05
    );
    state.camera.lookAt(0, 0, -0.8);

    // Sculptural Orrery motion across scroll chapters + cursor tilt
    if (orreryRef.current) {
      const targetX = 2.4 - sp * 3.25 + (ch === 1 ? -0.45 : ch === 2 ? 0.45 : 0);
      const targetY = 0.5 + Math.sin(sp * Math.PI * 1.4) * 0.4;
      orreryRef.current.position.x = THREE.MathUtils.lerp(
        orreryRef.current.position.x,
        targetX,
        0.055
      );
      orreryRef.current.position.y = THREE.MathUtils.lerp(
        orreryRef.current.position.y,
        targetY,
        0.055
      );
      orreryRef.current.rotation.y = THREE.MathUtils.lerp(
        orreryRef.current.rotation.y,
        px * 0.42 + sp * 1.9,
        0.06
      );
      orreryRef.current.rotation.x = THREE.MathUtils.lerp(
        orreryRef.current.rotation.x,
        -py * 0.28 + sp * 0.55,
        0.06
      );
    }

    // Update interactive Constellation Web nodes & connecting geometry edges
    if (constellationLinesRef.current && constellationPtsRef.current) {
      const pAttr = constellationPtsRef.current.geometry.getAttribute(
        'position'
      ) as THREE.BufferAttribute;
      const pArr = pAttr.array as Float32Array;
      const lGeo = constellationLinesRef.current.geometry;
      const lAttr = lGeo.getAttribute('position') as THREE.BufferAttribute;
      const lArr = lAttr.array as Float32Array;

      const mouseXWorld = px * 5.8;
      const mouseYWorld = py * 3.4;

      for (let i = 0; i < nodeCount; i++) {
        const idx = i * 3;
        const bx = nodeBase[idx];
        const by = nodeBase[idx + 1];
        const bz = nodeBase[idx + 2];
        const vx = nodeVel[idx];
        const vy = nodeVel[idx + 1];
        const ph = nodeVel[idx + 2];

        const timeMove = reducedMotion ? 0 : t;
        let nx = bx + Math.sin(timeMove * 0.45 + ph) * 0.55 + vx * Math.sin(timeMove * 0.2);
        let ny = by + Math.cos(timeMove * 0.38 + ph) * 0.45 + vy * Math.cos(timeMove * 0.2) + (sp - 0.5) * -0.9;

        // Subtle magnetic pull / swirl near cursor
        const dxm = mouseXWorld - nx;
        const dym = mouseYWorld - ny;
        const dm = Math.hypot(dxm, dym);
        if (dm < 2.8 && dm > 0.05) {
          const factor = (1 - dm / 2.8) * 0.42;
          nx += dxm * factor;
          ny += dym * factor;
        }

        pArr[idx] = nx;
        pArr[idx + 1] = ny;
        pArr[idx + 2] = bz;
      }
      pAttr.needsUpdate = true;

      let lineIdx = 0;
      const maxDistSq = 2.65 * 2.65;
      for (let i = 0; i < nodeCount; i++) {
        const ix = i * 3;
        for (let j = i + 1; j < nodeCount; j++) {
          const jx = j * 3;
          const dx = pArr[ix] - pArr[jx];
          const dy = pArr[ix + 1] - pArr[jx + 1];
          const dz = pArr[ix + 2] - pArr[jx + 2];
          if (dx * dx + dy * dy + dz * dz < maxDistSq) {
            lArr[lineIdx++] = pArr[ix];
            lArr[lineIdx++] = pArr[ix + 1];
            lArr[lineIdx++] = pArr[ix + 2];
            lArr[lineIdx++] = pArr[jx];
            lArr[lineIdx++] = pArr[jx + 1];
            lArr[lineIdx++] = pArr[jx + 2];
          }
        }
      }
      lAttr.needsUpdate = true;
      lGeo.setDrawRange(0, lineIdx / 3);
    }

    // Floating Prisms respond to pointer parallax, scroll depth, and tumbling
    for (let i = 0; i < prisms.length; i++) {
      const mesh = prismRefs.current[i];
      if (!mesh) continue;
      const spec = prisms[i];
      const tt = reducedMotion ? 0 : t;
      const depthFactor = 0.25 + (spec.basePos[2] + 3.2) * 0.14;

      mesh.position.x = THREE.MathUtils.lerp(
        mesh.position.x,
        spec.basePos[0] + Math.sin(tt * 0.5 + spec.phase) * 0.3 - px * depthFactor,
        0.06
      );
      mesh.position.y = THREE.MathUtils.lerp(
        mesh.position.y,
        spec.basePos[1] + Math.cos(tt * 0.45 + spec.phase) * 0.25 - py * depthFactor * 0.8 + (sp - 0.5) * 1.4,
        0.06
      );

      if (!reducedMotion) {
        mesh.rotation.x += spec.speed[0] * (1 + velBoost * 0.8) * dt;
        mesh.rotation.y += spec.speed[1] * (1 + velBoost * 0.8) * dt;
        mesh.rotation.z += spec.speed[2] * dt;
      }
    }

    if (reducedMotion) return;

    if (coreRef.current && coreWireRef.current) {
      coreRef.current.rotation.y += (0.28 + velBoost * 0.4) * dt;
      coreRef.current.rotation.x += 0.14 * dt;
      coreRef.current.scale.setScalar(1 + Math.sin(t * 1.6) * 0.04 + velBoost * 0.04);
      coreWireRef.current.rotation.y -= (0.22 + velBoost * 0.35) * dt;
      coreWireRef.current.rotation.z += 0.12 * dt;
      coreWireRef.current.scale.setScalar(1.06 + Math.cos(t * 1.3) * 0.035);
    }

    if (ring1Ref.current && ring2Ref.current && ring3Ref.current && meridianRef.current) {
      ring1Ref.current.rotation.z += (0.25 + velBoost * 0.5) * dt;
      ring1Ref.current.rotation.x = 0.52 + Math.sin(t * 0.4 + sp * 2.0) * 0.22;

      ring2Ref.current.rotation.z -= (0.18 + velBoost * 0.4) * dt;
      ring2Ref.current.rotation.y = -0.65 + sp * 1.1;
      ring2Ref.current.scale.setScalar(THREE.MathUtils.lerp(ring2Ref.current.scale.x, 1 + sp * 0.14 + ch * 0.03, 0.06));

      ring3Ref.current.rotation.z += 0.11 * dt;
      ring3Ref.current.rotation.x = -0.38 + py * 0.22;

      meridianRef.current.rotation.z -= 0.03 * dt;
    }

    if (beaconsRef.current) {
      beaconsRef.current.rotation.z += (0.3 + velBoost * 0.6) * dt;
      beaconsRef.current.rotation.y = Math.sin(t * 0.3) * 0.25;
    }

    if (dustPtsRef.current) {
      const attr = dustPtsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < dustCount; i++) {
        const ix = i * 3;
        const iy = i * 3 + 1;
        const spd = dustMeta[i * 2] * (1 + velBoost * 2.2);
        const phase = dustMeta[i * 2 + 1];
        arr[iy] -= spd * dt;
        arr[ix] += Math.sin(t * 0.5 + phase) * 0.04 * dt + px * 0.04 * dt;
        if (arr[iy] < -4.8) {
          arr[iy] = 4.8;
          arr[ix] = (Math.random() - 0.5) * 16;
        }
      }
      attr.needsUpdate = true;
    }
  });

  const ringColorInk = isLight ? '#202A56' : '#F0F5FF';
  const coreColor = isLight ? '#2B3970' : '#4C3375';
  const emissiveCore = isLight ? '#F7E4A4' : '#9B72F2';
  const constellationColor = isLight ? '#202A56' : '#C8B6FF';

  return (
    <group>
      {/* Responsive Lighting */}
      <ambientLight intensity={isLight ? 1.15 : 0.88} />
      <directionalLight position={[4, 5, 6]} intensity={isLight ? 1.65 : 1.45} color="#F7E4A4" />
      <pointLight
        ref={cursorLightRef}
        position={[0, 0, 3.8]}
        intensity={isLight ? 2.5 : 3.2}
        distance={14}
        color={isLight ? '#F7E4A4' : '#D2BAFF'}
      />

      {/* Soft Aurora Halo Glow (zero blotchy lines) */}
      <sprite ref={haloRef} position={[2.4, 0.5, -3.5]} scale={[9.5, 9.5, 1]}>
        <spriteMaterial map={haloTex} transparent opacity={isLight ? 0.65 : 0.78} depthWrite={false} />
      </sprite>

      {/* Interactive Constellation Star Network */}
      <lineSegments ref={constellationLinesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[linePosBuffer, 3]} />
        </bufferGeometry>
        <lineBasicMaterial
          color={constellationColor}
          transparent
          opacity={isLight ? 0.16 : 0.24}
        />
      </lineSegments>

      <points ref={constellationPtsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[nodePosBuffer, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={goldStarTex}
          size={isLight ? 0.19 : 0.22}
          transparent
          opacity={isLight ? 0.72 : 0.86}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {/* Floating Multi-Depth 3D Geometric Star Prisms */}
      {prisms.map((spec, idx) => (
        <mesh
          key={`prism-${idx}`}
          ref={(el) => {
            prismRefs.current[idx] = el;
          }}
          position={spec.basePos}
          scale={spec.scale}
        >
          <octahedronGeometry args={[1, 0]} />
          {spec.isGold ? (
            <meshStandardMaterial
              color="#F7E4A4"
              emissive="#F7E4A4"
              emissiveIntensity={0.28}
              metalness={0.6}
              roughness={0.22}
              transparent
              opacity={isLight ? 0.72 : 0.8}
            />
          ) : (
            <meshBasicMaterial
              color={ringColorInk}
              wireframe
              transparent
              opacity={isLight ? 0.34 : 0.42}
            />
          )}
        </mesh>
      ))}

      {/* Large Subtle Celestial Meridian Ring Framing the Background */}
      <mesh ref={meridianRef} position={[0, 0, -4.6]} rotation={[0.18, 0.1, 0]}>
        <torusGeometry args={[5.4, 0.008, 8, 160]} />
        <meshBasicMaterial color={constellationColor} transparent opacity={isLight ? 0.14 : 0.22} />
      </mesh>

      {/* Hero Kinetic 3D Celestial Orrery Sculpture */}
      <group ref={orreryRef} position={[2.4, 0.5, -1.5]}>
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.58, 1]} />
          <meshStandardMaterial
            color={coreColor}
            emissive={emissiveCore}
            emissiveIntensity={isLight ? 0.32 : 0.48}
            metalness={0.35}
            roughness={0.18}
            transparent
            opacity={isLight ? 0.26 : 0.48}
          />
        </mesh>

        <mesh ref={coreWireRef}>
          <icosahedronGeometry args={[0.84, 1]} />
          <meshBasicMaterial
            color="#F7E4A4"
            wireframe
            transparent
            opacity={isLight ? 0.45 : 0.58}
          />
        </mesh>

        <mesh ref={ring1Ref} rotation={[0.52, 0.25, 0]}>
          <torusGeometry args={[1.48, 0.02, 16, 120]} />
          <meshStandardMaterial
            color="#F7E4A4"
            emissive="#F7E4A4"
            emissiveIntensity={0.38}
            metalness={0.7}
            roughness={0.22}
            transparent
            opacity={isLight ? 0.92 : 0.96}
          />
        </mesh>

        <mesh ref={ring2Ref} rotation={[-0.45, -0.65, 0.3]}>
          <torusGeometry args={[2.02, 0.014, 12, 120]} />
          <meshBasicMaterial
            color={ringColorInk}
            transparent
            opacity={isLight ? 0.32 : 0.45}
          />
        </mesh>

        <mesh ref={ring3Ref} rotation={[-0.38, 0.42, -0.2]}>
          <torusGeometry args={[2.62, 0.01, 10, 120]} />
          <meshBasicMaterial
            color="#F7E4A4"
            transparent
            opacity={isLight ? 0.48 : 0.42}
          />
        </mesh>

        <group ref={beaconsRef} rotation={[0.4, 0.2, 0]}>
          {beaconAngles.map((ang, i) => {
            const rad = i % 2 === 0 ? 2.02 : 1.48;
            return (
              <mesh
                key={ang}
                position={[Math.cos(ang) * rad, Math.sin(ang) * rad, (i % 3 - 1) * 0.25]}
                rotation={[ang, ang * 0.5, 0]}
              >
                <octahedronGeometry args={[i % 2 === 0 ? 0.085 : 0.06, 0]} />
                <meshStandardMaterial
                  color="#F7E4A4"
                  emissive="#F7E4A4"
                  emissiveIntensity={0.55}
                  metalness={0.6}
                  roughness={0.2}
                />
              </mesh>
            );
          })}
        </group>
      </group>

      {/* Ambient Stardust Motes */}
      <points ref={dustPtsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dustPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={primaryStarTex}
          size={isLight ? 0.15 : 0.18}
          transparent
          opacity={isLight ? 0.48 : 0.78}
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
      <CelestialWorldScene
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

import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ThemeMode } from '@/types';

interface SceneProps {
  theme: ThemeMode;
  lowPower: boolean;
  reducedMotion: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}

function createStarSpriteTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 64, 64);
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 28);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.75)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    // 4-point anime star flare
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(32, 4);
    ctx.lineTo(36, 28);
    ctx.lineTo(60, 32);
    ctx.lineTo(36, 36);
    ctx.lineTo(32, 60);
    ctx.lineTo(28, 36);
    ctx.lineTo(4, 32);
    ctx.lineTo(28, 28);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const AstrolabeRig: React.FC<SceneProps> = ({ theme, lowPower, reducedMotion, pointerRef }) => {
  const rigRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const midRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const crystalsRef = useRef<THREE.Group>(null);
  const snowPointsRef = useRef<THREE.Points>(null);

  const starTexture = useMemo(() => createStarSpriteTexture(), []);

  useEffect(() => {
    return () => {
      starTexture.dispose();
    };
  }, [starTexture]);

  const colors = useMemo(() => {
    if (theme === 'light') {
      return {
        ringPrimary: '#202A56',
        ringAccent: '#F7E4A4',
        crystalBody: '#202A56',
        crystalCore: '#F7E4A4',
        particlePrimary: '#202A56',
        particleGold: '#F7E4A4',
      };
    }
    return {
      ringPrimary: '#F0F5FF',
      ringAccent: '#F7E4A4',
      crystalBody: '#F0F5FF',
      crystalCore: '#F7E4A4',
      particlePrimary: '#F0F5FF',
      particleGold: '#F7E4A4',
    };
  }, [theme]);

  const particleCount = lowPower ? 75 : 190;

  const { positions, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const spd = new Float32Array(particleCount);
    const phs = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 9.5;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 4.2 - 0.8;
      spd[i] = 0.08 + Math.random() * 0.14;
      phs[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, speeds: spd, phases: phs };
  }, [particleCount]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;

    if (rigRef.current) {
      const targetX = reducedMotion ? 0 : pointerRef.current.x * 0.22;
      const targetY = reducedMotion ? 0 : pointerRef.current.y * 0.14;
      rigRef.current.position.x = THREE.MathUtils.lerp(rigRef.current.position.x, targetX, 0.05);
      rigRef.current.position.y = THREE.MathUtils.lerp(rigRef.current.position.y, targetY, 0.05);
      rigRef.current.rotation.y = THREE.MathUtils.lerp(
        rigRef.current.rotation.y,
        reducedMotion ? 0 : pointerRef.current.x * 0.06,
        0.05
      );
      rigRef.current.rotation.x = THREE.MathUtils.lerp(
        rigRef.current.rotation.x,
        reducedMotion ? 0 : -pointerRef.current.y * 0.04,
        0.05
      );
    }

    if (reducedMotion) return;

    if (outerRingRef.current) {
      outerRingRef.current.rotation.z += dt * 0.045;
    }
    if (midRingRef.current) {
      midRingRef.current.rotation.z -= dt * 0.065;
      midRingRef.current.rotation.x = 0.42 + Math.sin(elapsed * 0.25) * 0.04;
    }
    if (innerRingRef.current) {
      innerRingRef.current.rotation.z += dt * 0.09;
    }

    if (crystalsRef.current) {
      crystalsRef.current.children.forEach((child, idx) => {
        child.rotation.y += dt * (0.18 + idx * 0.05);
        child.position.y += Math.sin(elapsed * 0.8 + idx * 1.9) * 0.0014;
      });
    }

    if (snowPointsRef.current) {
      const attr = snowPointsRef.current.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < particleCount; i++) {
        const iy = i * 3 + 1;
        const ix = i * 3;
        arr[iy] -= speeds[i] * dt;
        arr[ix] += Math.sin(elapsed * 0.55 + phases[i]) * 0.06 * dt;
        if (arr[iy] < -3.8) {
          arr[iy] = 3.8;
          arr[ix] = (Math.random() - 0.5) * 9.5;
        }
      }
      attr.needsUpdate = true;
    }
  });

  const crystalPositions: Array<[number, number, number, number]> = [
    [-2.5, 1.45, -0.6, 0.22],
    [2.35, -1.1, -0.4, 0.19],
    [2.05, 1.7, -1.1, 0.14],
  ];

  return (
    <group ref={rigRef}>
      {/* Celestial Astrolabe Rings */}
      <group position={[0, 0.05, -1.2]}>
        <mesh ref={outerRingRef} rotation={[0.25, -0.18, 0]}>
          <torusGeometry args={[2.55, 0.011, 12, 96]} />
          <meshBasicMaterial color={colors.ringPrimary} transparent opacity={0.34} />
        </mesh>

        <mesh ref={midRingRef} rotation={[0.42, 0.3, 0]}>
          <torusGeometry args={[2.05, 0.014, 12, 84]} />
          <meshBasicMaterial color={colors.ringAccent} transparent opacity={0.78} />
        </mesh>

        <mesh ref={innerRingRef} rotation={[-0.22, 0.2, 0]}>
          <torusGeometry args={[1.45, 0.009, 10, 72]} />
          <meshBasicMaterial color={colors.ringPrimary} transparent opacity={0.28} />
        </mesh>

        {/* Subtle Crescent Ring Arc */}
        <mesh position={[-1.4, 1.25, 0.2]} rotation={[0.1, 0.2, 0.55]}>
          <torusGeometry args={[0.38, 0.016, 10, 48, Math.PI * 1.35]} />
          <meshBasicMaterial color={colors.ringAccent} transparent opacity={0.9} />
        </mesh>
      </group>

      {/* Floating Crystal Lantern Prisms */}
      <group ref={crystalsRef}>
        {crystalPositions.map(([x, y, z, scale], idx) => (
          <group key={idx} position={[x, y, z]}>
            <mesh scale={[scale * 0.72, scale * 1.25, scale * 0.72]}>
              <octahedronGeometry args={[1, 0]} />
              <meshBasicMaterial color={colors.crystalCore} transparent opacity={0.85} />
            </mesh>
            <mesh scale={[scale * 0.78, scale * 1.32, scale * 0.78]}>
              <octahedronGeometry args={[1, 0]} />
              <meshBasicMaterial color={colors.crystalBody} wireframe transparent opacity={0.55} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Slow-Drifting Snow-Star Petals */}
      <points ref={snowPointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={starTexture}
          color={colors.particleGold}
          size={lowPower ? 0.16 : 0.19}
          transparent
          opacity={theme === 'light' ? 0.92 : 0.88}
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
}

const LandingCelestialCanvas: React.FC<LandingCelestialCanvasProps> = ({
  theme,
  lowPower,
  reducedMotion,
  paused,
  pointerRef,
}) => {
  return (
    <Canvas
      dpr={lowPower ? [1, 1.25] : [1, 1.75]}
      frameloop={paused || reducedMotion ? 'demand' : 'always'}
      camera={{ position: [0, 0, 5.4], fov: 42 }}
      gl={{ alpha: true, antialias: !lowPower, powerPreference: 'low-power' }}
      onCreated={({ gl }) => {
        gl.setClearAlpha(0);
      }}
      className="h-full w-full"
    >
      <AstrolabeRig
        theme={theme}
        lowPower={lowPower}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
      />
    </Canvas>
  );
};

export default LandingCelestialCanvas;

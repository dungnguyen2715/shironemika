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

function createSoftPetalTexture(isLight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 64, 64);
    const grad = ctx.createRadialGradient(32, 32, 1, 32, 32, 26);
    if (isLight) {
      grad.addColorStop(0, 'rgba(32,42,86,0.85)');
      grad.addColorStop(0.4, 'rgba(32,42,86,0.3)');
      grad.addColorStop(1, 'rgba(32,42,86,0)');
    } else {
      grad.addColorStop(0, 'rgba(247,228,164,0.95)');
      grad.addColorStop(0.4, 'rgba(247,228,164,0.35)');
      grad.addColorStop(1, 'rgba(247,228,164,0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    ctx.fillStyle = isLight ? '#202A56' : '#F7E4A4';
    ctx.beginPath();
    ctx.moveTo(32, 10);
    ctx.lineTo(35, 29);
    ctx.lineTo(54, 32);
    ctx.lineTo(35, 35);
    ctx.lineTo(32, 54);
    ctx.lineTo(29, 35);
    ctx.lineTo(10, 32);
    ctx.lineTo(29, 29);
    ctx.closePath();
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function createLunarGlowTexture(isLight: boolean): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.clearRect(0, 0, 256, 256);
    const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 118);
    if (isLight) {
      grad.addColorStop(0, 'rgba(247,228,164,0.68)');
      grad.addColorStop(0.35, 'rgba(247,228,164,0.28)');
      grad.addColorStop(0.7, 'rgba(32,42,86,0.06)');
      grad.addColorStop(1, 'rgba(32,42,86,0)');
    } else {
      grad.addColorStop(0, 'rgba(247,228,164,0.75)');
      grad.addColorStop(0.38, 'rgba(240,245,255,0.22)');
      grad.addColorStop(0.72, 'rgba(240,245,255,0.05)');
      grad.addColorStop(1, 'rgba(240,245,255,0)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const crescentVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const crescentFragmentShader = `
  uniform vec3 uColor;
  uniform float uOpacity;
  varying vec2 vUv;

  void main() {
    vec2 p = (vUv - 0.5) * 2.0;
    float outer = length(p);
    float inner = length(p - vec2(0.24, 0.16));
    float outerMask = smoothstep(0.68, 0.65, outer);
    float innerMask = smoothstep(0.55, 0.59, inner);
    float crescent = outerMask * innerMask;
    float halo = exp(-outer * 3.1) * 0.25;
    float alpha = clamp(crescent * uOpacity + halo, 0.0, 1.0);
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const mistVertexShader = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const mistFragmentShader = `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uOpacity;
  uniform float uSeed;
  varying vec2 vUv;

  void main() {
    float wave = sin(vUv.x * 4.2 + uTime * 0.15 + uSeed) * 0.09
               + cos(vUv.x * 2.1 - uTime * 0.10 + uSeed * 2.0) * 0.06;
    float yDist = abs(vUv.y - (0.5 + wave));
    float verticalFade = smoothstep(0.32, 0.02, yDist);
    float edgeEnvelopeY = smoothstep(0.0, 0.24, vUv.y) * smoothstep(1.0, 0.76, vUv.y);
    float edgeEnvelopeX = smoothstep(0.0, 0.18, vUv.x) * smoothstep(1.0, 0.82, vUv.x);
    float alpha = verticalFade * edgeEnvelopeY * edgeEnvelopeX * uOpacity;
    gl_FragColor = vec4(uColor, alpha);
  }
`;

const MoonlitObservatoryScene: React.FC<SceneProps> = ({
  theme,
  lowPower,
  reducedMotion,
  pointerRef,
}) => {
  const rigRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const goldPointsRef = useRef<THREE.Points>(null);

  const isLight = theme === 'light';
  const petalTexture = useMemo(() => createSoftPetalTexture(isLight), [isLight]);
  const goldPetalTexture = useMemo(() => createSoftPetalTexture(false), []);
  const lunarTexture = useMemo(() => createLunarGlowTexture(isLight), [isLight]);

  const crescentMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: crescentVertexShader,
      fragmentShader: crescentFragmentShader,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uColor: { value: new THREE.Color(isLight ? '#F7E4A4' : '#F7E4A4') },
        uOpacity: { value: isLight ? 0.96 : 0.92 },
      },
    });
  }, [isLight]);

  const mistMaterials = useMemo(() => {
    const colorHex = isLight ? '#202A56' : '#F0F5FF';
    const goldHex = '#F7E4A4';
    return [
      new THREE.ShaderMaterial({
        vertexShader: mistVertexShader,
        fragmentShader: mistFragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(colorHex) },
          uOpacity: { value: isLight ? 0.11 : 0.13 },
          uSeed: { value: 0.4 },
        },
      }),
      new THREE.ShaderMaterial({
        vertexShader: mistVertexShader,
        fragmentShader: mistFragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(goldHex) },
          uOpacity: { value: isLight ? 0.28 : 0.18 },
          uSeed: { value: 2.1 },
        },
      }),
      new THREE.ShaderMaterial({
        vertexShader: mistVertexShader,
        fragmentShader: mistFragmentShader,
        transparent: true,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: new THREE.Color(colorHex) },
          uOpacity: { value: isLight ? 0.08 : 0.09 },
          uSeed: { value: 4.3 },
        },
      }),
    ];
  }, [isLight]);

  useEffect(() => {
    return () => {
      petalTexture.dispose();
      lunarTexture.dispose();
    };
  }, [petalTexture, lunarTexture]);

  useEffect(() => {
    return () => {
      goldPetalTexture.dispose();
      crescentMaterial.dispose();
    };
  }, [goldPetalTexture, crescentMaterial]);

  useEffect(() => {
    return () => {
      mistMaterials.forEach((m) => m.dispose());
    };
  }, [mistMaterials]);

  const particleCount = lowPower ? 32 : 68;
  const goldCount = lowPower ? 16 : 34;

  const { positions, speeds, phases } = useMemo(() => {
    const pos = new Float32Array(particleCount * 3);
    const spd = new Float32Array(particleCount);
    const phs = new Float32Array(particleCount);
    for (let i = 0; i < particleCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 3.5 - 0.4;
      spd[i] = 0.045 + Math.random() * 0.08;
      phs[i] = Math.random() * Math.PI * 2;
    }
    return { positions: pos, speeds: spd, phases: phs };
  }, [particleCount]);

  const { goldPositions, goldSpeeds, goldPhases } = useMemo(() => {
    const pos = new Float32Array(goldCount * 3);
    const spd = new Float32Array(goldCount);
    const phs = new Float32Array(goldCount);
    for (let i = 0; i < goldCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 11;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 7.5;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 2.5;
      spd[i] = 0.04 + Math.random() * 0.065;
      phs[i] = Math.random() * Math.PI * 2;
    }
    return { goldPositions: pos, goldSpeeds: spd, goldPhases: phs };
  }, [goldCount]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const elapsed = state.clock.elapsedTime;

    if (rigRef.current) {
      const targetX = reducedMotion ? 0 : pointerRef.current.x * 0.08;
      const targetY = reducedMotion ? 0 : pointerRef.current.y * 0.05;
      rigRef.current.position.x = THREE.MathUtils.lerp(rigRef.current.position.x, targetX, 0.04);
      rigRef.current.position.y = THREE.MathUtils.lerp(rigRef.current.position.y, targetY, 0.04);
    }

    if (reducedMotion) return;

    mistMaterials.forEach((mat, i) => {
      mat.uniforms.uTime.value = elapsed * (0.8 + i * 0.15);
    });

    const updateDrift = (
      pts: THREE.Points | null,
      count: number,
      spds: Float32Array,
      phs: Float32Array
    ) => {
      if (!pts) return;
      const attr = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < count; i++) {
        const iy = i * 3 + 1;
        const ix = i * 3;
        arr[iy] -= spds[i] * dt;
        arr[ix] += Math.sin(elapsed * 0.4 + phs[i]) * 0.035 * dt;
        if (arr[iy] < -3.8) {
          arr[iy] = 3.8;
          arr[ix] = (Math.random() - 0.5) * 11.5;
        }
      }
      attr.needsUpdate = true;
    };

    updateDrift(pointsRef.current, particleCount, speeds, phases);
    updateDrift(goldPointsRef.current, goldCount, goldSpeeds, goldPhases);
  });

  const lineColor = isLight ? '#202A56' : '#F0F5FF';

  return (
    <group ref={rigRef}>
      {/* Upper-Left Moonlit Glow & Tapered Crescent Moon (high in sky, clear of text) */}
      <group position={[-2.15, 0.95, -1.8]}>
        <mesh>
          <planeGeometry args={[5.2, 5.2]} />
          <meshBasicMaterial map={lunarTexture} transparent depthWrite={false} />
        </mesh>

        {/* Fine Celestial Orbital Hairline */}
        <mesh>
          <ringGeometry args={[1.05, 1.064, 96]} />
          <meshBasicMaterial color={lineColor} transparent opacity={isLight ? 0.18 : 0.28} />
        </mesh>

        {/* Tapered Shader Crescent Moon */}
        <mesh material={crescentMaterial} position={[0, 0, 0.02]}>
          <planeGeometry args={[1.4, 1.4]} />
        </mesh>
      </group>

      {/* Three Glacial Mist Ribbons Across the Horizon (with edge envelopes so zero seams show) */}
      <mesh position={[0, -0.35, -1.4]} material={mistMaterials[0]}>
        <planeGeometry args={[16, 3.6]} />
      </mesh>
      <mesh position={[0.4, 0.3, -1.55]} material={mistMaterials[1]}>
        <planeGeometry args={[16, 3.2]} />
      </mesh>
      <mesh position={[-0.3, -0.95, -1.1]} material={mistMaterials[2]}>
        <planeGeometry args={[16, 3.4]} />
      </mesh>

      {/* Primary Snow-Star Motes */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={petalTexture}
          color="#ffffff"
          size={lowPower ? 0.12 : 0.14}
          transparent
          opacity={isLight ? 0.65 : 0.8}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      {/* Golden Star Highlights */}
      <points ref={goldPointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[goldPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={goldPetalTexture}
          color="#F7E4A4"
          size={lowPower ? 0.14 : 0.17}
          transparent
          opacity={isLight ? 0.82 : 0.88}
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
      dpr={lowPower ? [1, 1.25] : [1, 1.6]}
      frameloop={paused || reducedMotion ? 'demand' : 'always'}
      camera={{ position: [0, 0, 5.2], fov: 42 }}
      gl={{ alpha: false, antialias: !lowPower, powerPreference: 'low-power' }}
      className="h-full w-full"
    >
      <color attach="background" args={[theme === 'light' ? '#F0F5FF' : '#35234F']} />
      <MoonlitObservatoryScene
        theme={theme}
        lowPower={lowPower}
        reducedMotion={reducedMotion}
        pointerRef={pointerRef}
      />
    </Canvas>
  );
};

export default LandingCelestialCanvas;

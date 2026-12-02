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
    grad.addColorStop(0.45, 'rgba(247,228,164,0.22)');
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

const silkWaveVertexShader = `
  uniform float uTime;
  uniform float uScroll;
  uniform vec2 uMouse;
  varying vec2 vUv;
  varying float vElev;

  void main() {
    vUv = uv;
    vec3 pos = position;

    float waveA = sin(pos.x * 0.42 + uTime * 0.68 + uScroll * 3.2) * 0.62;
    float waveB = cos(pos.y * 0.62 - uTime * 0.48 + pos.x * 0.18) * 0.42;

    // Interactive cursor ripple across the wave plane
    vec2 mouseWorld = vec2(uMouse.x * 7.5, uMouse.y * 4.5);
    float dist = length(pos.xy - mouseWorld);
    float ripple = sin(dist * 2.2 - uTime * 3.4) * exp(-dist * 0.34) * 0.68;

    float elev = waveA + waveB + ripple;
    pos.z += elev;
    vElev = elev;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const silkWaveFragmentShader = `
  uniform vec3 uPrimaryColor;
  uniform vec3 uAccentColor;
  uniform float uBaseOpacity;
  varying vec2 vUv;
  varying float vElev;

  void main() {
    // Crisp, sleek topological starlight silk threads (Locomotive / Three.js style)
    float contour = abs(fract(vElev * 5.2 + 0.5) - 0.5);
    float ribbon = smoothstep(0.055, 0.007, contour);
    float secondary = smoothstep(0.035, 0.004, abs(fract(vElev * 2.6) - 0.5));
    float highlight = smoothstep(-0.2, 1.15, vElev);

    vec3 col = mix(uPrimaryColor, uAccentColor, ribbon * 0.72 + highlight * 0.28);

    // Vignette edge fade
    float fadeX = smoothstep(0.0, 0.16, vUv.x) * smoothstep(1.0, 0.84, vUv.x);
    float fadeY = smoothstep(0.0, 0.18, vUv.y) * smoothstep(1.0, 0.82, vUv.y);
    float alpha = (ribbon * 0.34 + secondary * 0.14 + highlight * 0.11) * uBaseOpacity * fadeX * fadeY;

    gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.72));
  }
`;

const CelestialWorldScene: React.FC<SceneProps> = ({
  theme,
  lowPower,
  reducedMotion,
  pointerRef,
  scrollRef,
  chapterRef,
}) => {
  const worldGroupRef = useRef<THREE.Group>(null);
  const orreryRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const coreWireRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const beaconsRef = useRef<THREE.Group>(null);
  const cursorLightRef = useRef<THREE.PointLight>(null);
  const starsPrimaryRef = useRef<THREE.Points>(null);
  const starsGoldRef = useRef<THREE.Points>(null);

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

  const waveMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      vertexShader: silkWaveVertexShader,
      fragmentShader: silkWaveFragmentShader,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uTime: { value: 0 },
        uScroll: { value: 0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uPrimaryColor: { value: new THREE.Color(isLight ? '#202A56' : '#8A6AD9') },
        uAccentColor: { value: new THREE.Color(isLight ? '#D9AE42' : '#F7E4A4') },
        uBaseOpacity: { value: isLight ? 0.56 : 0.85 },
      },
    });
  }, [isLight]);

  useEffect(() => {
    return () => {
      primaryStarTex.dispose();
      goldStarTex.dispose();
      waveMaterial.dispose();
    };
  }, [primaryStarTex, goldStarTex, waveMaterial]);

  const primaryCount = lowPower ? 65 : 150;
  const goldCount = lowPower ? 35 : 90;

  const { pPos, pMeta } = useMemo(() => {
    const pos = new Float32Array(primaryCount * 3);
    const meta = new Float32Array(primaryCount * 2);
    for (let i = 0; i < primaryCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 11;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 6 - 1.2;
      meta[i * 2] = 0.08 + Math.random() * 0.16;
      meta[i * 2 + 1] = Math.random() * Math.PI * 2;
    }
    return { pPos: pos, pMeta: meta };
  }, [primaryCount]);

  const { gPos, gMeta } = useMemo(() => {
    const pos = new Float32Array(goldCount * 3);
    const meta = new Float32Array(goldCount * 2);
    for (let i = 0; i < goldCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 5 - 0.5;
      meta[i * 2] = 0.06 + Math.random() * 0.14;
      meta[i * 2 + 1] = Math.random() * Math.PI * 2;
    }
    return { gPos: pos, gMeta: meta };
  }, [goldCount]);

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

    // Update GLSL silk wave uniforms
    waveMaterial.uniforms.uScroll.value = sp;
    waveMaterial.uniforms.uMouse.value.x = THREE.MathUtils.lerp(
      waveMaterial.uniforms.uMouse.value.x,
      px,
      0.08
    );
    waveMaterial.uniforms.uMouse.value.y = THREE.MathUtils.lerp(
      waveMaterial.uniforms.uMouse.value.y,
      py,
      0.08
    );
    if (!reducedMotion) {
      waveMaterial.uniforms.uTime.value = t;
    }

    // Cursor spotlight follows pointer in 3D space
    if (cursorLightRef.current) {
      cursorLightRef.current.position.x = THREE.MathUtils.lerp(
        cursorLightRef.current.position.x,
        px * 4.5,
        0.1
      );
      cursorLightRef.current.position.y = THREE.MathUtils.lerp(
        cursorLightRef.current.position.y,
        py * 2.8,
        0.1
      );
    }

    // Camera subtle parallax driven by mouse & scroll depth
    state.camera.position.x = THREE.MathUtils.lerp(
      state.camera.position.x,
      px * 0.42 + Math.sin(sp * Math.PI) * 0.45,
      0.05
    );
    state.camera.position.y = THREE.MathUtils.lerp(
      state.camera.position.y,
      py * 0.28 + (sp - 0.3) * -0.25,
      0.05
    );
    state.camera.position.z = THREE.MathUtils.lerp(
      state.camera.position.z,
      6.4 - Math.sin(sp * Math.PI) * 0.85,
      0.05
    );
    state.camera.lookAt(0, 0, -0.5);

    // Sculptural Orrery motion across scroll chapters + cursor tilt (framed clear of body text)
    if (orreryRef.current) {
      const targetOrreryX = 2.45 - sp * 3.4 + (ch === 1 ? -0.45 : ch === 2 ? 0.45 : 0);
      const targetOrreryY = 0.55 + Math.sin(sp * Math.PI * 1.4) * 0.4;
      orreryRef.current.position.x = THREE.MathUtils.lerp(
        orreryRef.current.position.x,
        targetOrreryX,
        0.055
      );
      orreryRef.current.position.y = THREE.MathUtils.lerp(
        orreryRef.current.position.y,
        targetOrreryY,
        0.055
      );
      orreryRef.current.rotation.y = THREE.MathUtils.lerp(
        orreryRef.current.rotation.y,
        px * 0.38 + sp * 1.9,
        0.06
      );
      orreryRef.current.rotation.x = THREE.MathUtils.lerp(
        orreryRef.current.rotation.x,
        -py * 0.25 + sp * 0.6,
        0.06
      );
    }

    if (reducedMotion) return;

    const velBoost = Math.abs(scrollRef.current.velocity) * 1.8;

    if (coreRef.current && coreWireRef.current) {
      coreRef.current.rotation.y += (0.28 + velBoost * 0.4) * dt;
      coreRef.current.rotation.x += 0.14 * dt;
      const pulse = 1 + Math.sin(t * 1.7) * 0.045 + velBoost * 0.05;
      coreRef.current.scale.setScalar(pulse);
      coreWireRef.current.rotation.y -= (0.22 + velBoost * 0.35) * dt;
      coreWireRef.current.rotation.z += 0.12 * dt;
      coreWireRef.current.scale.setScalar(1.06 + Math.cos(t * 1.4) * 0.04);
    }

    if (ring1Ref.current && ring2Ref.current && ring3Ref.current) {
      ring1Ref.current.rotation.z += (0.24 + velBoost * 0.5) * dt;
      ring1Ref.current.rotation.x = 0.52 + Math.sin(t * 0.4 + sp * 2.0) * 0.22;

      ring2Ref.current.rotation.z -= (0.18 + velBoost * 0.4) * dt;
      ring2Ref.current.rotation.y = -0.65 + sp * 1.1;
      const r2Scale = 1 + sp * 0.14 + ch * 0.03;
      ring2Ref.current.scale.setScalar(THREE.MathUtils.lerp(ring2Ref.current.scale.x, r2Scale, 0.06));

      ring3Ref.current.rotation.z += 0.11 * dt;
      ring3Ref.current.rotation.x = -0.38 + py * 0.22;
      const r3Scale = 1 + Math.sin(sp * Math.PI) * 0.18;
      ring3Ref.current.scale.setScalar(THREE.MathUtils.lerp(ring3Ref.current.scale.x, r3Scale, 0.06));
    }

    if (beaconsRef.current) {
      beaconsRef.current.rotation.z += (0.3 + velBoost * 0.6) * dt;
      beaconsRef.current.rotation.y = Math.sin(t * 0.3) * 0.25;
    }

    const driftStars = (
      pts: THREE.Points | null,
      count: number,
      meta: Float32Array
    ) => {
      if (!pts) return;
      const attr = pts.geometry.getAttribute('position') as THREE.BufferAttribute;
      const arr = attr.array as Float32Array;
      for (let i = 0; i < count; i++) {
        const ix = i * 3;
        const iy = i * 3 + 1;
        const spd = meta[i * 2] * (1 + velBoost * 2.5);
        const phase = meta[i * 2 + 1];
        arr[iy] -= spd * dt;
        arr[ix] += Math.sin(t * 0.5 + phase) * 0.05 * dt + px * 0.04 * dt;
        if (arr[iy] < -5.5) {
          arr[iy] = 5.5;
          arr[ix] = (Math.random() - 0.5) * 18;
        }
      }
      attr.needsUpdate = true;
    };

    driftStars(starsPrimaryRef.current, primaryCount, pMeta);
    driftStars(starsGoldRef.current, goldCount, gMeta);
  });

  const ringColorInk = isLight ? '#202A56' : '#F0F5FF';
  const coreColor = isLight ? '#2B3970' : '#4C3375';
  const emissiveCore = isLight ? '#F7E4A4' : '#9B72F2';

  return (
    <group ref={worldGroupRef}>
      {/* Responsive Lighting */}
      <ambientLight intensity={isLight ? 1.1 : 0.85} />
      <directionalLight position={[4, 5, 6]} intensity={isLight ? 1.6 : 1.4} color="#F7E4A4" />
      <pointLight
        ref={cursorLightRef}
        position={[0, 0, 3.8]}
        intensity={isLight ? 2.4 : 3.2}
        distance={14}
        color={isLight ? '#F7E4A4' : '#D2BAFF'}
      />

      {/* Flowing Interactive GLSL Silk Wave Field */}
      <mesh position={[0, -0.4, -4.4]} rotation={[-0.38, 0, 0]} material={waveMaterial}>
        <planeGeometry args={[28, 16, lowPower ? 36 : 72, lowPower ? 24 : 44]} />
      </mesh>

      {/* Hero Kinetic 3D Celestial Orrery Sculpture */}
      <group ref={orreryRef} position={[2.45, 0.55, -1.5]}>
        {/* Inner Translucent Faceted Crystal Core */}
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.58, 1]} />
          <meshStandardMaterial
            color={coreColor}
            emissive={emissiveCore}
            emissiveIntensity={isLight ? 0.32 : 0.45}
            metalness={0.35}
            roughness={0.18}
            transparent
            opacity={isLight ? 0.28 : 0.46}
          />
        </mesh>

        {/* Outer Faceted Polyhedral Wireframe */}
        <mesh ref={coreWireRef}>
          <icosahedronGeometry args={[0.84, 1]} />
          <meshBasicMaterial
            color="#F7E4A4"
            wireframe
            transparent
            opacity={isLight ? 0.45 : 0.55}
          />
        </mesh>

        {/* Three Nested Gimbal Rings */}
        <mesh ref={ring1Ref} rotation={[0.52, 0.25, 0]}>
          <torusGeometry args={[1.48, 0.02, 16, 120]} />
          <meshStandardMaterial
            color="#F7E4A4"
            emissive="#F7E4A4"
            emissiveIntensity={0.35}
            metalness={0.7}
            roughness={0.22}
            transparent
            opacity={isLight ? 0.92 : 0.95}
          />
        </mesh>

        <mesh ref={ring2Ref} rotation={[-0.45, -0.65, 0.3]}>
          <torusGeometry args={[2.02, 0.014, 12, 120]} />
          <meshBasicMaterial
            color={ringColorInk}
            transparent
            opacity={isLight ? 0.34 : 0.45}
          />
        </mesh>

        <mesh ref={ring3Ref} rotation={[-0.38, 0.42, -0.2]}>
          <torusGeometry args={[2.62, 0.01, 10, 120]} />
          <meshBasicMaterial
            color="#F7E4A4"
            transparent
            opacity={isLight ? 0.48 : 0.38}
          />
        </mesh>

        {/* Orbiting Faceted Star Beacons */}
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

      {/* Layered Spatial Star Particles */}
      <points ref={starsPrimaryRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[pPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={primaryStarTex}
          size={isLight ? 0.16 : 0.2}
          transparent
          opacity={isLight ? 0.55 : 0.85}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      <points ref={starsGoldRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[gPos, 3]} />
        </bufferGeometry>
        <pointsMaterial
          map={goldStarTex}
          size={isLight ? 0.22 : 0.24}
          transparent
          opacity={isLight ? 0.78 : 0.88}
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

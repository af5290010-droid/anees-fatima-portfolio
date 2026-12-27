/**
 * Lazy-loaded 3D Hero background using React Three Fiber and @react-three/drei.
 * Renders a glowing neural-network sphere (nodes + connecting lines), floating
 * torus knot and icosahedron, and adaptive particle field with smooth mouse parallax.
 * Includes software-WebGL pacing, reduced-motion static fallback, and WebGL error handling.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { getAccentMeta } from '../../lib/theme';
import type { AccentTheme } from '../../types/portfolio';

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const rendererStr = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererStr);
  } catch {
    return true;
  }
}

function NeuralNetworkSphere({
  accentHex,
  secondaryHex,
  tertiaryHex,
  particleCount,
  reduceMotion,
}: {
  accentHex: string;
  secondaryHex: string;
  tertiaryHex: string;
  particleCount: number;
  reduceMotion: boolean;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const torusRef = useRef<THREE.Mesh>(null);
  const icoRef = useRef<THREE.Mesh>(null);

  const { nodePositions, linePositions, ambientPositions } = useMemo(() => {
    const nodeTotal = particleCount < 600 ? 44 : 82;
    const radius = 2.05;
    const nodes: number[] = [];
    const nodeVecs: THREE.Vector3[] = [];

    // Fibonacci sphere distribution for balanced neural node geometry
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < nodeTotal; i++) {
      const y = 1 - (i / (nodeTotal - 1)) * 2;
      const r = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const jitter = 0.92 + ((i * 37) % 19) / 110;
      const v = new THREE.Vector3(
        Math.cos(theta) * r * radius * jitter,
        y * radius * jitter,
        Math.sin(theta) * r * radius * jitter,
      );
      nodeVecs.push(v);
      nodes.push(v.x, v.y, v.z);
    }

    const lines: number[] = [];
    const threshold = particleCount < 600 ? 1.28 : 1.05;
    for (let i = 0; i < nodeVecs.length; i++) {
      for (let j = i + 1; j < nodeVecs.length; j++) {
        if (nodeVecs[i].distanceTo(nodeVecs[j]) < threshold) {
          lines.push(
            nodeVecs[i].x, nodeVecs[i].y, nodeVecs[i].z,
            nodeVecs[j].x, nodeVecs[j].y, nodeVecs[j].z,
          );
        }
      }
    }

    // Surrounding orbital starfield / particle dust
    const ambient = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const seed = (i + 1) * 1.6180339;
      const dist = 2.7 + ((seed * 17.3) % 4.8);
      const phi = Math.acos(1 - 2 * ((seed * 0.618) % 1));
      const lam = seed * 12.9898;
      ambient[i * 3] = Math.sin(phi) * Math.cos(lam) * dist;
      ambient[i * 3 + 1] = Math.sin(phi) * Math.sin(lam) * dist * 0.75;
      ambient[i * 3 + 2] = Math.cos(phi) * dist;
    }

    return {
      nodePositions: new Float32Array(nodes),
      linePositions: new Float32Array(lines),
      ambientPositions: ambient,
    };
  }, [particleCount]);

  useFrame((state, rawDelta) => {
    if (reduceMotion) return;
    const delta = Math.min(rawDelta, 0.05);
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.14;
      const targetX = state.pointer.y * 0.24;
      const targetZ = -state.pointer.x * 0.14;
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetX, delta * 2.2);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetZ, delta * 2.2);
    }
    if (torusRef.current) {
      torusRef.current.rotation.x += delta * 0.28;
      torusRef.current.rotation.y += delta * 0.22;
    }
    if (icoRef.current) {
      icoRef.current.rotation.y -= delta * 0.24;
      icoRef.current.rotation.z += delta * 0.18;
    }
  });

  return (
    <group position={[1.45, 0.05, 0]}>
      <group ref={groupRef}>
        {/* Neural connection edges */}
        <lineSegments>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[linePositions, 3]}
            />
          </bufferGeometry>
          <lineBasicMaterial
            color={accentHex}
            transparent
            opacity={0.34}
          />
        </lineSegments>

        {/* Neural nodes */}
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[nodePositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color={accentHex}
            size={0.09}
            sizeAttenuation
            transparent
            opacity={0.95}
          />
        </points>

        {/* Ambient particles */}
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[ambientPositions, 3]}
            />
          </bufferGeometry>
          <pointsMaterial
            color={secondaryHex}
            size={0.032}
            sizeAttenuation
            transparent
            opacity={0.62}
          />
        </points>

        {/* Subtle glowing inner core wireframe */}
        <mesh>
          <icosahedronGeometry args={[1.05, 1]} />
          <meshStandardMaterial
            color={secondaryHex}
            emissive={accentHex}
            emissiveIntensity={0.35}
            wireframe
            transparent
            opacity={0.32}
          />
        </mesh>
      </group>

      {/* Floating Torus Knot */}
      <Float speed={reduceMotion ? 0 : 1.4} rotationIntensity={0.2} floatIntensity={0.55}>
        <mesh ref={torusRef} position={[-2.1, 1.5, -1.4]} scale={0.48}>
          <torusKnotGeometry args={[1, 0.3, 64, 12]} />
          <meshStandardMaterial
            color={tertiaryHex}
            emissive={secondaryHex}
            emissiveIntensity={0.42}
            metalness={0.68}
            roughness={0.25}
            wireframe={false}
          />
        </mesh>
      </Float>

      {/* Floating Icosahedron */}
      <Float speed={reduceMotion ? 0 : 1.1} rotationIntensity={0.25} floatIntensity={0.45}>
        <mesh ref={icoRef} position={[2.2, -1.45, -0.8]} scale={0.52}>
          <icosahedronGeometry args={[1, 0]} />
          <meshStandardMaterial
            color={accentHex}
            emissive={accentHex}
            emissiveIntensity={0.35}
            metalness={0.72}
            roughness={0.22}
            wireframe
          />
        </mesh>
      </Float>
    </group>
  );
}

export function HeroSceneFallback({ accent }: { accent: AccentTheme }) {
  const meta = getAccentMeta(accent);
  const nodes = [
    { cx: 68, cy: 132, r: 3.5, c: meta.hex },
    { cx: 122, cy: 62, r: 2.8, c: meta.secondaryHex },
    { cx: 214, cy: 48, r: 3.6, c: meta.tertiaryHex },
    { cx: 312, cy: 96, r: 3.2, c: meta.hex },
    { cx: 356, cy: 186, r: 4, c: meta.secondaryHex },
    { cx: 326, cy: 292, r: 3.4, c: meta.tertiaryHex },
    { cx: 248, cy: 360, r: 3, c: meta.hex },
    { cx: 146, cy: 352, r: 3.4, c: meta.secondaryHex },
    { cx: 76, cy: 274, r: 2.8, c: meta.tertiaryHex },
    { cx: 210, cy: 204, r: 2.5, c: meta.hex },
    { cx: 162, cy: 140, r: 2.2, c: meta.secondaryHex },
    { cx: 276, cy: 158, r: 2.6, c: meta.tertiaryHex },
  ];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 0],
    [0, 10], [1, 10], [2, 11], [3, 11], [4, 11], [10, 9], [11, 9], [9, 6], [9, 7],
  ];

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className="absolute top-[14%] right-[4%] h-[480px] w-[480px] rounded-full opacity-30 blur-[115px]"
        style={{ background: `radial-gradient(circle, ${meta.hex}, ${meta.secondaryHex})` }}
      />
      <div
        className="absolute bottom-[10%] left-[8%] h-[340px] w-[340px] rounded-full opacity-20 blur-[110px]"
        style={{ background: `radial-gradient(circle, ${meta.tertiaryHex}, transparent)` }}
      />
      <svg
        className="absolute top-1/2 right-[2%] hidden h-[440px] w-[440px] -translate-y-1/2 opacity-55 lg:block xl:right-[6%]"
        viewBox="0 0 420 420"
        fill="none"
      >
        <circle cx="210" cy="210" r="192" stroke={meta.hex} strokeOpacity="0.22" strokeWidth="0.9" strokeDasharray="5 9" />
        <circle cx="210" cy="210" r="158" stroke={meta.secondaryHex} strokeOpacity="0.24" strokeWidth="0.8" />
        <ellipse cx="210" cy="210" rx="198" ry="88" stroke={meta.tertiaryHex} strokeOpacity="0.22" strokeWidth="0.9" transform="rotate(-24 210 210)" />
        <ellipse cx="210" cy="210" rx="184" ry="72" stroke={meta.hex} strokeOpacity="0.18" strokeWidth="0.8" transform="rotate(32 210 210)" />
        {edges.map(([a, b], idx) => (
          <line
            key={idx}
            x1={nodes[a].cx}
            y1={nodes[a].cy}
            x2={nodes[b].cx}
            y2={nodes[b].cy}
            stroke={meta.hex}
            strokeOpacity="0.28"
            strokeWidth="0.8"
          />
        ))}
        {nodes.map((n, idx) => (
          <g key={idx}>
            <circle cx={n.cx} cy={n.cy} r={n.r * 2.2} fill={n.c} fillOpacity="0.16" />
            <circle cx={n.cx} cy={n.cy} r={n.r} fill={n.c} fillOpacity="0.9" />
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function HeroScene({ accent }: { accent: AccentTheme }) {
  const prefersReduced = useReducedMotion();
  const [contextLost, setContextLost] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [softwareGl, setSoftwareGl] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    setSoftwareGl(detectSoftwareWebGL());
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  if (prefersReduced || contextLost || softwareGl) {
    return <HeroSceneFallback accent={accent} />;
  }

  const meta = getAccentMeta(accent);
  const particleCount = isMobile ? 400 : 1500;

  return (
    <div
      data-testid="hero-3d-canvas"
      aria-hidden="true"
      className="pointer-events-none absolute inset-0"
    >
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 6.8], fov: 48 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const handleLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          canvas.addEventListener('webglcontextlost', handleLost, false);
        }}
      >
        <ambientLight intensity={0.45} />
        <hemisphereLight args={['#a5f3fc', '#312e81', 0.85]} />
        <directionalLight position={[5, 5, 5]} intensity={1.3} color="#ffffff" />
        <pointLight position={[-4, -2, 3]} intensity={1.0} color={meta.secondaryHex} />
        <NeuralNetworkSphere
          accentHex={meta.hex}
          secondaryHex={meta.secondaryHex}
          tertiaryHex={meta.tertiaryHex}
          particleCount={particleCount}
          reduceMotion={prefersReduced}
        />
      </Canvas>
    </div>
  );
}

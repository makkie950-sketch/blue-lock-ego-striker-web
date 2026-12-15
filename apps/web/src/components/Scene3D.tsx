import { Canvas, useFrame } from "@react-three/fiber";
import { Line, OrbitControls } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

function StadiumStand({ side }: { side: "left" | "right" }) {
  const x = side === "left" ? -8.5 : 8.5;
  return (
    <group position={[x, 0, 0]}>
      {Array.from({ length: 5 }, (_, row) => (
        <mesh key={row} position={[0, 0.45 + row * 0.42, 0]} castShadow>
          <boxGeometry args={[2.2, 0.38, 18]} />
          <meshStandardMaterial color={row % 2 ? "#16334b" : "#1b4562"} roughness={0.85} />
        </mesh>
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <mesh key={i} position={[0, 2.65, -8 + i * 1.45]}>
          <boxGeometry args={[2.25, 0.08, 0.08]} />
          <meshStandardMaterial color="#48bfff" emissive="#1476aa" emissiveIntensity={0.45} />
        </mesh>
      ))}
    </group>
  );
}

function Goal({ z }: { z: number }) {
  return (
    <group position={[0, 0, z]}>
      <mesh position={[-2.1, 1.15, 0]}><boxGeometry args={[0.12, 2.3, 0.12]} /><meshStandardMaterial color="#dce9f3" metalness={0.55} /></mesh>
      <mesh position={[2.1, 1.15, 0]}><boxGeometry args={[0.12, 2.3, 0.12]} /><meshStandardMaterial color="#dce9f3" metalness={0.55} /></mesh>
      <mesh position={[0, 2.3, 0]}><boxGeometry args={[4.3, 0.12, 0.12]} /><meshStandardMaterial color="#dce9f3" metalness={0.55} /></mesh>
      <mesh position={[0, 1.1, -0.45]}><boxGeometry args={[4.1, 2.1, 0.04]} /><meshStandardMaterial color="#8acfff" wireframe transparent opacity={0.3} /></mesh>
    </group>
  );
}

function Ball() {
  const ball = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (ball.current) ball.current.rotation.y += delta * 0.55;
  });
  return (
    <group position={[0.1, 0.35, 0.5]}>
      <mesh ref={ball} castShadow>
        <icosahedronGeometry args={[0.34, 1]} />
        <meshStandardMaterial color="#f2f5f8" roughness={0.48} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.25, 0.018, 6, 32]} />
        <meshStandardMaterial color="#152638" />
      </mesh>
    </group>
  );
}

function Field() {
  const line = "#c8e7f5";
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[15, 25]} />
        <meshStandardMaterial color="#176044" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <planeGeometry args={[14.4, 24.4]} />
        <meshStandardMaterial color="#1b704d" roughness={1} />
      </mesh>
      <Line points={([[-7.2, 0.025, -12.2], [7.2, 0.025, -12.2], [7.2, 0.025, 12.2], [-7.2, 0.025, 12.2], [-7.2, 0.025, -12.2]] as [number, number, number][])} color={line} lineWidth={1.4} />
      <Line points={([[-7.2, 0.03, 0], [7.2, 0.03, 0]] as [number, number, number][])} color={line} lineWidth={1.2} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.035, 0]}>
        <ringGeometry args={[2.05, 2.09, 64]} />
        <meshBasicMaterial color={line} side={THREE.DoubleSide} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <circleGeometry args={[0.09, 24]} />
        <meshBasicMaterial color={line} />
      </mesh>
      <Goal z={-12.5} />
      <Goal z={12.5} />
      <StadiumStand side="left" />
      <StadiumStand side="right" />
      <Ball />
    </group>
  );
}

export default function Scene3D() {
  return (
    <Canvas
      shadows
      dpr={[1, 1.6]}
      camera={{ position: [13, 11, 17], fov: 42 }}
      gl={{ antialias: true, alpha: true }}
    >
      <color attach="background" args={["#071421"]} />
      <fog attach="fog" args={["#071421", 22, 48]} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[7, 13, 6]} intensity={2.1} castShadow shadow-mapSize={[1024, 1024]} />
      <pointLight position={[-8, 5, -5]} color="#168dce" intensity={22} distance={24} />
      <Field />
      <OrbitControls enablePan={false} minDistance={12} maxDistance={31} maxPolarAngle={Math.PI / 2.15} target={[0, 0, 0]} />
    </Canvas>
  );
}
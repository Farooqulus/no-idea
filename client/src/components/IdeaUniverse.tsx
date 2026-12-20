import { Float, Line, OrbitControls, Sparkles, Stars } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useState } from "react";
import type { Group, Mesh } from "three";

export type UniversePortal = {
  id: "ideator" | "developer" | "rover" | "community";
  label: string;
  kicker: string;
  route: string;
  position: [number, number, number];
  color: string;
};

const portals: UniversePortal[] = [
  { id: "ideator", label: "IDEATOR", kicker: "shape the signal", route: "/login?role=ideator", position: [-1.55, 0.65, 0.2], color: "#d7a262" },
  { id: "developer", label: "DEVELOPER", kicker: "find the next build", route: "/login?role=developer", position: [1.55, 0.65, -0.1], color: "#9fb7c8" },
  { id: "rover", label: "ROVER", kicker: "ask a smaller question", route: "/rover", position: [-1.15, -1.15, 0.3], color: "#94ad96" },
  { id: "community", label: "COMMUNITY", kicker: "ideas in the open", route: "/idea-market", position: [1.2, -1.12, -0.15], color: "#c9a9cf" },
];

type PlanetProps = {
  portal: UniversePortal;
  onNavigate: (route: string) => void;
};

function Planet({ portal, onNavigate }: PlanetProps) {
  const mesh = useRef<Mesh>(null);
  const [hovered, setHovered] = useState(false);
  useFrame((_, delta) => {
    if (mesh.current) mesh.current.rotation.y += delta * (hovered ? 0.8 : 0.2);
  });
  return (
    <Float speed={hovered ? 3 : 1.5} rotationIntensity={hovered ? 0.45 : 0.15} floatIntensity={hovered ? 0.8 : 0.35}>
      <group position={portal.position}>
        <mesh
          ref={mesh}
          scale={hovered ? 1.18 : 1}
          onClick={(event) => { event.stopPropagation(); onNavigate(portal.route); }}
          onPointerOver={(event) => { event.stopPropagation(); setHovered(true); }}
          onPointerOut={() => setHovered(false)}
        >
          <sphereGeometry args={[0.34, 24, 24]} />
          <meshStandardMaterial color={portal.color} emissive={portal.color} emissiveIntensity={hovered ? 1.1 : 0.35} roughness={0.48} metalness={0.3} />
        </mesh>
        <mesh scale={hovered ? 1.6 : 1.35}>
          <sphereGeometry args={[0.34, 16, 16]} />
          <meshBasicMaterial color={portal.color} transparent opacity={hovered ? 0.14 : 0.06} wireframe />
        </mesh>
        {hovered && <pointLight color={portal.color} intensity={1.5} distance={2.2} />}
      </group>
    </Float>
  );
}

function UniverseScene({ onNavigate }: { onNavigate: (route: string) => void }) {
  const group = useRef<Group>(null);
  useFrame(({ mouse, clock }) => {
    if (!group.current) return;
    group.current.rotation.y += (mouse.x * 0.08 - group.current.rotation.y) * 0.035;
    group.current.rotation.x += (-mouse.y * 0.05 - group.current.rotation.x) * 0.035;
    group.current.position.y = Math.sin(clock.getElapsedTime() * 0.35) * 0.035;
  });
  return (
    <>
      <ambientLight intensity={0.32} />
      <pointLight position={[0, 0, 2]} intensity={2.1} color="#d7a262" />
      <pointLight position={[-3, 2, -2]} intensity={1.4} color="#9fb7c8" />
      <Stars radius={8} depth={4} count={280} factor={1.3} saturation={0.6} fade speed={0.25} />
      <Sparkles count={90} scale={[5.5, 4.5, 2.5]} size={1.6} speed={0.18} color="#c8dbe5" />
      <group ref={group}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.72, 0.008, 8, 96]} />
          <meshBasicMaterial color="#9fb7c8" transparent opacity={0.3} />
        </mesh>
        <mesh rotation={[0.4, -0.4, 0.8]}>
          <torusGeometry args={[1.35, 0.006, 8, 96]} />
          <meshBasicMaterial color="#d7a262" transparent opacity={0.4} />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <icosahedronGeometry args={[0.56, 1]} />
          <meshStandardMaterial color="#c28e5a" emissive="#6f4d31" emissiveIntensity={0.55} flatShading roughness={0.78} />
        </mesh>
        <Line points={[[0, 0, 0], portals[0].position]} color="#d7a262" transparent opacity={0.28} lineWidth={0.6} />
        <Line points={[[0, 0, 0], portals[1].position]} color="#9fb7c8" transparent opacity={0.28} lineWidth={0.6} />
        <Line points={[[0, 0, 0], portals[2].position]} color="#94ad96" transparent opacity={0.25} lineWidth={0.6} />
        <Line points={[[0, 0, 0], portals[3].position]} color="#c9a9cf" transparent opacity={0.25} lineWidth={0.6} />
        {portals.map((portal) => <Planet key={portal.id} portal={portal} onNavigate={onNavigate} />)}
      </group>
      <OrbitControls enableZoom={false} enablePan={false} autoRotate={false} rotateSpeed={0.35} />
    </>
  );
}

export default function IdeaUniverse({ onNavigate }: { onNavigate: (route: string) => void }) {
  return (
    <div className="universe-shell" aria-label="Interactive idea universe">
      <div className="universe-canvas" aria-hidden="true">
        <Canvas camera={{ position: [0, 0, 5.4], fov: 46 }} dpr={[1, 1.5]} gl={{ antialias: true, powerPreference: "high-performance" }} fallback={<div className="universe-fallback">WebGL is resting. The field is still open.</div>}>
          <UniverseScene onNavigate={onNavigate} />
        </Canvas>
      </div>
      <div className="universe-core-label"><span className="signal-dot" /> IDEA FIELD / LIVE</div>
      <div className="universe-hotspots">
        {portals.map((portal) => (
          <button key={portal.id} className={`universe-hotspot hotspot-${portal.id}`} onClick={() => onNavigate(portal.route)} onFocus={() => undefined}>
            <span className="hotspot-dot" style={{ background: portal.color, boxShadow: `0 0 13px ${portal.color}` }} />
            <span><b>{portal.label}</b><small>{portal.kicker}</small></span>
          </button>
        ))}
      </div>
      <p className="universe-hint">Drag the field · choose a planet</p>
    </div>
  );
}

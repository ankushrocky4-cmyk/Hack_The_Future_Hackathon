"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Stars } from "@react-three/drei";
import { useRef, useState } from "react";
import * as THREE from "three";

const destinations = [
  { id: "analysis", name: "NEW ANALYSIS", description: "Decode a client request", angle: -90, route: "/workspace/new" },
  { id: "archive", name: "PROJECT ARCHIVE", description: "Revisit your projects", angle: 0, route: "/workspace/archive" },
  { id: "explorer", name: "REQUIREMENT EXPLORER", description: "Inspect project evidence", angle: 90, route: "/workspace/explorer" },
  { id: "brief", name: "BRIEF GENERATOR", description: "Create your final brief", angle: 180, route: "/workspace/brief" },
];

function Planet() {
  const planet = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (planet.current) {
      planet.current.rotation.y += delta * 0.12;
      planet.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.15) * 0.06;
    }
    if (ring.current) ring.current.rotation.z += delta * 0.035;
  });

  return (
    <group>
      <group ref={planet}>
        <mesh>
          <sphereGeometry args={[1.15, 64, 64]} />
          <meshStandardMaterial color="#0b6a57" roughness={0.65} metalness={0.35} emissive="#063b34" emissiveIntensity={0.7} />
        </mesh>
        <mesh scale={1.025}>
          <sphereGeometry args={[1.15, 48, 48]} />
          <meshBasicMaterial color="#54ffd4" wireframe transparent opacity={0.09} />
        </mesh>
      </group>
      <mesh>
        <sphereGeometry args={[1.31, 48, 48]} />
        <meshBasicMaterial color="#4affd1" transparent opacity={0.045} side={THREE.BackSide} />
      </mesh>
      <group ref={ring} rotation={[1.15, 0.2, -0.3]}>
        <mesh>
          <torusGeometry args={[1.85, 0.025, 8, 160]} />
          <meshBasicMaterial color="#5cf5d0" transparent opacity={0.8} />
        </mesh>
        <mesh>
          <torusGeometry args={[2.05, 0.008, 8, 160]} />
          <meshBasicMaterial color="#42a995" transparent opacity={0.4} />
        </mesh>
      </group>
      <pointLight position={[2, 2, 3]} color="#76ffda" intensity={4} distance={8} />
    </group>
  );
}

function Asteroid({
  item,
  index,
  selected,
  onSelect,
  onEnter,
}: {
  item: typeof destinations[number];
  index: number;
  selected: string | null;
  onSelect: (id: string | null) => void;
  onEnter: (route: string) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const rock = useRef<THREE.Mesh>(null);
  const active = selected === item.id;
  const angle = (item.angle * Math.PI) / 180;

  useFrame((state, delta) => {
    if (!group.current || !rock.current) return;

    const orbit = angle + state.clock.elapsedTime * (0.045 + index * 0.009);
    group.current.position.x = Math.cos(orbit) * 3.45;
    group.current.position.y = Math.sin(orbit) * 2.45;
    group.current.position.z = Math.sin(orbit * 1.8) * 0.35;

    rock.current.rotation.x += delta * (0.15 + index * 0.04);
    rock.current.rotation.y += delta * (0.22 + index * 0.03);

    const target = active ? 1.55 : 1;
    rock.current.scale.lerp(new THREE.Vector3(target, target, target), 0.09);
  });

  return (
    <group ref={group}>
      <mesh
        ref={rock}
        onPointerOver={(e) => {
          e.stopPropagation();
          onSelect(item.id);
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          onSelect(null);
          document.body.style.cursor = "auto";
        }}
        onClick={(e) => {
          e.stopPropagation();
          onEnter(item.route);
        }}
      >
        <dodecahedronGeometry args={[0.28 + (index % 2) * 0.08, 2]} />
        <meshStandardMaterial
          color={active ? "#a5ffe3" : "#438f7b"}
          emissive={active ? "#36ffc4" : "#0b4a3c"}
          emissiveIntensity={active ? 2.1 : 0.45}
          roughness={0.72}
          metalness={0.4}
        />
      </mesh>

      {active && (
        <Html center distanceFactor={9} position={[0, 0.65, 0]} style={{ pointerEvents: "none" }}>
          <div className="asteroid-hologram">
            <span>DESTINATION 0{index + 1}</span>
            <strong>{item.name}</strong>
            <small>{item.description}</small>
            <b>CLICK TO ENTER ↗</b>
          </div>
        </Html>
      )}
    </group>
  );
}

function SpaceScene({
  selected,
  onSelect,
  onEnter,
}: {
  selected: string | null;
  onSelect: (id: string | null) => void;
  onEnter: (route: string) => void;
}) {
  return (
    <>
      <color attach="background" args={["#02080b"]} />
      <fog attach="fog" args={["#02080b", 12, 27]} />
      <ambientLight intensity={0.55} />
      <pointLight position={[-5, 4, 5]} color="#1a9b82" intensity={5} />
      <Stars radius={80} depth={50} count={1600} factor={2} saturation={0.45} fade speed={0.35} />
      <Planet />
      {destinations.map((item, index) => (
        <Asteroid
          key={item.id}
          item={item}
          index={index}
          selected={selected}
          onSelect={onSelect}
          onEnter={onEnter}
        />
      ))}
    </>
  );
}

export default function OrbitalHub() {
  const [selected, setSelected] = useState<string | null>(null);
  const [entering, setEntering] = useState(false);
  const [destinationName, setDestinationName] = useState("NEW ANALYSIS");

  const enterDestination = (route: string) => {
    if (entering) return;
    const destination = destinations.find((item) => item.route === route);
    setDestinationName(destination?.name ?? "DESTINATION");
    setEntering(true);
    window.setTimeout(() => window.location.assign(route), 1150);
  };

  return (
    <main className="orbital-hub">
      <Canvas
        camera={{ position: [0, 0, 10.5], fov: 48 }}
        dpr={[1, 1.4]}
        gl={{ antialias: false, powerPreference: "low-power" }}
      >
        <SpaceScene selected={selected} onSelect={setSelected} onEnter={enterDestination} />
      </Canvas>

      {entering && (
        <div className="orbital-transition">
          <div className="orbital-transition-core">
            <span className="orbital-transition-mark">✳</span>
            <span className="orbital-transition-label">ESTABLISHING CONNECTION</span>
            <strong>{destinationName}</strong>
            <div className="orbital-transition-line"><i /></div>
            <small>PREPARING YOUR WORKSPACE</small>
          </div>
        </div>
      )}

      <div className={`orbital-ui ${entering ? "orbital-ui-entering" : ""}`}>
        <header className="orbital-header">
          <a href="/" className="orbital-brand"><span>✳</span> briefready</a>
          <div className="orbital-coordinates">SECTOR 07 / PROJECT OPERATIONS</div>
          <div className="orbital-online"><i /> SYSTEM ONLINE</div>
        </header>

        <section className="orbital-intro">
          <span>✦ YOUR PROJECT UNIVERSE</span>
          <h1>Choose your <em>destination.</em></h1>
          <p>Explore your project universe. Select an asteroid to begin.</p>
        </section>

        <div className="orbital-hint">
          <span className="hint-dot" />
          HOVER OVER AN ASTEROID TO DISCOVER ITS DESTINATION
        </div>

        <div className="orbital-legend">
          {destinations.map((item, index) => (
            <button
              key={item.id}
              className={selected === item.id ? "legend-active" : ""}
              onMouseEnter={() => setSelected(item.id)}
              onMouseLeave={() => setSelected(null)}
              onClick={() => enterDestination(item.route)}
            >
              <span>0{index + 1}</span> {item.name}
            </button>
          ))}
        </div>

        <footer className="orbital-footer">
          <span>BRIEFREADY © 2026</span>
          <span>PRECISION OVER ASSUMPTION</span>
          <span>YOUR UNIVERSE. YOUR PROJECTS.</span>
        </footer>
      </div>
    </main>
  );
}

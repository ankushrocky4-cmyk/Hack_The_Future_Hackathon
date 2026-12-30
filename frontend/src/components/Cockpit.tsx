"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Stars } from "@react-three/drei";
import { useRef } from "react";
import * as THREE from "three";

function smooth(a: number, b: number, t: number) {
  const v = THREE.MathUtils.clamp((t - a) / (b - a), 0, 1);
  return v * v * (3 - 2 * v);
}

function Planet() {
  const planet = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (planet.current) planet.current.rotation.y += delta * 0.035;
  });

  return (
    <group position={[0.1, 1.35, -10]}>
      <mesh ref={planet}>
        <sphereGeometry args={[2.15, 48, 48]} />
        <meshStandardMaterial color="#668b91" roughness={0.92} metalness={0.04} />
      </mesh>
      <mesh scale={1.055}>
        <sphereGeometry args={[2.15, 32, 32]} />
        <meshBasicMaterial color="#91c5d0" transparent opacity={0.12} side={THREE.BackSide} />
      </mesh>
      <pointLight position={[4, 3, 5]} intensity={65} color="#f5d9b2" />
    </group>
  );
}

function Glove({ side }: { side: -1 | 1 }) {
  const hand = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!hand.current) return;
    const t = clock.getElapsedTime();
    hand.current.position.y = -0.8 + Math.sin(t * 1.2 + side) * 0.035;
    hand.current.rotation.z = side * (-0.12 + Math.sin(t * 0.8) * 0.025);
  });

  const glove = new THREE.MeshStandardMaterial({
    color: "#aab9b8",
    metalness: 0.55,
    roughness: 0.32,
    emissive: "#173d3b",
    emissiveIntensity: 0.45
  });

  const dark = new THREE.MeshStandardMaterial({
    color: "#263638",
    metalness: 0.8,
    roughness: 0.28
  });

  const glow = new THREE.MeshStandardMaterial({
    color: "#aafff8",
    emissive: "#19e9dc",
    emissiveIntensity: 4,
    metalness: 0.25,
    roughness: 0.2
  });

  return (
    <group
      ref={hand}
      position={[side * 2.45, -0.8, 1.35]}
      rotation={[0.12, side * -0.12, side * -0.12]}
      scale={0.92}
    >
      {/* Forearm cuff */}
      <mesh position={[0, -0.55, 0]} material={dark}>
        <cylinderGeometry args={[0.23, 0.29, 0.55, 16]} />
      </mesh>
      <mesh position={[0, -0.29, 0]} material={glow}>
        <torusGeometry args={[0.24, 0.025, 8, 24]} />
      </mesh>

      {/* Palm */}
      <mesh position={[0, 0, 0]} material={glove}>
        <boxGeometry args={[0.62, 0.68, 0.25]} />
      </mesh>

      {/* Palm armour */}
      <mesh position={[0, 0.02, 0.14]} material={dark}>
        <boxGeometry args={[0.4, 0.43, 0.06]} />
      </mesh>
      <mesh position={[0, 0.02, 0.18]} material={glow}>
        <boxGeometry args={[0.24, 0.025, 0.018]} />
      </mesh>

      {/* Four clearly visible fingers */}
      {[-0.24, -0.08, 0.08, 0.24].map((x, i) => (
        <group key={i} position={[x, 0.37, 0]}>
          <mesh position={[0, 0.13, 0]} material={glove}>
            <capsuleGeometry args={[0.065, 0.19, 4, 8]} />
          </mesh>
          <mesh position={[0, 0.15, 0.055]} material={glow}>
            <sphereGeometry args={[0.035, 10, 8]} />
          </mesh>
          <mesh position={[0, 0.02, 0.045]} material={dark}>
            <boxGeometry args={[0.09, 0.035, 0.035]} />
          </mesh>
        </group>
      ))}

      {/* Thumb */}
      <mesh
        position={[side === -1 ? 0.39 : -0.39, -0.02, 0]}
        rotation={[0, 0, side * -0.65]}
        material={glove}
      >
        <capsuleGeometry args={[0.09, 0.27, 4, 8]} />
      </mesh>

      {/* Glowing wrist and knuckle details */}
      {[-0.2, 0, 0.2].map((x) => (
        <mesh key={x} position={[x, -0.3, 0.17]} material={glow}>
          <sphereGeometry args={[0.035, 10, 8]} />
        </mesh>
      ))}

      <pointLight position={[0, 0, 0.45]} color="#39fff0" intensity={3} distance={2.2} />
    </group>
  );
}
function ConsoleButtons() {
  const leftButton = useRef<THREE.Mesh>(null);
  const rightButton = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const press = smooth(1.55, 1.85, t) * (1 - smooth(2.05, 2.3, t));

    [leftButton, rightButton].forEach((ref) => {
      if (ref.current) {
        ref.current.position.y = -2.43 - press * 0.07;
        const mat = ref.current.material as THREE.MeshStandardMaterial;
        mat.emissiveIntensity = 0.25 + press * 2.8;
      }
    });
  });

  return (
    <group>
      <mesh position={[0, -2.65, -1.25]}>
        <boxGeometry args={[5.2, 0.3, 2.1]} />
        <meshStandardMaterial color="#333e40" metalness={0.82} roughness={0.3} />
      </mesh>

      <mesh position={[0, -2.48, -1.25]}>
        <boxGeometry args={[4.8, 0.055, 1.75]} />
        <meshStandardMaterial color="#101c1e" metalness={0.45} roughness={0.4} />
      </mesh>

      {[-1.25, 1.25].map((x) => (
        <group key={x}>
          <mesh position={[x, -2.43, -1.25]}>
            <cylinderGeometry args={[0.34, 0.39, 0.13, 24]} />
            <meshStandardMaterial color="#69797a" metalness={0.9} roughness={0.25} />
          </mesh>
        </group>
      ))}

      <mesh ref={leftButton} position={[-1.25, -2.43, -1.25]}>
        <cylinderGeometry args={[0.24, 0.27, 0.12, 24]} />
        <meshStandardMaterial color="#83c9c3" emissive="#4ac6ba" emissiveIntensity={0.25} metalness={0.4} roughness={0.25} />
      </mesh>
      <mesh ref={rightButton} position={[1.25, -2.43, -1.25]}>
        <cylinderGeometry args={[0.24, 0.27, 0.12, 24]} />
        <meshStandardMaterial color="#d5b17c" emissive="#d49b4d" emissiveIntensity={0.25} metalness={0.4} roughness={0.25} />
      </mesh>

      {[-0.45, 0, 0.45].map((x) => (
        <mesh key={x} position={[x, -2.43, -1.85]}>
          <boxGeometry args={[0.2, 0.035, 0.07]} />
          <meshBasicMaterial color="#9ac9c4" />
        </mesh>
      ))}
    </group>
  );
}

function CockpitStructure() {
  return (
    <group>
      <mesh position={[0, 2.55, -2.1]}>
        <boxGeometry args={[15, 0.35, 5.8]} />
        <meshStandardMaterial color="#343a3b" metalness={0.7} roughness={0.38} />
      </mesh>

      <mesh position={[0, -3.1, -1.2]}>
        <boxGeometry args={[15, 0.5, 7]} />
        <meshStandardMaterial color="#252d2e" metalness={0.65} roughness={0.4} />
      </mesh>

      <mesh position={[0, 0.15, -5.2]}>
        <boxGeometry args={[12.2, 5.3, 0.16]} />
        <meshPhysicalMaterial color="#9dbdc1" transparent opacity={0.075} roughness={0.08} metalness={0.1} side={THREE.DoubleSide} />
      </mesh>

      {[-6.2, 6.2].map((x) => (
        <mesh key={x} position={[x, 0.1, -5.15]}>
          <boxGeometry args={[0.24, 5.6, 0.35]} />
          <meshStandardMaterial color="#778080" metalness={0.85} roughness={0.3} />
        </mesh>
      ))}

      <mesh position={[0, 2.9, -5.15]}>
        <boxGeometry args={[12.5, 0.24, 0.35]} />
        <meshStandardMaterial color="#778080" metalness={0.85} roughness={0.3} />
      </mesh>

      <mesh position={[0, 0.1, -5.08]}>
        <boxGeometry args={[0.12, 5.4, 0.3]} />
        <meshStandardMaterial color="#657071" metalness={0.85} roughness={0.32} />
      </mesh>

      {[-7.1, 7.1].map((x) => (
        <mesh key={x} position={[x, -0.1, -0.5]} rotation={[0, 0, x > 0 ? -0.12 : 0.12]}>
          <boxGeometry args={[1.15, 6.1, 8]} />
          <meshStandardMaterial color="#303839" metalness={0.72} roughness={0.42} />
        </mesh>
      ))}

      {[-5.1, 5.1].map((x) => (
        <group key={x} position={[x, -2.1, -0.1]} rotation={[0.15, 0, x > 0 ? -0.12 : 0.12]}>
          <mesh>
            <boxGeometry args={[2.5, 0.25, 2.8]} />
            <meshStandardMaterial color="#525b5b" metalness={0.72} roughness={0.34} />
          </mesh>
          <mesh position={[0, 0.15, -0.25]}>
            <boxGeometry args={[1.8, 0.035, 1.6]} />
            <meshStandardMaterial color="#182323" metalness={0.3} roughness={0.3} />
          </mesh>
          {[-0.65, 0, 0.65].map((z) => (
            <mesh key={z} position={[0, 0.19, z]}>
              <boxGeometry args={[0.08, 0.025, 0.22]} />
              <meshBasicMaterial color="#c6a87a" />
            </mesh>
          ))}
        </group>
      ))}

      <mesh position={[0, -2.55, -3.45]} rotation={[-0.18, 0, 0]}>
        <boxGeometry args={[8.4, 0.35, 2.2]} />
        <meshStandardMaterial color="#454e4e" metalness={0.72} roughness={0.38} />
      </mesh>

      {[-3.7, 3.7].map((x) => (
        <mesh key={x} position={[x, -2.28, -3.2]}>
          <boxGeometry args={[1.1, 0.035, 0.035]} />
          <meshBasicMaterial color="#b4c4c1" />
        </mesh>
      ))}

      <ConsoleButtons />
      <Glove side={-1} />
      <Glove side={1} />
    </group>
  );
}

function CockpitScene() {
  return (
    <>
      <color attach="background" args={["#111719"]} />
      <fog attach="fog" args={["#111719", 13, 32]} />
      <ambientLight intensity={1.05} color="#d7dedb" />
      <directionalLight position={[3, 7, 4]} intensity={2.1} color="#f4e7d2" />
      <pointLight position={[-5, 1, 1]} intensity={5} color="#789b9c" />
      <pointLight position={[5, 0, 0]} intensity={3} color="#c4a987" />
      <Stars radius={85} depth={45} count={900} factor={2.2} fade speed={0.12} />
      <Planet />
      <CockpitStructure />
    </>
  );
}

export default function Cockpit() {
  return (
    <div className="br-cockpit-scene">
      <Canvas
        camera={{ position: [0, 0.05, 7.6], fov: 48 }}
        dpr={[1, 1.25]}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <CockpitScene />
      </Canvas>
    </div>
  );
}




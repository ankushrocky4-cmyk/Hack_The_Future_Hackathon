"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Html, Stars } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";

const missions = [
  { id: "analysis", title: "NEW ANALYSIS", description: "Decode a client request.", angle: -90, color: "#75f2d0" },
  { id: "archive", title: "PROJECT ARCHIVE", description: "Revisit your previous projects.", angle: 0, color: "#8bdcff" },
  { id: "explorer", title: "REQUIREMENT EXPLORER", description: "Inspect evidence and missing decisions.", angle: 90, color: "#a4f3c5" },
  { id: "brief", title: "BRIEF GENERATOR", description: "Create your final project brief.", angle: 180, color: "#8abfff" },
];

function Tunnel() {
  const group = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!group.current) return;

    const t = state.clock.elapsedTime;

    // Continuous visible rotation of the wormhole.
    group.current.rotation.z += delta * 0.045;

    // Subtle 3D tilt makes the circular rings visibly move.
    group.current.rotation.x = Math.sin(t * 0.32) * 0.12;
    group.current.rotation.y = Math.cos(t * 0.24) * 0.10;
  });

  return (
    <group ref={group}>
      {Array.from({ length: 25 }).map((_, i) => (
        <mesh key={i} position={[0, 0, -i * 1.05]} rotation={[0, 0, i * 0.08]}>
          <torusGeometry args={[1.25 + i * 0.105, 0.012 + (i % 3) * 0.006, 8, 112]} />
          <meshBasicMaterial
            color={i % 3 === 0 ? "#65f5d0" : i % 3 === 1 ? "#167e78" : "#6cddff"}
            transparent
            opacity={0.2 + (1 - i / 25) * 0.52}
          />
        </mesh>
      ))}
    </group>
  );
}

function ParticleField() {
  const points = useRef<THREE.Points>(null);
  const count = 1100;

  const positions = useMemo(() => {
    const array = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 1.5 + Math.random() * 6;
      array[i * 3] = Math.cos(angle) * radius;
      array[i * 3 + 1] = Math.sin(angle) * radius;
      array[i * 3 + 2] = -Math.random() * 28;
    }
    return array;
  }, []);

  const speeds = useMemo(
    () => Array.from({ length: count }, () => 1.2 + Math.random() * 3),
    []
  );

  useFrame((_, delta) => {
    if (!points.current) return;
    const array = points.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      array[i * 3 + 2] += delta * speeds[i];
      if (array[i * 3 + 2] > 4) array[i * 3 + 2] = -28;
    }
    points.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial color="#8affdf" size={0.022} transparent opacity={0.65} sizeAttenuation />
    </points>
  );
}

function AsteroidBelt({ workspace }: { workspace: boolean }) {
  const belt = useRef<THREE.Group>(null);
  const rocks = useRef<THREE.InstancedMesh>(null);
  const progress = useRef(0);
  const count = 150;

  const transforms = useMemo(() => {
    return Array.from({ length: count }, (_, i) => {
      const angle = (i / count) * Math.PI * 2;
      const radius = 5.8 + Math.sin(i * 12.9898) * 1.15;
      const depth = Math.sin(i * 7.31) * 0.9;
      const size = 0.018 + (Math.sin(i * 4.71) + 1) * 0.014;
      return { angle, radius, depth, size };
    });
  }, []);

  const geometry = useMemo(() => new THREE.IcosahedronGeometry(1, 1), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({
      color: "#657c75",
      roughness: 0.98,
      metalness: 0.2,
      emissive: "#17130e",
      emissiveIntensity: 0.07,
    }),
    []
  );

  useEffect(() => {
    if (!rocks.current) return;
    const dummy = new THREE.Object3D();

    transforms.forEach((item, i) => {
      dummy.position.set(
        Math.cos(item.angle) * item.radius,
        Math.sin(item.angle) * item.radius * 0.72,
        item.depth
      );
      dummy.rotation.set(item.angle * 0.7, item.angle * 1.3, item.angle);
      dummy.scale.setScalar(item.size);
      dummy.updateMatrix();
      rocks.current!.setMatrixAt(i, dummy.matrix);
    });

    rocks.current.instanceMatrix.needsUpdate = true;
  }, [transforms]);

  useFrame((state, delta) => {
    if (!belt.current) return;
    progress.current = THREE.MathUtils.damp(progress.current, workspace ? 1 : 0, 1.3, delta);
    belt.current.scale.setScalar(progress.current);
    belt.current.rotation.z += delta * 0.025;
    belt.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.1) * 0.035;
  });

  return (
    <group ref={belt} position={[0, 0, -6.2]}>
      <instancedMesh ref={rocks} args={[geometry, material, count]} />
    </group>
  );
}


function createAsteroidTextures(seed: number) {
  const size = 512;
  const data = new Uint8Array(size * size * 4);
  const bump = new Uint8Array(size * size * 4);

  const hash = (x: number, y: number) => {
    const n = Math.sin(x * 127.1 + y * 311.7 + seed * 91.7) * 43758.5453;
    return n - Math.floor(n);
  };

  const craters = Array.from({ length: 42 }, (_, i) => ({
    x: hash(i, 2),
    y: hash(i, 7),
    radius: 0.008 + hash(i, 11) * 0.035,
    depth: 0.25 + hash(i, 17) * 0.5,
  }));

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size;
      const v = y / size;

      let noise = 0;
      noise += hash(Math.floor(x / 2), Math.floor(y / 2)) * 0.35;
      noise += hash(Math.floor(x / 8), Math.floor(y / 8)) * 0.3;
      noise += hash(Math.floor(x / 24), Math.floor(y / 24)) * 0.22;
      noise += hash(Math.floor(x / 64), Math.floor(y / 64)) * 0.13;

      let surface = noise;
      let craterShade = 0;

      for (const crater of craters) {
        const dx = Math.min(Math.abs(u - crater.x), 1 - Math.abs(u - crater.x));
        const dy = v - crater.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        const normalized = distance / crater.radius;

        if (normalized < 1.25) {
          const depression = Math.max(0, 1 - normalized);
          const rim = Math.exp(-Math.pow((normalized - 0.88) * 12, 2));
          surface -= depression * crater.depth * 0.42;
          craterShade += rim * 0.19;
        }
      }

      surface = THREE.MathUtils.clamp(surface + craterShade, 0, 1);

      const index = (y * size + x) * 4;
      const rock = 72 + surface * 95;

      data[index] = rock * 0.88;
      data[index + 1] = rock * 0.94;
      data[index + 2] = rock;
      data[index + 3] = 255;

      const height = THREE.MathUtils.clamp(
        noise * 0.65 + craterShade - Math.max(0, noise - surface) * 0.8,
        0, 1
      ) * 255;

      bump[index] = height;
      bump[index + 1] = height;
      bump[index + 2] = height;
      bump[index + 3] = 255;
    }
  }

  const colorMap = new THREE.DataTexture(data, size, size);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.wrapS = THREE.RepeatWrapping;
  colorMap.wrapT = THREE.ClampToEdgeWrapping;
  colorMap.anisotropy = 8;
  colorMap.needsUpdate = true;

  const bumpMap = new THREE.DataTexture(bump, size, size);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.ClampToEdgeWrapping;
  bumpMap.anisotropy = 8;
  bumpMap.needsUpdate = true;

  return { colorMap, bumpMap };
}

function DestinationAsteroid({
  index,
  workspace,
  selected,
  onSelect,
}: {
  index: number;
  workspace: boolean;
  selected: string | null;
  onSelect: (id: string | null) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const rock = useRef<THREE.Mesh>(null);
  const mission = missions[index];
  const textures = useMemo(() => createAsteroidTextures(index + 1), [index]);

  const asteroidGeometry = useMemo(() => {
    const geometry = new THREE.SphereGeometry(0.72, 128, 96);
    const position = geometry.attributes.position;

    const hash = (n: number) => {
      const value = Math.sin(n * 127.1 + index * 91.7) * 43758.5453;
      return value - Math.floor(value);
    };

    // Deterministic crater locations distributed over the asteroid.
    const craters = Array.from({ length: 34 }, (_, i) => {
      const y = 1 - (i / 33) * 2;
      const radius = Math.sqrt(1 - y * y);
      const angle = i * 2.399963;

      return {
        direction: new THREE.Vector3(
          Math.cos(angle) * radius,
          y,
          Math.sin(angle) * radius
        ),
        size: 0.055 + hash(i + 3) * 0.095,
        depth: 0.025 + hash(i + 17) * 0.045,
      };
    });

    for (let i = 0; i < position.count; i++) {
      const direction = new THREE.Vector3(
        position.getX(i),
        position.getY(i),
        position.getZ(i)
      ).normalize();

      const x = direction.x;
      const y = direction.y;
      const z = direction.z;

      let displacement =
        Math.sin(x * 19 + y * 13 + index) * 0.014 +
        Math.sin(y * 37 + z * 29) * 0.009 +
        Math.sin(z * 71 + x * 53) * 0.004;

      for (const crater of craters) {
        const distance = direction.angleTo(crater.direction);
        const t = distance / crater.size;

        if (t < 1.25) {
          const bowl = Math.max(0, 1 - t * t);
          const rim = Math.exp(-Math.pow((t - 0.88) * 9, 2));

          displacement +=
            -crater.depth * bowl +
            crater.depth * 0.24 * rim;
        }
      }

      const finalRadius = 0.72 + displacement;
      position.setXYZ(
        i,
        x * finalRadius,
        y * finalRadius,
        z * finalRadius
      );
    }

    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
  }, [index]);

  const asteroidStyles = [
    {
      color: "#a69b88",
      roughness: 0.97,
      metalness: 0.04,
      bump: 0.19,
      emissive: "#17120c",
    },
    {
      color: "#b77c60",
      roughness: 0.73,
      metalness: 0.36,
      bump: 0.13,
      emissive: "#24100a",
    },
    {
      color: "#9dbfce",
      roughness: 0.68,
      metalness: 0.12,
      bump: 0.16,
      emissive: "#101d28",
    },
    {
      color: "#96918a",
      roughness: 0.99,
      metalness: 0.02,
      bump: 0.22,
      emissive: "#15120f",
    },
  ] as const;

  const asteroidStyle = asteroidStyles[index];

  const asteroidMaterial = useMemo(
    () => new THREE.MeshStandardMaterial({
      map: textures.colorMap,
      bumpMap: textures.bumpMap,
      bumpScale: asteroidStyle.bump,
      roughness: asteroidStyle.roughness,
      metalness: asteroidStyle.metalness,
      color: asteroidStyle.color,
      emissive: asteroidStyle.emissive,
      emissiveIntensity: 0.07,
    }),
    [textures, asteroidStyle]
  );
  const active = selected === mission.id;
  const angle = (mission.angle * Math.PI) / 180;

  useFrame((state, delta) => {
    if (!group.current || !rock.current) return;

    const current = group.current.userData.progress ?? 0;
    const progress = THREE.MathUtils.damp(current, workspace ? 1 : 0, 1.5, delta);
    group.current.userData.progress = progress;

    const orbit = angle + state.clock.elapsedTime * 0.045;
    const x = Math.cos(orbit) * 3.8;
    const y = Math.sin(orbit) * 1.85;

    group.current.position.set(x * progress, y * progress, -6.2);
    group.current.scale.setScalar(progress * (active ? 1.22 : 1));

    rock.current.rotation.x += delta * 0.18;
    rock.current.rotation.y += delta * 0.24;
  });

  return (
    <group ref={group}>
      <mesh
        castShadow
        receiveShadow
        ref={rock}
        onPointerOver={(event) => {
          event.stopPropagation();
          if (workspace) {
            onSelect(mission.id);
            document.body.style.cursor = "pointer";
          }
        }}
        onPointerOut={() => {
          onSelect(null);
          document.body.style.cursor = "auto";
        }}
        onClick={(event) => {
          event.stopPropagation();
          if (workspace) {
            const routes: Record<string, string> = {
              analysis: "/workspace/new",
              brief: "/workspace/brief",
              archive: "/workspace/archive",
              explorer: "/workspace/explorer",
            };
            const destination = routes[mission.id];
            if (destination) {
              window.location.href = destination;
            }
          }
        }}
      >
        <primitive object={asteroidGeometry} attach="geometry" />
        <primitive object={asteroidMaterial} attach="material" />
      </mesh>

      {workspace && active && (
        <Html center distanceFactor={8} position={[1.65, 0, 0]} style={{ pointerEvents: "none" }}>
          <div className="mission-hologram">
            <span>DESTINATION 0{index + 1}</span>
            <strong>{mission.title}</strong>
            <small>{mission.description}</small>
            <b>SELECT TO CONTINUE â†—</b>
          </div>
        </Html>
      )}
    </group>
  );
}

function Scene({
  workspace,
  selected,
  onSelect,
  backgroundTransparent,
}: {
  workspace: boolean;
  selected: string | null;
  onSelect: (id: string | null) => void;
  backgroundTransparent: boolean;
}) {
  const cameraProgress = useRef(0);

  useFrame((state, delta) => {
    cameraProgress.current = THREE.MathUtils.damp(
      cameraProgress.current,
      workspace ? 1 : 0,
      1.1,
      delta
    );

    const p = cameraProgress.current;
    state.camera.position.z = THREE.MathUtils.lerp(4.2, -0.5, p);
    state.camera.position.x = Math.sin(state.clock.elapsedTime * 0.12) * 0.055;
    state.camera.position.y = Math.cos(state.clock.elapsedTime * 0.1) * 0.035;

    state.camera.lookAt(0, 0, -7.5 * p);
  });

  return (
    <>
      {!backgroundTransparent && <color attach="background" args={["#02090b"]} />}
      <fog attach="fog" args={["#02090b", 13, 32]} />
      <ambientLight intensity={0.32} />
      <directionalLight position={[5, 8, 6]} intensity={2.1} castShadow />
      <pointLight position={[-5, 3, -5]} color="#54ffd0" intensity={4} distance={18} />
      <pointLight position={[5, -4, -7]} color="#5b8cff" intensity={2.5} distance={15} />
      <Stars radius={55} depth={40} count={1000} factor={2} saturation={0.5} fade speed={0.35} />

      <Tunnel />
      <ParticleField />
      <AsteroidBelt workspace={workspace} />

      {missions.map((_, index) => (
        <DestinationAsteroid
          key={missions[index].id}
          index={index}
          workspace={workspace}
          selected={selected}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}

export default function Wormhole({
  workspace,
  selected,
  onSelect,
  backgroundTransparent = false,
}: {
  workspace: boolean;
  selected: string | null;
  onSelect: (id: string | null) => void;
  backgroundTransparent?: boolean;
}) {
  return (
    <div className="persistent-wormhole">
      <Canvas
        camera={{ position: [0, 0, 4.2], fov: 58 }}
        dpr={[1, 1.75]}
        shadows
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          alpha: backgroundTransparent,
        }}
      >
        <Scene workspace={workspace} selected={selected} onSelect={onSelect} backgroundTransparent={backgroundTransparent} />
      </Canvas>
    </div>
  );
}







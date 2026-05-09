import { useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Text, Line } from "@react-three/drei";
import * as THREE from "three";
import { corners } from "../utils/scoring";

const SIZE = 2;

const CORNER_POSITIONS = [
  [ SIZE,  SIZE,  SIZE],
  [ SIZE,  SIZE, -SIZE],
  [ SIZE, -SIZE,  SIZE],
  [ SIZE, -SIZE, -SIZE],
  [-SIZE,  SIZE,  SIZE],
  [-SIZE,  SIZE, -SIZE],
  [-SIZE, -SIZE,  SIZE],
  [-SIZE, -SIZE, -SIZE],
];

const CUBE_EDGES = [
  [0,1],[0,2],[0,4],[1,3],[1,5],[2,3],[2,6],[3,7],[4,5],[4,6],[5,7],[6,7]
];

function CubeWireframe() {
  return (
    <group>
      {CUBE_EDGES.map(([a, b], i) => (
        <Line
          key={i}
          points={[
            new THREE.Vector3(...CORNER_POSITIONS[a]),
            new THREE.Vector3(...CORNER_POSITIONS[b]),
          ]}
          color="#ffffff"
          lineWidth={1}
          opacity={0.15}
          transparent
        />
      ))}
    </group>
  );
}

function AxisLines() {
  const axes = [
    { points: [new THREE.Vector3(-SIZE-0.5,0,0), new THREE.Vector3(SIZE+0.5,0,0)], color: "#818cf8" },
    { points: [new THREE.Vector3(0,-SIZE-0.5,0), new THREE.Vector3(0,SIZE+0.5,0)], color: "#f43f5e" },
    { points: [new THREE.Vector3(0,0,-SIZE-0.5), new THREE.Vector3(0,0,SIZE+0.5)], color: "#fb923c" },
  ];
  return (
    <group>
      {axes.map((a, i) => (
        <Line key={i} points={a.points} color={a.color} lineWidth={1.5} opacity={0.4} transparent />
      ))}
    </group>
  );
}

function AxisLabels() {
  const d = SIZE + 0.9;
  return (
    <group>
      <Text position={[ d, 0, 0]} fontSize={0.18} color="#818cf8" anchorX="left">Autonomy</Text>
      <Text position={[-d, 0, 0]} fontSize={0.18} color="#818cf8" anchorX="right">Collectivist</Text>
      <Text position={[0,  d, 0]} fontSize={0.18} color="#f43f5e" anchorX="center">Liberty</Text>
      <Text position={[0, -d, 0]} fontSize={0.18} color="#f43f5e" anchorX="center">Authority</Text>
      <Text position={[0, 0,  d]} fontSize={0.18} color="#fb923c" anchorX="center">Globalist</Text>
      <Text position={[0, 0, -d]} fontSize={0.18} color="#fb923c" anchorX="center">Sovereigntist</Text>
    </group>
  );
}

function CornerDots() {
  return (
    <group>
      {CORNER_POSITIONS.map((pos, i) => (
        <mesh key={i} position={pos}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <meshBasicMaterial color={corners[i].color} opacity={0.6} transparent />
        </mesh>
      ))}
    </group>
  );
}

function UserDot({ scores }) {
  const ref = useRef();
  const x = (scores.economic / 100) * SIZE;
  const y = (scores.social   / 100) * SIZE;
  const z = (scores.global   / 100) * SIZE;

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.scale.setScalar(1 + Math.sin(clock.elapsedTime * 2) * 0.15);
    }
  });

  const linePoints = useMemo(() => [
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(x, y, z),
  ], [x, y, z]);

  return (
    <group>
      <Line points={linePoints} color="#ffffff" lineWidth={1} opacity={0.25} transparent />
      <mesh ref={ref} position={[x, y, z]}>
        <sphereGeometry args={[0.14, 16, 16]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>
      <mesh position={[x, y, z]}>
        <sphereGeometry args={[0.26, 16, 16]} />
        <meshBasicMaterial color="#ffffff" opacity={0.07} transparent />
      </mesh>
    </group>
  );
}

// Shared mutable state for drag — lives outside React to avoid re-renders
const dragState = {
  active: false,
  lastX: 0,
  lastY: 0,
  velocityX: 0,
  velocityY: 0,
};

function Scene({ scores }) {
  const groupRef = useRef();

  useFrame((_, delta) => {
    if (!groupRef.current) return;

    if (dragState.active) {
      // dampen velocity while dragging
      dragState.velocityX *= 0.8;
      dragState.velocityY *= 0.8;
    } else {
      // auto-rotate + apply momentum
      groupRef.current.rotation.y += delta * 0.3 + dragState.velocityX;
      groupRef.current.rotation.x += dragState.velocityY;
      // clamp x rotation so it doesn't flip upside down
      groupRef.current.rotation.x = THREE.MathUtils.clamp(
        groupRef.current.rotation.x, -Math.PI / 3, Math.PI / 3
      );
      // decay momentum
      dragState.velocityX *= 0.95;
      dragState.velocityY *= 0.95;
    }
  });

  return (
    <group ref={groupRef} rotation={[0.3, 0.5, 0]}>
      <CubeWireframe />
      <AxisLines />
      <AxisLabels />
      <CornerDots />
      <UserDot scores={scores} />
    </group>
  );
}

export default function PoliticalCube({ scores }) {
  const canvasRef = useRef();

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;

    const onDown = (e) => {
      dragState.active = true;
      dragState.lastX = e.clientX ?? e.touches?.[0]?.clientX;
      dragState.lastY = e.clientY ?? e.touches?.[0]?.clientY;
      dragState.velocityX = 0;
      dragState.velocityY = 0;
    };

    const onMove = (e) => {
      if (!dragState.active) return;
      const x = e.clientX ?? e.touches?.[0]?.clientX;
      const y = e.clientY ?? e.touches?.[0]?.clientY;
      const dx = (x - dragState.lastX) * 0.008;
      const dy = (y - dragState.lastY) * 0.008;
      dragState.velocityX = dx;
      dragState.velocityY = dy;
      dragState.lastX = x;
      dragState.lastY = y;

      // apply directly to the scene group via the frame loop
      // (velocityX/Y picked up by useFrame above)
    };

    const onUp = () => {
      dragState.active = false;
    };

    el.addEventListener("mousedown",  onDown);
    el.addEventListener("mousemove",  onMove);
    el.addEventListener("mouseup",    onUp);
    el.addEventListener("mouseleave", onUp);
    el.addEventListener("touchstart", onDown, { passive: true });
    el.addEventListener("touchmove",  onMove, { passive: true });
    el.addEventListener("touchend",   onUp);

    return () => {
      el.removeEventListener("mousedown",  onDown);
      el.removeEventListener("mousemove",  onMove);
      el.removeEventListener("mouseup",    onUp);
      el.removeEventListener("mouseleave", onUp);
      el.removeEventListener("touchstart", onDown);
      el.removeEventListener("touchmove",  onMove);
      el.removeEventListener("touchend",   onUp);
    };
  }, []);

  return (
    <div ref={canvasRef} style={{ width: "100%", height: "100%", cursor: "grab" }}>
      <Canvas
        camera={{ position: [6, 4, 6], fov: 45 }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.5} />
        <Scene scores={scores} />
      </Canvas>
    </div>
  );
}
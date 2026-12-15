"use client";

import { createRoot, events, extend, useFrame, useThree, type RootState, type ThreeEvent } from "@react-three/fiber";
import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { AmbientLight, BoxGeometry, CircleGeometry, Color, CylinderGeometry, DirectionalLight, GridHelper, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, SphereGeometry } from "three";
import type { ExhibitId } from "./exhibits";

type Vec = [number, number, number];
type SceneProps = {
  selected: ExhibitId;
  select: (id: ExhibitId) => void;
  onReady: () => void;
  onFailure: () => void;
};

const amber = "#ffc270";
extend({ AmbientLight, BoxGeometry, CircleGeometry, Color, CylinderGeometry, DirectionalLight, GridHelper, Group, HemisphereLight, Mesh, MeshBasicMaterial, MeshStandardMaterial, SphereGeometry });

// Three owns the camera outside React; keep its imperative framing in one place.
function frameWorkbench(camera: OrthographicCamera, width: number) {
  camera.position.set(1.25, 7.75, 11);
  camera.lookAt(0, 0, -0.78);
  camera.zoom = width / 10.55;
  camera.updateProjectionMatrix();
}

function Box({ at = [0, 0, 0], size, color, glow = false }: { at?: Vec; size: Vec; color: string; glow?: boolean }) {
  return <mesh position={at}>
    <boxGeometry args={size} />
    <meshStandardMaterial color={color} roughness={0.8} emissive={glow ? color : "#000000"} emissiveIntensity={glow ? 0.65 : 0} />
  </mesh>;
}

function Shadow({ dim, x = 0, z = 0 }: { dim: [number, number]; x?: number; z?: number }) {
  return <mesh position={[x, 0.016, z]} rotation={[-Math.PI / 2, 0, 0]} scale={[dim[0], dim[1], 1]}>
    <circleGeometry args={[1, 28]} />
    <meshBasicMaterial color="#0a0c0c" transparent opacity={0.37} depthWrite={false} />
  </mesh>;
}

function Device() {
  return <>
    <Box size={[2.15, 0.16, 1.35]} at={[0, 0.15, 0]} color="#316957" />
    <Box size={[0.62, 0.21, 0.66]} at={[-0.6, 0.33, 0]} color="#b0bbb6" />
    <Box size={[0.5, 0.13, 0.47]} at={[0.08, 0.29, -0.08]} color="#172322" />
    <Box size={[0.31, 0.19, 0.48]} at={[1.02, 0.25, 0.02]} color="#acb1ac" />
    <Box size={[0.085, 0.05, 0.18]} at={[1.184, 0.263, 0.02]} color="#191e1c" />
    {[...Array(11)].map((_, i) => [-0.52, 0.52].map((z) => <Box key={`${i}/${z}`} at={[-0.94 + i * 0.173, 0.267, z]} size={[0.065, 0.05, 0.13]} color="#bc935b" />))}
    {[...Array(4)].map((_, i) => <Box key={i} at={[0.54 + i * 0.12, 0.262, -0.22]} size={[0.044, 0.025, 0.28]} color="#9abc7f" />)}
    <Box size={[0.1, 0.09, 0.12]} at={[0.54, 0.29, 0.27]} color={amber} glow />
  </>;
}

function Network() {
  return <>
    <Box size={[1.62, 0.46, 1.1]} at={[0, 0.27, 0]} color="#303b3c" />
    <Box size={[1.67, 0.1, 1.14]} at={[0, 0.51, 0]} color="#535f5e" />
    <Box size={[1.35, 0.19, 0.045]} at={[0, 0.26, 0.56]} color="#161d1f" />
    {[-0.45, -0.24, -0.03].map((x, i) => <Box key={x} size={[0.085, 0.078, 0.04]} at={[x, 0.27, 0.59]} color={i === 0 ? amber : "#91d8b4"} glow />)}
    {[0.2, 0.5].map(x => <Box key={x} size={[0.17, 0.1, 0.035]} at={[x, 0.27, 0.59]} color="#637875" />)}
    {[-0.57, 0.56].map((x, i) => <group key={x} position={[x, 0.46, -0.44]} rotation={[0.13, 0, i === 0 ? 0.24 : -0.24]}>
      <mesh position={[0, 0.58, 0]}><cylinderGeometry args={[0.036, 0.066, 1.16, 8]} /><meshStandardMaterial color="#9bacaa" /></mesh>
      <Box at={[0, 0.14, 0]} size={[0.17, 0.28, 0.15]} color="#2b3737" />
    </group>)}
  </>;
}

function Dashboard() {
  const bars = [0.29, 0.43, 0.38, 0.62, 0.54, 0.72, 0.61, 0.84];
  return <>
    <Box at={[0, 0.1, 0.13]} size={[1.3, 0.16, 0.65]} color="#3b4848" />
    <Box at={[0, 0.44, 0]} size={[0.26, 0.67, 0.24]} color="#697979" />
    <group position={[0, 1.04, 0.05]} rotation={[-0.12, -0.08, 0]}>
      <Box size={[2.5, 1.48, 0.23]} color="#3c484a" />
      <Box at={[0, 0.03, 0.125]} size={[2.32, 1.25, 0.04]} color="#173333" />
      <Box at={[-0.25, 0.49, 0.152]} size={[1.55, 0.047, 0.015]} color="#b8d9c5" />
      <Box at={[0.84, 0.49, 0.152]} size={[0.38, 0.047, 0.015]} color={amber} glow />
      {[-0.32, -0.06, 0.2].map((y) => <Box key={y} at={[0, y, 0.151]} size={[2, 0.015, 0.015]} color="#48716b" />)}
      {bars.map((h, i) => <Box key={i} at={[-0.89 + i * 0.25, -0.39 + h / 2, 0.167]} size={[0.12, h, 0.017]} color={i === 7 ? amber : "#84c6a1"} glow />)}
      <Box at={[1.04, -0.675, 0.131]} size={[0.085, 0.04, 0.025]} color={amber} glow />
    </group>
  </>;
}

function Exhibit({ at, id, active, pick, children }: { at: Vec; id: ExhibitId; active: boolean; pick: (e: ThreeEvent<MouseEvent>, id: ExhibitId) => void; children: ReactNode }) {
  return <group position={at} onClick={(event) => pick(event, id)}>
    <Box at={[0, 0.087, 0]} size={[2.55, 0.14, 1.62]} color="#343a39" />
    <Box at={[0, 0.11, 0.82]} size={[2.43, 0.04, 0.035]} color={active ? amber : "#687674"} glow={active} />
    <group position={[0, 0.12, 0]}>{children}</group>
  </group>;
}

function Bench({ selected, select, onReady, onFailure }: SceneProps) {
  const { camera, size, gl, invalidate } = useThree();
  const board = useRef<Group>(null);
  const light = useRef<MeshStandardMaterial>(null);
  const drag = useRef<{ id: number; x: number; y: number; rotation: number } | null>(null);
  const suppressClick = useRef(false);
  const nextPaint = useRef<number | null>(null);
  const pulse = useRef(0);
  const previous = useRef(selected);

  useLayoutEffect(() => {
    if (!(camera instanceof OrthographicCamera)) return;
    frameWorkbench(camera, size.width);
    invalidate();
  }, [camera, size.width, invalidate]);

  useEffect(() => {
    if (previous.current === selected) return;
    previous.current = selected;
    pulse.current = performance.now();
    invalidate();
  }, [selected, invalidate]);

  useFrame(() => {
    if (nextPaint.current === null) nextPaint.current = requestAnimationFrame(onReady);
    if (!light.current || !pulse.current) return;
    const progress = Math.min(1, (performance.now() - pulse.current) / 340);
    light.current.emissiveIntensity = 0.8 + Math.sin(progress * Math.PI) * 2;
    if (progress < 1) invalidate();
    else pulse.current = 0;
  });

  useEffect(() => {
    const canvas = gl.domElement;
    const down = (e: PointerEvent) => {
      if (!e.isPrimary || e.button !== 0 || !board.current) return;
      suppressClick.current = false;
      drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, rotation: board.current.rotation.y };
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e: PointerEvent) => {
      const gesture = drag.current;
      if (!gesture || gesture.id !== e.pointerId || !board.current) return;
      const dx = e.clientX - gesture.x;
      if (Math.hypot(dx, e.clientY - gesture.y) < 6 && !suppressClick.current) return;
      suppressClick.current = true;
      board.current.rotation.y = Math.max(-0.64, Math.min(0.64, gesture.rotation + dx / 245));
      invalidate();
    };
    const end = (e: PointerEvent) => {
      if (drag.current?.id === e.pointerId) drag.current = null;
    };
    const lost = (e: Event) => { e.preventDefault(); onFailure(); };
    canvas.addEventListener("pointerdown", down);
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerup", end);
    canvas.addEventListener("pointercancel", end);
    canvas.addEventListener("webglcontextlost", lost);
    return () => {
      if (nextPaint.current !== null) cancelAnimationFrame(nextPaint.current);
      nextPaint.current = null;
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", end);
      canvas.removeEventListener("pointercancel", end);
      canvas.removeEventListener("webglcontextlost", lost);
    };
  }, [gl, invalidate, onFailure]);

  const pick = (event: ThreeEvent<MouseEvent>, id: ExhibitId) => {
    if (event.delta > 6 || suppressClick.current) return;
    event.stopPropagation();
    select(id);
  };
  const active = { device: -2.85, network: 0, dashboard: 2.82 }[selected];

  return <>
    <color attach="background" args={["#202629"]} />
    <ambientLight intensity={0.85} />
    <hemisphereLight args={["#d0e6f0", "#846746", 1.25]} />
    <directionalLight position={[-3, 7, 4]} color="#ffe3be" intensity={2.25} />
    <directionalLight position={[3, 2, -6]} color="#83afb6" intensity={0.7} />
    <group ref={board} position={[0, -0.24, 0.2]}>
      <Box at={[0, -0.26, 0]} size={[9.25, 0.48, 3.8]} color="#292e2c" />
      <Box at={[0, -0.036, 0]} size={[9.14, 0.067, 3.72]} color="#46514e" />
      <gridHelper args={[9.1, 28, "#66726d", "#4f5955"]} position={[0, 0.007, 0]} scale={[1, 1, 0.4]} />
      {[-4.36, 4.36].map(x => [-1.66, 1.66].map(z => <mesh key={`${x}/${z}`} position={[x, 0.018, z]}>
        <cylinderGeometry args={[0.067, 0.067, 0.023, 8]} /><meshStandardMaterial color="#768580" />
      </mesh>))}
      <Shadow dim={[1.42, 0.92]} x={-2.85} z={0.57} />
      <Shadow dim={[1.42, 0.92]} z={0.26} />
      <Shadow dim={[1.42, 0.92]} x={2.82} z={0.18} />
      <Box at={[0, 0.021, 1.42]} size={[7.56, 0.019, 0.035]} color="#aa8050" />
      {[-2.85, 0, 2.82].map(x => <Box key={x} at={[x, 0.022, 1.23]} size={[0.045, 0.019, 0.43]} color="#aa8050" />)}
      <Exhibit at={[-2.85, 0, 0.43]} id="device" active={selected === "device"} pick={pick}><Device /></Exhibit>
      <Exhibit at={[0, 0, 0.15]} id="network" active={selected === "network"} pick={pick}><Network /></Exhibit>
      <Exhibit at={[2.82, 0, 0.02]} id="dashboard" active={selected === "dashboard"} pick={pick}><Dashboard /></Exhibit>
      <mesh position={[active, 0.045, 1.42]}>
        <sphereGeometry args={[0.085, 12, 8]} />
        <meshStandardMaterial ref={light} color={amber} emissive={amber} emissiveIntensity={0.8} />
      </mesh>
    </group>
  </>;
}

class RendererBoundary extends Component<{ onFailure: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

export default function WorkbenchScene({ selected, select, onReady, onFailure }: SceneProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const storeRef = useRef<ReturnType<ReturnType<typeof createRoot>["render"]> | null>(null);
  const [root, setRoot] = useState<ReturnType<typeof createRoot> | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (!canvas || !container) return;
    let pendingRoot: ReturnType<typeof createRoot> | null = null;
    let active = true;
    const bounds = () => container.getBoundingClientRect();
    const resize = (state: RootState) => {
      const { width, height, top, left } = bounds();
      state.setSize(width, height, top, left);
    };
    const observer = new ResizeObserver(() => {
      const state = storeRef.current?.getState();
      if (state) resize(state);
    });
    const frame = requestAnimationFrame(async () => {
      pendingRoot = createRoot(canvas);
      try {
        const { width, height, top, left } = bounds();
        // Catch errors configuring the real canvas, not a separate WebGL probe.
        await pendingRoot.configure({ events, orthographic: true, flat: true, frameloop: "demand", dpr: [1, 1.5],
          size: { width, height, top, left }, gl: { alpha: false, antialias: true, powerPreference: "low-power" } });
        if (active) {
          setRoot(pendingRoot);
          observer.observe(container);
        }
      } catch {
        if (active) onFailure();
      }
    });
    return () => {
      active = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      storeRef.current = null;
      pendingRoot?.unmount();
    };
  }, [onFailure]);

  useEffect(() => {
    if (!root) return;
    storeRef.current = root.render(<RendererBoundary onFailure={onFailure}>
      <Bench selected={selected} select={select} onReady={onReady} onFailure={onFailure} />
    </RendererBoundary>);
  }, [root, selected, select, onReady, onFailure]);

  return <canvas ref={canvasRef} />;
}

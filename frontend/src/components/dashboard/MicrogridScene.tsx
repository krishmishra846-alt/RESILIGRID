import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { Maximize2, Minimize2, RotateCcw, Wifi, WifiOff } from 'lucide-react';
import { formatHour, type StrategyKey } from '../../lib/formatters';
import type { HourlyDispatchItem, WeatherProfileId } from '../../types/simulation';
import { EnergyFlowLegend } from './EnergyFlowLegend';

interface MicrogridSceneProps {
  snapshot: HourlyDispatchItem | null;
  weatherProfile: WeatherProfileId;
  strategy: StrategyKey;
  selectedHour: number;
  batteryCapacityKwh: number;
}

function checkWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

interface FlowParticlesProps {
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  active: boolean;
  intensityKw: number;
  reducedMotion: boolean;
}

function FlowParticles({
  start,
  end,
  color,
  active,
  intensityKw,
  reducedMotion,
}: FlowParticlesProps) {
  const count = 4;
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const progressRef = useRef<number[]>([0, 0.25, 0.5, 0.75]);

  const startVec = useMemo(() => new THREE.Vector3(...start), [start]);
  const endVec = useMemo(() => new THREE.Vector3(...end), [end]);

  useFrame((_, delta) => {
    if (!active || reducedMotion) return;
    const speed = Math.min(1.6, 0.35 + intensityKw * 0.14);
    for (let i = 0; i < count; i++) {
      progressRef.current[i] = (progressRef.current[i] + delta * speed) % 1;
      const mesh = meshRefs.current[i];
      if (mesh) {
        mesh.position.lerpVectors(startVec, endVec, progressRef.current[i]);
      }
    }
  });

  if (!active) return null;

  const radius = Math.min(0.12, 0.07 + intensityKw * 0.006);

  return (
    <group>
      {Array.from({ length: count }, (_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            meshRefs.current[i] = el;
          }}
          position={[
            THREE.MathUtils.lerp(start[0], end[0], i / count),
            THREE.MathUtils.lerp(start[1], end[1], i / count),
            THREE.MathUtils.lerp(start[2], end[2], i / count),
          ]}
        >
          <sphereGeometry args={[radius, 12, 12]} />
          <meshStandardMaterial
            color={color}
            emissive={color}
            emissiveIntensity={0.85}
            roughness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
}

interface ConduitProps {
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  dimmed?: boolean;
}

function Conduit({ start, end, color, dimmed = false }: ConduitProps) {
  const { midpoint, length, quaternion } = useMemo(() => {
    const s = new THREE.Vector3(...start);
    const e = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(e, s);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(s, e).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      dir.clone().normalize()
    );
    return { midpoint: mid, length: len, quaternion: quat };
  }, [start, end]);

  return (
    <mesh position={midpoint} quaternion={quaternion}>
      <cylinderGeometry args={[0.045, 0.045, length, 8]} />
      <meshStandardMaterial
        color={dimmed ? '#B8C7D9' : color}
        emissive={dimmed ? '#000000' : color}
        emissiveIntensity={dimmed ? 0 : 0.15}
        transparent
        opacity={dimmed ? 0.55 : 0.9}
      />
    </mesh>
  );
}

interface SceneContentProps {
  snapshot: HourlyDispatchItem | null;
  weatherProfile: WeatherProfileId;
  selectedHour: number;
  batteryCapacityKwh: number;
  reducedMotion: boolean;
  controlsRef: React.RefObject<OrbitControlsImpl | null>;
}

function SceneContent({
  snapshot,
  weatherProfile,
  selectedHour,
  batteryCapacityKwh,
  reducedMotion,
  controlsRef,
}: SceneContentProps) {
  const solarKw = snapshot?.solar_kw ?? 0;
  const loadKw = snapshot?.load_kw ?? 0;
  const gridImportKw = snapshot?.grid_import_kw ?? 0;
  const chargeKw = snapshot?.battery_charge_kw ?? 0;
  const dischargeKw = snapshot?.battery_discharge_kw ?? 0;
  const socPct = snapshot?.soc_end_percent ?? 0;
  const isOutage = snapshot?.is_grid_outage ?? false;
  const unservedCrit = snapshot?.unserved_critical_kw ?? 0;

  const isDaytime = selectedHour >= 6 && selectedHour <= 17;
  const skyColor = !isDaytime
    ? '#DCE8F5'
    : weatherProfile === 'monsoon'
    ? '#DDE7F0'
    : weatherProfile === 'cloudy'
    ? '#E4EFF9'
    : '#E8F4FF';

  const weatherIntensity =
    weatherProfile === 'sunny' ? 1.35 : weatherProfile === 'cloudy' ? 0.95 : 0.7;
  const sunLightIntensity = isDaytime ? weatherIntensity : 0.65;

  const solarPos: [number, number, number] = [-3.2, 0.15, -2.2];
  const buildingPos: [number, number, number] = [0, 0.15, 0.8];
  const batteryPos: [number, number, number] = [3.1, 0.15, 1.4];
  const gridPos: [number, number, number] = [3.0, 0.15, -2.6];

  const socRatio = batteryCapacityKwh > 0 ? Math.min(1, Math.max(0.04, socPct / 100)) : 0.04;
  const socColor = socPct <= 16 ? '#D94C4C' : socPct <= 30 ? '#E58B28' : '#16A477';
  const critWarning = unservedCrit > 1e-4;

  return (
    <>
      <color attach="background" args={[skyColor]} />
      <fog attach="fog" args={[skyColor, 20, 38]} />

      {/* Bright daylight ambient & directional lighting */}
      <ambientLight intensity={isDaytime ? 0.95 : 0.75} color="#FFFFFF" />
      <directionalLight
        position={[7, 11, 6]}
        intensity={sunLightIntensity}
        color={weatherProfile === 'sunny' && isDaytime ? '#FFF7E0' : '#F8FAFC'}
        castShadow
      />
      <hemisphereLight args={['#FFFFFF', '#C8DEC9', 0.45]} />

      {/* Sun / Moon orb */}
      <mesh position={[-5.5, isDaytime ? 5.8 : 4.8, -5.5]}>
        <sphereGeometry args={[isDaytime ? 0.55 : 0.35, 16, 16]} />
        <meshStandardMaterial
          color={isDaytime ? '#F3B33D' : '#94A3B8'}
          emissive={isDaytime ? '#F3B33D' : '#64748B'}
          emissiveIntensity={isDaytime ? (weatherProfile === 'sunny' ? 0.9 : 0.45) : 0.2}
        />
      </mesh>

      {/* Natural green ground baseplate */}
      <mesh position={[0, -0.1, 0]} receiveShadow>
        <boxGeometry args={[11.6, 0.3, 9.4]} />
        <meshStandardMaterial color="#E5F0E6" roughness={0.9} metalness={0.05} />
      </mesh>
      <gridHelper args={[11.2, 16, '#BDD4BF', '#D4E4D5']} position={[0, 0.06, 0]} />

      {/* 1. Solar Panel Array */}
      <group position={solarPos}>
        <mesh position={[-0.7, 0.35, 0]}>
          <boxGeometry args={[0.12, 0.7, 0.12]} />
          <meshStandardMaterial color="#64748B" metalness={0.4} roughness={0.4} />
        </mesh>
        <mesh position={[0.7, 0.35, 0]}>
          <boxGeometry args={[0.12, 0.7, 0.12]} />
          <meshStandardMaterial color="#64748B" metalness={0.4} roughness={0.4} />
        </mesh>
        <group position={[0, 0.75, 0]} rotation={[0.42, 0.25, 0]}>
          <mesh>
            <boxGeometry args={[2.3, 0.08, 1.5]} />
            <meshStandardMaterial color="#CBD5E1" metalness={0.4} roughness={0.35} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <boxGeometry args={[2.1, 0.03, 1.3]} />
            <meshStandardMaterial
              color="#244B73"
              emissive="#F3B33D"
              emissiveIntensity={solarKw > 0.05 ? Math.min(0.45, 0.08 + solarKw * 0.06) : 0}
              roughness={0.25}
              metalness={0.5}
            />
          </mesh>
        </group>
      </group>

      {/* 2. Community Centre Building */}
      <group position={buildingPos}>
        <mesh position={[0, 0.75, 0]} castShadow>
          <boxGeometry args={[2.6, 1.5, 2.0]} />
          <meshStandardMaterial color="#F8FAFC" roughness={0.55} metalness={0.1} />
        </mesh>
        <mesh position={[0, 1.55, 0]}>
          <boxGeometry args={[2.8, 0.14, 2.2]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.45} />
        </mesh>
        {/* Windows */}
        <mesh position={[0, 0.8, 1.02]}>
          <boxGeometry args={[1.8, 0.45, 0.04]} />
          <meshStandardMaterial
            color={loadKw > 0 ? '#F3B33D' : '#94A3B8'}
            emissive={loadKw > 0 ? '#F3B33D' : '#000000'}
            emissiveIntensity={loadKw > 0 ? 0.35 : 0}
          />
        </mesh>
        {/* Critical Load Wing / Beacon */}
        <mesh position={[-0.95, 1.8, -0.6]}>
          <boxGeometry args={[0.45, 0.35, 0.45]} />
          <meshStandardMaterial
            color={critWarning ? '#D94C4C' : '#16A477'}
            emissive={critWarning ? '#D94C4C' : '#16A477'}
            emissiveIntensity={critWarning ? 0.8 : 0.4}
          />
        </mesh>
      </group>

      {/* 3. Battery Storage Container (BESS) */}
      <group position={batteryPos}>
        <mesh position={[0, 0.65, 0]} castShadow>
          <boxGeometry args={[1.6, 1.3, 1.1]} />
          <meshStandardMaterial color="#E7EEF5" roughness={0.4} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.65, 0.57]}>
          <boxGeometry args={[0.92, 0.96, 0.04]} />
          <meshStandardMaterial color="#CBD5E1" />
        </mesh>
        <mesh position={[0, 0.18 + (0.9 * socRatio) / 2, 0.6]}>
          <boxGeometry args={[0.82, Math.max(0.05, 0.9 * socRatio), 0.05]} />
          <meshStandardMaterial
            color={socColor}
            emissive={socColor}
            emissiveIntensity={0.45}
          />
        </mesh>
      </group>

      {/* 4. Electrical Grid Tower */}
      <group position={gridPos}>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[1.1, 0.24, 1.1]} />
          <meshStandardMaterial color="#CBD5E1" roughness={0.6} />
        </mesh>
        <mesh position={[0, 1.35, 0]}>
          <cylinderGeometry args={[0.09, 0.18, 2.4, 6]} />
          <meshStandardMaterial color="#64748B" metalness={0.5} roughness={0.4} />
        </mesh>
        <mesh position={[0, 2.25, 0]}>
          <boxGeometry args={[1.2, 0.08, 0.1]} />
          <meshStandardMaterial color="#475569" metalness={0.5} />
        </mesh>
        <mesh position={[0, 2.62, 0]}>
          <sphereGeometry args={[0.17, 12, 12]} />
          <meshStandardMaterial
            color={isOutage ? '#D94C4C' : '#3478C8'}
            emissive={isOutage ? '#D94C4C' : '#3478C8'}
            emissiveIntensity={isOutage ? 0.9 : gridImportKw > 0.05 ? 0.75 : 0.25}
          />
        </mesh>
      </group>

      {/* Conduits & Animated Energy Flow Particles */}
      <Conduit
        start={[-2.4, 0.35, -1.6]}
        end={[-0.9, 0.35, 0.3]}
        color="#F3B33D"
        dimmed={solarKw <= 0.01}
      />
      <FlowParticles
        start={[-2.4, 0.42, -1.6]}
        end={[-0.9, 0.42, 0.3]}
        color="#F3B33D"
        active={solarKw > 0.01}
        intensityKw={solarKw}
        reducedMotion={reducedMotion}
      />

      <Conduit
        start={[-2.2, 0.25, -1.9]}
        end={[2.4, 0.25, 1.1]}
        color="#F3B33D"
        dimmed={!(solarKw > 0.01 && chargeKw > 0.01)}
      />
      <FlowParticles
        start={[-2.2, 0.32, -1.9]}
        end={[2.4, 0.32, 1.1]}
        color="#F3B33D"
        active={solarKw > 0.01 && chargeKw > 0.01}
        intensityKw={chargeKw}
        reducedMotion={reducedMotion}
      />

      <Conduit
        start={[2.3, 0.35, 1.2]}
        end={[1.3, 0.35, 0.9]}
        color="#16A477"
        dimmed={chargeKw <= 0.01 && dischargeKw <= 0.01}
      />
      <FlowParticles
        start={dischargeKw > 0.01 ? [2.3, 0.42, 1.2] : [1.3, 0.42, 0.9]}
        end={dischargeKw > 0.01 ? [1.3, 0.42, 0.9] : [2.3, 0.42, 1.2]}
        color="#16A477"
        active={dischargeKw > 0.01 || chargeKw > 0.01}
        intensityKw={Math.max(dischargeKw, chargeKw)}
        reducedMotion={reducedMotion}
      />

      <Conduit
        start={[2.5, 0.35, -2.1]}
        end={[0.8, 0.35, 0.1]}
        color={isOutage ? '#D94C4C' : '#3478C8'}
        dimmed={isOutage || gridImportKw <= 0.01}
      />
      <FlowParticles
        start={[2.5, 0.42, -2.1]}
        end={[0.8, 0.42, 0.1]}
        color="#3478C8"
        active={!isOutage && gridImportKw > 0.01}
        intensityKw={gridImportKw}
        reducedMotion={reducedMotion}
      />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.08}
        enablePan={false}
        minDistance={7}
        maxDistance={18}
        minPolarAngle={Math.PI / 6}
        maxPolarAngle={Math.PI / 2.25}
      />
    </>
  );
}

function StaticMicrogridFallback({ snapshot }: { snapshot: HourlyDispatchItem | null }) {
  const isOutage = snapshot?.is_grid_outage ?? false;
  return (
    <div className="flex h-full min-h-[340px] flex-col items-center justify-center rounded-2xl bg-[#E8F4FF] p-6 text-center">
      <p className="text-base font-bold text-[#172B4D]">
        2D Microgrid Schematic (WebGL Unavailable)
      </p>
      <p className="mt-1 text-sm text-[#52657D]">
        Displaying live simulation values for the selected hour.
      </p>
      <div className="mt-5 grid w-full max-w-md grid-cols-2 gap-3 text-sm tabular-nums">
        <div className="rounded-xl border border-[#DCE5EF] bg-white p-3.5 shadow-xs">
          <span className="font-semibold text-[#B8770E]">Solar Output</span>
          <p className="mt-1 text-lg font-bold text-[#172B4D]">
            {(snapshot?.solar_kw ?? 0).toFixed(2)} kW
          </p>
        </div>
        <div className="rounded-xl border border-[#DCE5EF] bg-white p-3.5 shadow-xs">
          <span className="font-semibold text-[#16865D]">Battery SOC</span>
          <p className="mt-1 text-lg font-bold text-[#172B4D]">
            {(snapshot?.soc_end_percent ?? 0).toFixed(1)}%
          </p>
        </div>
        <div className="rounded-xl border border-[#DCE5EF] bg-white p-3.5 shadow-xs">
          <span className={`font-semibold ${isOutage ? 'text-[#D94C4C]' : 'text-[#3478C8]'}`}>
            {isOutage ? 'GRID OFFLINE' : 'Grid Import'}
          </span>
          <p className="mt-1 text-lg font-bold text-[#172B4D]">
            {(snapshot?.grid_import_kw ?? 0).toFixed(2)} kW
          </p>
        </div>
        <div className="rounded-xl border border-[#DCE5EF] bg-white p-3.5 shadow-xs">
          <span className="font-semibold text-[#52657D]">Facility Load</span>
          <p className="mt-1 text-lg font-bold text-[#172B4D]">
            {(snapshot?.load_kw ?? 0).toFixed(2)} kW
          </p>
        </div>
      </div>
    </div>
  );
}

export function MicrogridScene({
  snapshot,
  weatherProfile,
  strategy,
  selectedHour,
  batteryCapacityKwh,
}: MicrogridSceneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const [webglOk, setWebglOk] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    setWebglOk(checkWebGLAvailable());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const handleResetCamera = () => {
    if (controlsRef.current) {
      controlsRef.current.object.position.set(9.5, 7.5, 9.5);
      controlsRef.current.target.set(0, 0.5, 0);
      controlsRef.current.update();
    }
  };

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const isOutage = snapshot?.is_grid_outage ?? false;
  const socPct = snapshot?.soc_end_percent ?? 0;

  return (
    <div
      ref={containerRef}
      className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-[#DCE5EF] bg-[#E8F4FF] shadow-xs sm:h-[430px]"
    >
      {webglOk ? (
        <Canvas
          camera={{ position: [9.5, 7.5, 9.5], fov: 38 }}
          dpr={[1, 1.5]}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <SceneContent
            snapshot={snapshot}
            weatherProfile={weatherProfile}
            selectedHour={selectedHour}
            batteryCapacityKwh={batteryCapacityKwh}
            reducedMotion={reducedMotion}
            controlsRef={controlsRef}
          />
        </Canvas>
      ) : (
        <StaticMicrogridFallback snapshot={snapshot} />
      )}

      {/* Top-left telemetry overlay */}
      <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap items-center gap-2">
        <div className="rounded-lg border border-[#DCE5EF] bg-white/95 px-3 py-1.5 text-xs shadow-xs">
          <span className="font-bold tabular-nums text-[#172B4D]">
            {formatHour(selectedHour)}
          </span>
          <span className="mx-1.5 text-[#718198]">·</span>
          <span className="font-semibold text-[#52657D]">
            {strategy === 'optimized' ? 'Resilience-first LP' : 'Baseline'}
          </span>
        </div>
        {snapshot ? (
          <div className="hidden rounded-lg border border-[#DCE5EF] bg-white/95 px-3 py-1.5 text-xs tabular-nums text-[#52657D] shadow-xs sm:block">
            Solar <span className="font-bold text-[#B8770E]">{snapshot.solar_kw.toFixed(1)} kW</span>
            <span className="mx-1.5">·</span>
            Load <span className="font-bold text-[#172B4D]">{snapshot.load_kw.toFixed(1)} kW</span>
          </div>
        ) : null}
      </div>

      {/* Top-right status overlay */}
      <div className="pointer-events-none absolute top-3 right-3 flex items-center gap-2">
        <div className="rounded-lg border border-[#DCE5EF] bg-white/95 px-3 py-1.5 text-xs tabular-nums shadow-xs">
          <span className="font-medium text-[#52657D]">SOC </span>
          <span className="font-bold text-[#16865D]">{socPct.toFixed(1)}%</span>
        </div>
        <div
          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold shadow-xs ${
            isOutage
              ? 'border-[#D94C4C]/40 bg-white/95 text-[#D94C4C]'
              : 'border-[#3478C8]/30 bg-white/95 text-[#3478C8]'
          }`}
        >
          {isOutage ? <WifiOff className="h-3.5 w-3.5" /> : <Wifi className="h-3.5 w-3.5" />}
          {isOutage ? 'GRID OFFLINE' : 'GRID ONLINE'}
        </div>
      </div>

      {/* Bottom-left legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 rounded-lg border border-[#DCE5EF] bg-white/95 px-3 py-1.5 shadow-xs">
        <EnergyFlowLegend />
      </div>

      {/* Bottom-right camera controls */}
      {webglOk ? (
        <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleResetCamera}
            aria-label="Reset 3D camera"
            title="Reset camera"
            className="rounded-lg border border-[#DCE5EF] bg-white/95 p-2 text-[#52657D] shadow-xs transition hover:bg-[#EDF3FA] hover:text-[#172B4D]"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={handleToggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Fullscreen 3D view'}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="rounded-lg border border-[#DCE5EF] bg-white/95 p-2 text-[#52657D] shadow-xs transition hover:bg-[#EDF3FA] hover:text-[#172B4D]"
          >
            {isFullscreen ? (
              <Minimize2 className="h-4 w-4" />
            ) : (
              <Maximize2 className="h-4 w-4" />
            )}
          </button>
        </div>
      ) : null}
    </div>
  );
}

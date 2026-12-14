'use client';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { BORDER_LENS, BORDER_PTS } from './borders';

/**
 * Marshrut xaritasi (3D yer shari): davlat chegaralari, NASA tungi surati.
 * Jo'nash joyi tanlansa — kamera unga yaqinlashadi; manzil ham tanlansa — ikkalasi sig'adigan
 * qilib uzoqlashadi, yoy yer ustidan manzilgacha chiziladi va yuk shu yo'l bo'ylab uchadi.
 */
export type GeoPoint = { lat: number; lng: number; name: string };

const R = 1;
const toVec = (lat: number, lng: number, r = R) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const th = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
};
const toLatLng = (v: THREE.Vector3) => {
  const n = v.clone().normalize();
  const lat = 90 - (Math.acos(n.y) * 180) / Math.PI;
  const lng = ((Math.atan2(n.z, -n.x) * 180) / Math.PI) - 180;
  return { lat, lng: ((lng + 540) % 360) - 180 };
};
/** Nuqtani kameraga qaratadigan burilish (shimol doim tepada) */
const facing = (lat: number, lng: number) => ({ x: (lat * Math.PI) / 180, y: Math.PI / 2 - ((lng + 180) * Math.PI) / 180 });
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const ease = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));

/** Havo yo'li bo'yicha masofa (km) */
export function greatCircleKm(a: GeoPoint, b: GeoPoint) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLng = (b.lng - a.lng) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
}

function arcCurve(a: THREE.Vector3, b: THREE.Vector3) {
  const dist = a.distanceTo(b);
  const lift = Math.max(0.06, dist * 0.45);
  const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(R + lift);
  const c1 = a.clone().lerp(mid, 0.5).normalize().multiplyScalar(R + lift * 0.8);
  const c2 = b.clone().lerp(mid, 0.5).normalize().multiplyScalar(R + lift * 0.8);
  return new THREE.CubicBezierCurve3(a, c1, c2, b);
}

function Earth() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, has: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec2 vUv; void main(){ vUv = uv; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: [
      'uniform sampler2D map; uniform float has; varying vec3 vN; varying vec2 vUv;',
      'void main(){',
      '  float f = pow(1.0 - max(dot(vN, vec3(0.0,0.0,1.0)), 0.0), 2.2);',
      '  vec3 base = vec3(0.015,0.04,0.08) + vec3(0.03,0.2,0.34) * f;',
      '  vec3 t = has > 0.5 ? texture2D(map, vUv).rgb : vec3(0.0);',
      '  float lum = dot(t, vec3(0.299,0.587,0.114));',
      '  vec3 land = vec3(0.06,0.14,0.22) * smoothstep(0.02, 0.12, lum);',
      '  vec3 lights = pow(t, vec3(1.3)) * vec3(1.8,1.4,0.85) * 1.5;',
      '  gl_FragColor = vec4(base + land + lights, 1.0);',
      '}',
    ].join('\n'),
  }), []);
  useEffect(() => {
    new THREE.TextureLoader().load('/media/earth-night-sm.jpg', (t) => { t.anisotropy = 4; mat.uniforms.map.value = t; mat.uniforms.has.value = 1; });
  }, [mat]);
  return <mesh><sphereGeometry args={[R * 0.998, 72, 72]} /><primitive object={mat} attach="material" /></mesh>;
}

function Borders() {
  const geo = useMemo(() => {
    const seg: number[] = [];
    let k = 0;
    for (const len of BORDER_LENS) {
      for (let i = 0; i < len - 1; i++) {
        const a = toVec(BORDER_PTS[(k + i) * 2] / 100, BORDER_PTS[(k + i) * 2 + 1] / 100, R + 0.0015);
        const b = toVec(BORDER_PTS[(k + i + 1) * 2] / 100, BORDER_PTS[(k + i + 1) * 2 + 1] / 100, R + 0.0015);
        seg.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
      k += len;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    return g;
  }, []);
  return <lineSegments geometry={geo}><lineBasicMaterial color="#5eead4" transparent opacity={0.32} depthWrite={false} /></lineSegments>;
}

function Atmosphere() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 vN; void main(){ float i = pow(max(0.0, 0.62 - dot(vN, vec3(0.0,0.0,1.0))), 3.0); gl_FragColor = vec4(0.16,0.72,0.86,1.0) * i * 1.1; }',
  }), []);
  return <mesh scale={1.1}><sphereGeometry args={[R, 48, 48]} /><primitive object={mat} attach="material" /></mesh>;
}

function useLabel(text: string, color: string) {
  return useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 96;
    const g = c.getContext('2d')!;
    g.font = '700 40px Inter, system-ui, sans-serif';
    const w = Math.min(500, g.measureText(text).width + 32);
    g.fillStyle = 'rgba(3,10,20,0.78)';
    g.beginPath(); g.roundRect(0, 18, w, 60, 18); g.fill();
    g.fillStyle = color; g.fillText(text, 16, 62);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    return { t, w: w / 512 };
  }, [text, color]);
}

function Marker({ p, color, label, pulse }: { p: GeoPoint; color: string; label: string; pulse?: boolean }) {
  const pos = useMemo(() => toVec(p.lat, p.lng, R + 0.003), [p.lat, p.lng]);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize()), [pos]);
  const ring = useRef<THREE.Mesh>(null);
  const { t, w } = useLabel(label, color);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const u = (clock.elapsedTime * 0.8) % 1;
    ring.current.scale.setScalar(1 + u * (pulse ? 3.5 : 2));
    (ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.8;
  });
  return (
    <group>
      <group position={pos} quaternion={q}>
        <mesh><circleGeometry args={[0.014, 24]} /><meshBasicMaterial color={color} /></mesh>
        <mesh ref={ring}><ringGeometry args={[0.017, 0.022, 32]} /><meshBasicMaterial color={color} transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
      </group>
      {/* sizeAttenuation=false — nom ekranda doim bir xil o'lchamda (kamera uzoqlashsa ham) */}
      <sprite position={pos.clone().normalize().multiplyScalar(R + 0.02)} scale={[0.3 * w, 0.056, 1]} center={new THREE.Vector2(-0.06, -0.1)}>
        <spriteMaterial map={t} transparent depthWrite={false} sizeAttenuation={false} />
      </sprite>
    </group>
  );
}

function Route({ a, b, start }: { a: GeoPoint; b: GeoPoint; start: React.RefObject<number> }) {
  const curve = useMemo(() => arcCurve(toVec(a.lat, a.lng), toVec(b.lat, b.lng)), [a.lat, a.lng, b.lat, b.lng]);
  const tube = useMemo(() => new THREE.TubeGeometry(curve, 160, 0.0045, 8, false), [curve]);
  const glow = useMemo(() => new THREE.TubeGeometry(curve, 160, 0.013, 8, false), [curve]);
  const total = tube.index!.count;
  const per = 8 * 6;
  const cargo = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime - (start.current ?? 0);
    const k = ease((t - 1.1) / 1.6); // kamera uzoqlashgach chiziladi
    const n = Math.floor((k * total) / per) * per;
    tube.setDrawRange(0, n); glow.setDrawRange(0, n);
    if (cargo.current) {
      cargo.current.visible = k > 0.02;
      const u = k < 1 ? k : ((t - 2.7) * 0.22) % 1;
      cargo.current.position.copy(curve.getPointAt(Math.max(0, Math.min(1, u))));
    }
  });
  return (
    <group>
      <mesh geometry={glow}><meshBasicMaterial color="#2dd4bf" transparent opacity={0.18} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
      <mesh geometry={tube}><meshBasicMaterial color="#5eead4" /></mesh>
      <group ref={cargo}>
        <mesh><sphereGeometry args={[0.012, 16, 16]} /><meshBasicMaterial color="#ffffff" /></mesh>
        <mesh><sphereGeometry args={[0.032, 16, 16]} /><meshBasicMaterial color="#5eead4" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
      </group>
    </group>
  );
}

/** Kamera "parvozi": jo'nash joyiga yaqinlashish → ikkala nuqtani ko'rsatish uchun uzoqlashish */
function Rig({ from, to, start, globe }: { from: GeoPoint | null; to: GeoPoint | null; start: React.RefObject<number>; globe: React.RefObject<THREE.Group | null> }) {
  const plan = useMemo(() => {
    const home = { lat: 41.3, lng: 69.2 };
    if (!from) return { a: home, b: home, dA: 3.1, dB: 3.1 };
    if (!to) return { a: from, b: from, dA: 2.0, dB: 2.0 };
    const va = toVec(from.lat, from.lng), vb = toVec(to.lat, to.lng);
    const ang = va.angleTo(vb);
    const mid = toLatLng(va.clone().add(vb).lengthSq() < 1e-6 ? va : va.clone().add(vb));
    return { a: from, b: mid, dA: 2.0, dB: THREE.MathUtils.clamp(2.15 + ang * 1.55, 2.2, 4.4) };
  }, [from, to]);
  const cur = useRef({ x: 0.72, y: 3.3, d: 3.1 });
  useFrame(({ camera, clock }, dt) => {
    const g = globe.current; if (!g) return;
    const t = clock.elapsedTime - (start.current ?? 0);
    const fa = facing(plan.a.lat, plan.a.lng), fb = facing(plan.b.lat, plan.b.lng);
    const k = ease((t - 0.9) / 1.4);
    const tx = fa.x + (fb.x - fa.x) * k;
    const ty = fa.y + wrap(fb.y - fa.y) * k;
    const td = plan.dA + (plan.dB - plan.dA) * k;
    const s = 1 - Math.pow(0.02, dt); // silliq ergashish
    const c = cur.current;
    c.x += (tx - c.x) * s; c.y += wrap(ty - c.y) * s; c.d += (td - c.d) * s;
    // tanlov bo'lmasa — Markaziy Osiyo atrofida sekin tebranish
    const idle = !from ? Math.sin(clock.elapsedTime * 0.2) * 0.35 : 0;
    g.rotation.set(c.x, c.y + idle, 0);
    camera.position.set(0, 0, c.d);
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function Scene({ from, to }: { from: GeoPoint | null; to: GeoPoint | null }) {
  const globe = useRef<THREE.Group>(null);
  const start = useRef(0);
  const key = `${from?.lat},${from?.lng}|${to?.lat},${to?.lng}`;
  const clockRef = useRef<THREE.Clock | null>(null);
  useFrame(({ clock }) => { clockRef.current = clock; });
  // Har safar marshrut o'zgarganda animatsiya qaytadan boshlanadi
  useEffect(() => { start.current = clockRef.current?.elapsedTime ?? 0; }, [key]);
  return (
    <>
      <Atmosphere />
      <group ref={globe}>
        <Earth />
        <Borders />
        {from && <Marker p={from} color="#ffffff" label={from.name} />}
        {to && <Marker p={to} color="#5eead4" label={to.name} pulse />}
        {from && to && <Route key={key} a={from} b={to} start={start} />}
      </group>
      <Rig from={from} to={to} start={start} globe={globe} />
    </>
  );
}

export default function RouteGlobe({ from, to, className, distanceLabel }: { from: GeoPoint | null; to: GeoPoint | null; className?: string; distanceLabel?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    if (wrapRef.current) io.observe(wrapRef.current);
    return () => io.disconnect();
  }, []);
  const km = from && to ? greatCircleKm(from, to) : null;
  return (
    <div ref={wrapRef} className={`relative overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#0b2340_0%,#050b14_70%)] ${className ?? ''}`}>
      <Canvas frameloop={visible ? 'always' : 'never'} dpr={[1, 1.75]} camera={{ position: [0, 0, 3.1], fov: 34 }} gl={{ antialias: true, alpha: true }}>
        <Scene from={from} to={to} />
      </Canvas>
      {km !== null && km > 0 && distanceLabel && (
        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/40 px-3 py-1 font-mono text-[11px] font-semibold text-white/85 backdrop-blur">
          ≈ {km.toLocaleString('ru-RU')} km · {distanceLabel}
        </span>
      )}
      <span className="pointer-events-none absolute bottom-1.5 right-2.5 text-[9px] text-white/35">NASA · Natural Earth · GeoNames</span>
    </div>
  );
}

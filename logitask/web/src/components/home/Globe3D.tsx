'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { LAND_DOTS } from './landDots';

/**
 * Bosh sahifadagi 3D yer shari: quruqlik nuqtalari, Toshkentdan chiquvchi yorug' marshrutlar,
 * yo'l bo'ylab harakatlanuvchi yuklar. Sichqoncha bilan aylantiriladi.
 */
const R = 1;
const HUB = { name: 'Toshkent', lat: 41.3, lng: 69.24 };
const CITIES = [
  { name: 'Moskva', lat: 55.75, lng: 37.62 }, { name: 'Istanbul', lat: 41.0, lng: 28.97 }, { name: 'Berlin', lat: 52.52, lng: 13.4 },
  { name: 'Olmaota', lat: 43.24, lng: 76.9 }, { name: 'Urumchi', lat: 43.83, lng: 87.62 }, { name: 'Dubay', lat: 25.2, lng: 55.27 },
  { name: 'Varshava', lat: 52.23, lng: 21.01 }, { name: 'Qozon', lat: 55.8, lng: 49.1 }, { name: 'Shanxay', lat: 31.23, lng: 121.47 },
  { name: 'Tehron', lat: 35.69, lng: 51.39 },
];

const toVec = (lat: number, lng: number, r = R) => {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lng + 180) * (Math.PI / 180);
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(theta), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(theta));
};

/** Ikki nuqta orasida yer ustidan ko'tarilgan yoy */
function arcCurve(a: THREE.Vector3, b: THREE.Vector3) {
  const dist = a.distanceTo(b);
  const mid = a.clone().add(b).multiplyScalar(0.5).normalize().multiplyScalar(R + dist * 0.62);
  const c1 = a.clone().lerp(mid, 0.5).normalize().multiplyScalar(R + dist * 0.5);
  const c2 = b.clone().lerp(mid, 0.5).normalize().multiplyScalar(R + dist * 0.5);
  return new THREE.CubicBezierCurve3(a, c1, c2, b);
}

/** Shahar nomi — canvas'dan chizilgan sprite */
function useLabel(text: string, hub: boolean) {
  return useMemo(() => {
    const c = document.createElement('canvas');
    const scale = 2;
    c.width = 256 * scale; c.height = 64 * scale;
    const g = c.getContext('2d')!;
    g.scale(scale, scale);
    g.font = `${hub ? 700 : 600} ${hub ? 26 : 22}px Inter, system-ui, sans-serif`;
    g.fillStyle = hub ? '#5eead4' : 'rgba(255,255,255,0.82)';
    g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 6;
    g.fillText(text, 8, 40);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }, [text, hub]);
}

function Label({ pos, text, hub }: { pos: THREE.Vector3; text: string; hub?: boolean }) {
  const tex = useLabel(text, !!hub);
  const p = pos.clone().normalize().multiplyScalar(R + 0.045);
  return (
    <sprite position={p} scale={[0.36, 0.09, 1]} center={new THREE.Vector2(hub ? -0.12 : -0.06, hub ? -0.2 : 0.35)}>
      <spriteMaterial map={tex} transparent depthWrite={false} />
    </sprite>
  );
}

function LandDots() {
  const geo = useMemo(() => {
    const n = LAND_DOTS.length / 2;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const hub = toVec(HUB.lat, HUB.lng);
    const near = new THREE.Color('#5eead4');
    const far = new THREE.Color('#3b82f6');
    const v = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      v.copy(toVec(LAND_DOTS[i * 2] / 10, LAND_DOTS[i * 2 + 1] / 10, R + 0.002));
      pos.set([v.x, v.y, v.z], i * 3);
      // Markaziy Osiyoga yaqin nuqtalar firuza, uzoqlari ko'k
      const k = Math.min(1, v.distanceTo(hub) / 1.4);
      const c = near.clone().lerp(far, k);
      col.set([c.r, c.g, c.b], i * 3);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, []);
  return (
    <points geometry={geo}>
      <pointsMaterial size={0.0085} vertexColors transparent opacity={0.38} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

/** Atmosfera — chekkalarda yorug' halqa (fresnel) */
function Atmosphere() {
  const mat = useMemo(() => new THREE.ShaderMaterial({
    transparent: true, side: THREE.BackSide, blending: THREE.AdditiveBlending, depthWrite: false,
    vertexShader: 'varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 vN; void main(){ float i = pow(max(0.0, 0.62 - dot(vN, vec3(0.0,0.0,1.0))), 3.0); gl_FragColor = vec4(0.16,0.72,0.86,1.0) * i * 1.15; }',
  }), []);
  return <mesh scale={1.11}><sphereGeometry args={[R, 64, 64]} /><primitive object={mat} attach="material" /></mesh>;
}

/**
 * Shar yuzasi: NASA "Black Marble" tungi surati — haqiqiy shahar chiroqlari.
 * Chiroqlar iliq rangga bo'yaladi, okean/quruqlik to'q ko'k, chetlarida yorug' halqa.
 */
function Core() {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  const mat = useMemo(() => new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, has: { value: 0 }, fade: { value: 0 } },
    vertexShader: 'varying vec3 vN; varying vec2 vUv; void main(){ vUv = uv; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: [
      'uniform sampler2D map; uniform float has; uniform float fade; varying vec3 vN; varying vec2 vUv;',
      'void main(){',
      '  float f = pow(1.0 - max(dot(vN, vec3(0.0,0.0,1.0)), 0.0), 2.4);',
      '  vec3 base = vec3(0.012,0.03,0.065) + vec3(0.03,0.22,0.36) * f;',
      '  vec3 t = has > 0.5 ? texture2D(map, vUv).rgb : vec3(0.0);',
      '  float lum = dot(t, vec3(0.299,0.587,0.114));',
      // quruqlik konturi (xira ko'k) + shahar chiroqlari (iliq oltin)
      '  vec3 land = vec3(0.05,0.12,0.2) * smoothstep(0.02, 0.12, lum);',
      '  vec3 lights = pow(t, vec3(1.35)) * vec3(1.9,1.45,0.85) * 1.6;',
      '  gl_FragColor = vec4(base + (land + lights) * fade, 1.0);',
      '}',
    ].join('\n'),
  }), []);
  useEffect(() => {
    const url = window.innerWidth < 1024 ? '/media/earth-night-sm.jpg' : '/media/earth-night.jpg';
    new THREE.TextureLoader().load(url, (t) => { t.anisotropy = 8; setTex(t); });
  }, []);
  useEffect(() => { if (tex) { mat.uniforms.map.value = tex; mat.uniforms.has.value = 1; } }, [tex, mat]);
  // Tekstura yuklangach — silliq paydo bo'ladi
  useFrame((_, dt) => { if (tex && mat.uniforms.fade.value < 1) mat.uniforms.fade.value = Math.min(1, mat.uniforms.fade.value + dt * 0.8); });
  return <mesh><sphereGeometry args={[R * 0.995, 96, 96]} /><primitive object={mat} attach="material" /></mesh>;
}

function Route({ to, index, dim }: { to: (typeof CITIES)[number]; index: number; dim: boolean }) {
  const curve = useMemo(() => arcCurve(toVec(HUB.lat, HUB.lng), toVec(to.lat, to.lng)), [to]);
  const pts = useMemo(() => curve.getPoints(90), [curve]);
  const line = useMemo(() => {
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    g.setDrawRange(0, 0);
    const m = new THREE.LineBasicMaterial({ color: '#2dd4bf', transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false });
    return new THREE.Line(g, m);
  }, [pts]);
  const cargo = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);
  const speed = 0.085 + (index % 4) * 0.018;
  const offset = index * 0.137;
  const delay = 0.6 + index * 0.18;

  useFrame(({ clock }) => {
    (line.material as THREE.LineBasicMaterial).opacity = dim ? 0.18 : 0.55;
    const t = clock.getElapsedTime();
    // 1) marshrut chizig'i asta chiziladi
    const k = Math.min(1, Math.max(0, (t - delay) / 1.4));
    line.geometry.setDrawRange(0, Math.floor(k * pts.length));
    // 2) yuk yo'l bo'ylab harakatlanadi (chizilib bo'lgach)
    if (cargo.current && glow.current) {
      const visible = k >= 1;
      cargo.current.visible = glow.current.visible = visible;
      if (visible) {
        const u = (t * speed + offset) % 1;
        const p = curve.getPointAt(u);
        cargo.current.position.copy(p);
        glow.current.position.copy(p);
        const s = 0.7 + Math.sin(u * Math.PI) * 0.6;
        glow.current.scale.setScalar(s);
      }
    }
  });

  return (
    <group>
      <primitive object={line} />
      <mesh ref={cargo}><sphereGeometry args={[0.011, 12, 12]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <mesh ref={glow}><sphereGeometry args={[0.022, 16, 16]} /><meshBasicMaterial color="#5eead4" transparent opacity={0.35} blending={THREE.AdditiveBlending} depthWrite={false} /></mesh>
    </group>
  );
}

function CityMarker({ lat, lng, hub }: { lat: number; lng: number; hub?: boolean }) {
  const pos = useMemo(() => toVec(lat, lng, R + 0.004), [lat, lng]);
  const ring = useRef<THREE.Mesh>(null);
  const q = useMemo(() => new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), pos.clone().normalize()), [pos]);
  useFrame(({ clock }) => {
    if (!ring.current) return;
    const u = (clock.getElapsedTime() * (hub ? 0.7 : 0.45) + lat) % 1;
    ring.current.scale.setScalar(1 + u * (hub ? 3.2 : 2));
    (ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - u) * (hub ? 0.8 : 0.5);
  });
  return (
    <group position={pos} quaternion={q}>
      <mesh><circleGeometry args={[hub ? 0.02 : 0.012, 24]} /><meshBasicMaterial color={hub ? '#5eead4' : '#ffffff'} /></mesh>
      <mesh ref={ring}><ringGeometry args={[hub ? 0.024 : 0.015, hub ? 0.03 : 0.019, 32]} /><meshBasicMaterial color="#5eead4" transparent depthWrite={false} side={THREE.DoubleSide} /></mesh>
    </group>
  );
}

/** Haqiqiy e'londagi yo'nalish: oltin yoy chiziladi va yuk shu yo'ldan yuradi */
export type GlobeFocus = { key: string; from: { lat: number; lng: number; name: string }; to: { lat: number; lng: number; name: string } };

function FocusRoute({ focus, reduced }: { focus: GlobeFocus; reduced: boolean }) {
  const { curve, a, b, line } = useMemo(() => {
    const a = toVec(focus.from.lat, focus.from.lng);
    const b = toVec(focus.to.lat, focus.to.lng);
    const curve = arcCurve(a, b);
    const line = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 120, 0.011, 8, false),
      new THREE.MeshBasicMaterial({ color: '#ffb845', toneMapped: false }),
    );
    return { curve, a, b, line };
  }, [focus]);
  useEffect(() => () => { line.geometry.dispose(); (line.material as THREE.Material).dispose(); }, [line]);
  const cargo = useRef<THREE.Mesh>(null);
  const born = useRef<number | null>(null);
  useFrame(() => {
    // Haqiqiy vaqt bo'yicha: kadrlar siyrak qurilmada ham chiziq 1.3 soniyada chiziladi
    born.current ??= performance.now();
    const age = (performance.now() - born.current) / 1000;
    const k = reduced ? 1 : Math.min(1, age / 1.3);
    const count = line.geometry.index!.count;
    line.geometry.setDrawRange(0, Math.floor((k * count) / 48) * 48);
    cargo.current?.position.copy(curve.getPointAt(reduced ? 0.5 : (age * 0.22) % 1));
  });
  return (
    <group>
      <primitive object={line} />
      <mesh ref={cargo}><sphereGeometry args={[0.018, 16, 16]} /><meshBasicMaterial color="#ffffff" /></mesh>
      <CityMarker lat={focus.from.lat} lng={focus.from.lng} />
      <CityMarker lat={focus.to.lat} lng={focus.to.lng} />
      <Label pos={a} text={focus.from.name} hub />
      <Label pos={b} text={focus.to.name} />
    </group>
  );
}

/** Yo'nalish o'rtasini kameraga qaratadigan burchaklar */
function facing(f: GlobeFocus) {
  const v = toVec(f.from.lat, f.from.lng).add(toVec(f.to.lat, f.to.lng)).normalize();
  // Markazdan biroz yuqoriga: sharning pastini qidiruv paneli yopib turadi
  return { y: Math.atan2(-v.x, v.z) - 0.08, x: THREE.MathUtils.clamp(Math.atan2(v.y, Math.hypot(v.x, v.z)) - 0.32, -0.5, 1.0) };
}

/** Aylanish: tanlangan yo'nalishga buriladi + sichqoncha bilan sudrash (inertsiya bilan) */
function Earth({ reduced, focus }: { reduced: boolean; focus: GlobeFocus | null }) {
  const group = useRef<THREE.Group>(null);
  const { gl } = useThree();
  const drag = useRef({ active: false, x: 0, y: 0, vx: 0, vy: 0 });
  // Markaziy Osiyo kameraga qaragan holda boshlanadi
  const base = useMemo(() => ({ y: 3.3, x: 0.6 }), []);
  const spin = useRef(0); // foydalanuvchi sudragan burchak
  const aim = useRef({ ...base });

  useEffect(() => {
    const el = gl.domElement;
    const down = (e: PointerEvent) => { drag.current.active = true; drag.current.x = e.clientX; drag.current.y = e.clientY; el.setPointerCapture(e.pointerId); el.style.cursor = 'grabbing'; };
    const move = (e: PointerEvent) => {
      const d = drag.current;
      if (!d.active) return;
      d.vx = (e.clientX - d.x) * 0.005; d.vy = (e.clientY - d.y) * 0.004;
      d.x = e.clientX; d.y = e.clientY;
    };
    const up = () => { drag.current.active = false; el.style.cursor = 'grab'; };
    el.style.cursor = 'grab';
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    return () => { el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); };
  }, [gl]);

  useFrame((_, dt) => {
    const g = group.current; if (!g) return;
    const d = drag.current;
    spin.current += d.vx;
    const t = performance.now() / 1000;
    // Markaziy Osiyo atrofida yengil tebranish — marshrutlar doim ko'rinib turadi
    const sway = reduced ? 0 : Math.sin(t * 0.16) * 0.38;
    const target = focus ? facing(focus) : base;
    const k = reduced ? 1 : 1 - Math.exp(-Math.min(dt, 1) * 2.2);
    const turn = target.y - aim.current.y;
    aim.current.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * k; // eng qisqa tomonga buriladi
    aim.current.x += (target.x - aim.current.x) * k;
    g.rotation.y = aim.current.y + spin.current + (focus ? sway * 0.25 : sway);
    if (!d.active) spin.current *= 0.995; // sudrab qo'yilgan shar asta o'z joyiga qaytadi
    g.rotation.x = THREE.MathUtils.clamp(g.rotation.x + d.vy, -0.5, 1.0);
    d.vx *= d.active ? 0.5 : 0.94; d.vy *= d.active ? 0.5 : 0.9;
    // sudrash tugagach og'ish asta asl holatiga qaytadi
    if (!d.active) g.rotation.x += (aim.current.x - g.rotation.x) * 0.05;
  });

  const hubPos = useMemo(() => toVec(HUB.lat, HUB.lng), []);
  return (
    <group ref={group} rotation={[base.x, base.y, 0]}>
      <Core />
      <LandDots />
      {CITIES.map((c, i) => <Route key={c.name} to={c} index={i} dim={!!focus} />)}
      {focus && <FocusRoute key={focus.key} focus={focus} reduced={reduced} />}
      {!focus && CITIES.map((c) => <CityMarker key={c.name} lat={c.lat} lng={c.lng} />)}
      <CityMarker lat={HUB.lat} lng={HUB.lng} hub />
      {!focus && <Label pos={hubPos} text={HUB.name} hub />}
      {!focus && CITIES.filter((c) => ['Moskva', 'Istanbul', 'Berlin', 'Dubay', 'Urumchi'].includes(c.name)).map((c) => <Label key={c.name} pos={toVec(c.lat, c.lng)} text={c.name} />)}
    </group>
  );
}

export default function Globe3D({ className, focus = null }: { className?: string; focus?: GlobeFocus | null }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    // Ekrandan chiqqanda chizishni to'xtatish — batareya va protsessorni tejaydi
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.05 });
    if (wrap.current) io.observe(wrap.current);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={wrap} className={className}>
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 3.55], fov: 38 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        style={{ touchAction: 'pan-y' }}
      >
        <Atmosphere />
        <Earth reduced={reduced} focus={focus} />
      </Canvas>
    </div>
  );
}

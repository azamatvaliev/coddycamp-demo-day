'use client';
import { useEffect, useRef, useState } from 'react';

/**
 * Kinematik video pleer (WebGL). Haqiqiy kunduzgi kadrlarni real vaqtda
 * saytning tungi palitrasiga (to'q ko'k + firuza) o'tkazadi: "day-for-night" rang korreksiyasi,
 * kino donadorligi, linza xromatik aberratsiyasi, vinyetka, kliplar orasida silliq o'tish.
 * WebGL bo'lmasa yoki "harakatni kamaytirish" yoqilgan bo'lsa — CSS filtrli oddiy video/poster.
 */
export type Clip = { src: string; poster: string };

const VERT = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `
precision highp float;
varying vec2 uv;
uniform sampler2D a; uniform sampler2D b;
uniform float mixAB; uniform float time; uniform vec2 res; uniform vec2 vidA; uniform vec2 vidB; uniform float intensity;

// "object-fit: cover" — video nisbati saqlanadi
vec2 cover(vec2 st, vec2 vid) {
  float rs = res.x / res.y, rv = vid.x / vid.y;
  vec2 s = rs > rv ? vec2(1.0, rv / rs) : vec2(rs / rv, 1.0);
  return (st - 0.5) * s + 0.5;
}
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

vec3 sampleCA(sampler2D t, vec2 st, vec2 vid) {
  vec2 c = cover(st, vid);
  vec2 d = (st - 0.5) * 0.0035; // chetlarda yengil xromatik aberratsiya
  return vec3(texture2D(t, cover(st + d, vid)).r, texture2D(t, c).g, texture2D(t, cover(st - d, vid)).b);
}

vec3 grade(vec3 c, vec2 st) {
  float lum = dot(c, vec3(0.299, 0.587, 0.114));
  // Tungi palitra: soyalar — chuqur dengiz ko'ki, yorug' joylar — oy nuri firuzasi
  vec3 night = mix(vec3(0.010, 0.028, 0.062), vec3(0.42, 0.80, 0.90), smoothstep(0.04, 0.98, lum));
  vec3 cool = c * vec3(0.52, 0.74, 1.0);
  vec3 col = mix(night, cool, 0.4) * 1.14; // biroz yorqinroq
  // Osmon (kadr tepasi) qoraytiriladi — tun hissi
  col *= 1.0 - 0.42 * smoothstep(0.55, 1.0, st.y) * smoothstep(0.45, 0.9, lum);
  // Kontrast (S-egri chiziq)
  col = clamp((col - 0.5) * 1.16 + 0.5, 0.0, 1.0);
  col = col * col * (3.0 - 2.0 * col) * 0.55 + col * 0.45;
  // Eng yorug' joylarda firuza nur (bloom'ga o'xshash)
  col += vec3(0.18, 0.83, 0.75) * pow(lum, 5.0) * 0.55;
  return col;
}

void main() {
  vec3 ca = grade(sampleCA(a, uv, vidA), uv);
  vec3 cb = grade(sampleCA(b, uv, vidB), uv);
  vec3 col = mix(ca, cb, smoothstep(0.0, 1.0, mixAB));
  // Vinyetka
  vec2 q = uv - 0.5;
  col *= 1.0 - dot(q, q) * 1.35;
  // Kino donadorligi va juda nozik skan chiziqlari
  float g = hash(uv * res + fract(time) * 100.0) - 0.5;
  col += g * 0.055;
  col *= 0.985 + 0.015 * sin(uv.y * res.y * 1.6);
  gl_FragColor = vec4(col, 1.0);
}`;

function makeVideo(src: string) {
  const v = document.createElement('video');
  v.src = src; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.crossOrigin = 'anonymous';
  v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
  return v;
}

export function CinematicVideo({ clips, className, onClip }: { clips: Clip[]; className?: string; onClip?: (i: number) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<'webgl' | 'plain' | 'still'>('webgl');
  const [ready, setReady] = useState(false);
  const [plainIdx, setPlainIdx] = useState(0);
  const onClipRef = useRef(onClip);
  onClipRef.current = onClip;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setMode('still'); return; }
    const cv = canvas.current!;
    const gl = cv.getContext('webgl', { antialias: false, premultipliedAlpha: false, powerPreference: 'high-performance' });
    if (!gl) { setMode('plain'); return; }

    // --- Shader dasturi
    const sh = (type: number, src: string) => { const s = gl.createShader(type)!; gl.shaderSource(s, src); gl.compileShader(s); return s; };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { setMode('plain'); return; }
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const uMix = U('mixAB'), uTime = U('time'), uRes = U('res'), uVA = U('vidA'), uVB = U('vidB');
    gl.uniform1i(U('a'), 0); gl.uniform1i(U('b'), 1); gl.uniform1f(U('intensity'), 1);
    const tex = [0, 1].map((unit) => {
      const t = gl.createTexture()!;
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, 1, 1, 0, gl.RGB, gl.UNSIGNED_BYTE, new Uint8Array([3, 8, 16]));
      return t;
    });
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

    // --- Videolar: joriy (A) va keyingi (B). Keyingisi faqat kerak bo'lganda yuklanadi
    let idx = 0;
    let A = makeVideo(clips[0].src);
    let B: HTMLVideoElement | null = null;
    let fade = 0; // 0..1 o'tish
    let fading = false;
    let visible = false;
    let raf = 0;
    const FADE_S = 1.3;

    const upload = (unit: number, v: HTMLVideoElement) => {
      if (v.readyState < 2) return false;
      gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex[unit]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, v);
      return true;
    };
    const resize = () => {
      const r = wrap.current!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      cv.width = Math.max(2, Math.round(r.width * dpr)); cv.height = Math.max(2, Math.round(r.height * dpr));
      gl.viewport(0, 0, cv.width, cv.height); gl.uniform2f(uRes, cv.width, cv.height);
    };
    resize();
    const ro = new ResizeObserver(resize); ro.observe(wrap.current!);

    A.addEventListener('playing', () => setReady(true), { once: true });
    const start = Date.now();
    const loop = () => {
      raf = requestAnimationFrame(loop);
      if (!visible) return;
      gl.uniform1f(uTime, (Date.now() - start) / 1000);
      if (upload(0, A)) gl.uniform2f(uVA, A.videoWidth, A.videoHeight);
      // Klip tugashiga oz qolganda keyingisini boshlash va silliq o'tish
      if (clips.length > 1 && !fading && A.duration && A.currentTime > A.duration - FADE_S - 0.15) {
        idx = (idx + 1) % clips.length;
        B = makeVideo(clips[idx].src);
        void B.play().catch(() => undefined);
        fading = true; fade = 0;
        onClipRef.current?.(idx);
      }
      if (fading && B) {
        if (upload(1, B)) { gl.uniform2f(uVB, B.videoWidth, B.videoHeight); fade = Math.min(1, fade + 1 / (60 * FADE_S)); }
        if (fade >= 1) {
          // B endi asosiy klip
          A.pause(); A.removeAttribute('src'); A.load();
          A = B; B = null; fading = false; fade = 0;
          const t0 = tex[0]; tex[0] = tex[1]; tex[1] = t0;
          gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex[0]);
          gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex[1]);
          gl.uniform2f(uVA, A.videoWidth, A.videoHeight);
        }
      }
      if (clips.length === 1 && A.ended) { A.currentTime = 0; void A.play(); }
      gl.uniform1f(uMix, fade);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    raf = requestAnimationFrame(loop);

    // Ekranda ko'rinmasa — video ham, chizish ham to'xtaydi (batareya va trafik tejaladi)
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) { void A.play().catch(() => setMode('plain')); void B?.play().catch(() => undefined); }
      else { A.pause(); B?.pause(); }
    }, { threshold: 0.02 });
    io.observe(wrap.current!);

    return () => {
      cancelAnimationFrame(raf); io.disconnect(); ro.disconnect();
      for (const v of [A, B]) if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [clips]);

  // Zaxira rejim: oddiy video, CSS bilan taxminiy tungi rang
  useEffect(() => {
    if (mode !== 'plain' || clips.length < 2) return;
    const id = setInterval(() => setPlainIdx((x) => (x + 1) % clips.length), 12000);
    return () => clearInterval(id);
  }, [mode, clips.length]);

  const cssGrade = { filter: 'saturate(.55) hue-rotate(165deg) brightness(.62) contrast(1.15)' };
  return (
    <div ref={wrap} className={`overflow-hidden bg-[#03070d] ${className ?? 'relative'}`}>
      {mode === 'webgl' && (
        <>
          {/* Video yuklanguncha — poster (bir xil rang filtri bilan) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={clips[0].poster} alt="" aria-hidden className={`absolute inset-0 size-full object-cover transition-opacity duration-1000 ${ready ? 'opacity-0' : 'opacity-100'}`} style={cssGrade} />
          <canvas ref={canvas} className={`absolute inset-0 size-full transition-opacity duration-1000 ${ready ? 'opacity-100' : 'opacity-0'}`} />
        </>
      )}
      {mode === 'plain' && (
        <video key={clips[plainIdx].src} className="absolute inset-0 size-full object-cover" style={cssGrade} src={clips[plainIdx].src} poster={clips[plainIdx].poster} autoPlay muted loop playsInline />
      )}
      {mode === 'still' && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={clips[0].poster} alt="" aria-hidden className="absolute inset-0 size-full object-cover" style={cssGrade} />
      )}
    </div>
  );
}

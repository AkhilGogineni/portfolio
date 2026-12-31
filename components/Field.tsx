"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

const COLS = 74;
const ROWS = 46;
const GAP = 0.44;

const vertex = /* glsl */ `
  attribute vec3 aOffset;
  uniform float uTime;
  uniform vec2 uMouse;
  uniform vec2 uHalf;
  varying float vH;
  varying float vY;
  varying float vFade;
  varying vec3 vN;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  void main() {
    vec2 g = aOffset.xz;
    float id = hash(g * 3.17);
    // A slow swell, a wave of load travelling across the field, and the odd burst.
    float swell = sin(g.x * 0.22 + uTime * 0.28) * sin(g.y * 0.31 - uTime * 0.2) * 0.5 + 0.5;
    float wave = pow(sin(g.x * 0.38 + g.y * 0.16 - uTime * 0.8) * 0.5 + 0.5, 3.0);
    float burst = step(0.988, hash(g * 3.17 + floor(uTime * 2.5)));
    float near = smoothstep(3.4, 0.0, length(g - uMouse));
    float h = 0.08 + swell * 1.25 * (0.25 + 0.75 * id) + wave * 0.9 * id + burst * 1.5 + near * 2.1;

    vec3 p = position;
    vY = p.y + 0.5;
    p.y = vY * h;
    p += aOffset;

    vH = h;
    vN = normal;
    vFade = 1.0 - smoothstep(0.45, 1.0, length(g / uHalf));
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`;

const fragment = /* glsl */ `
  varying float vH;
  varying float vY;
  varying float vFade;
  varying vec3 vN;
  void main() {
    vec3 lo = vec3(0.03, 0.06, 0.13);   // navy
    vec3 mid = vec3(0.31, 0.45, 0.6);   // seal blue
    vec3 hi = vec3(0.86, 0.91, 0.97);   // pale blue
    vec3 hot = vec3(0.91, 0.2, 0.43);   // crimson pink
    float t = clamp(vH / 3.0, 0.0, 1.0);
    vec3 c = mix(lo, mid, smoothstep(0.0, 0.6, t));
    c = mix(c, hi, smoothstep(0.55, 1.0, t));
    // Only the very tallest bars, the bursts and the ones under the pointer, catch the accent.
    c = mix(c, hot, smoothstep(0.78, 1.0, t) * 0.85);
    float light = vN.y > 0.5 ? 1.0 : (abs(vN.x) > 0.5 ? 0.5 : 0.28);
    c *= light * mix(0.3, 1.0, vY) * vFade;
    gl_FragColor = vec4(c, 1.0);
  }
`;

function Bars() {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const ndc = useRef({ x: 9, y: 9 });
  const target = useRef(new THREE.Vector2(99, 99));
  const { camera, gl } = useThree();

  const geometry = useMemo(() => {
    const g = new THREE.InstancedBufferGeometry();
    const box = new THREE.BoxGeometry(0.3, 1, 0.3);
    g.index = box.index;
    g.setAttribute("position", box.getAttribute("position"));
    g.setAttribute("normal", box.getAttribute("normal"));
    const offsets = new Float32Array(COLS * ROWS * 3);
    let i = 0;
    for (let x = 0; x < COLS; x++) {
      for (let z = 0; z < ROWS; z++) {
        offsets[i++] = (x - COLS / 2) * GAP;
        offsets[i++] = 0;
        offsets[i++] = (z - ROWS / 2) * GAP;
      }
    }
    g.setAttribute("aOffset", new THREE.InstancedBufferAttribute(offsets, 3));
    g.instanceCount = COLS * ROWS;
    return g;
  }, []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uMouse: { value: new THREE.Vector2(99, 99) },
      uHalf: { value: new THREE.Vector2((COLS * GAP) / 2, (ROWS * GAP) / 2) },
    }),
    [],
  );

  useEffect(() => {
    // The canvas sits behind the text and takes no pointer events, so listen on the window.
    const onMove = (e: MouseEvent) => {
      const r = gl.domElement.getBoundingClientRect();
      ndc.current.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      ndc.current.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, [gl]);

  const ray = useMemo(() => new THREE.Raycaster(), []);
  const ground = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);

  useFrame((state) => {
    if (!mat.current) return;
    if (ndc.current.x !== 9) {
      ray.setFromCamera(new THREE.Vector2(ndc.current.x, ndc.current.y), camera);
      if (ray.ray.intersectPlane(ground, hit)) target.current.set(hit.x, hit.z);
    }
    const m = mat.current.uniforms.uMouse.value as THREE.Vector2;
    if (m.x === 99) m.copy(target.current);
    m.lerp(target.current, 0.07);
    mat.current.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <mesh geometry={geometry} frustumCulled={false} position={[3.2, 0, 0]}>
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} />
    </mesh>
  );
}

// A field of bars rising and falling like live throughput. It swells under the pointer.
export default function Field() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  // Read from the browser once, on the observer's first report. The canvas waits for it.
  const [setup, setSetup] = useState<{ still: boolean; zoom: number } | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => {
      setSetup(
        (s) =>
          s ?? {
            still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
            zoom: window.innerWidth < 720 ? 34 : Math.max(52, window.innerWidth / 22),
          },
      );
      setVisible(entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="field" aria-hidden="true">
      {setup && (
        <Canvas
          orthographic
          camera={{ position: [12, 9.5, 12], zoom: setup.zoom, near: -60, far: 120 }}
          dpr={[1, 1.75]}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          frameloop={setup.still ? "demand" : visible ? "always" : "never"}
          onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
        >
          <Bars />
        </Canvas>
      )}
    </div>
  );
}

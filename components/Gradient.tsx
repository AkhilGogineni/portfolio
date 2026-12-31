"use client";

import { useEffect, useRef, useState } from "react";
import { ShaderGradient, ShaderGradientCanvas } from "@shadergradient/react";

// The contact section's moving backdrop. Mounted only when the section is near the viewport.
export default function Gradient() {
  const wrap = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  const [still, setStill] = useState<boolean | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setStill((s) => s ?? window.matchMedia("(prefers-reduced-motion: reduce)").matches);
        setShow(entry.isIntersecting);
      },
      { rootMargin: "400px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="gradient" aria-hidden="true">
      {show && (
        <ShaderGradientCanvas style={{ position: "absolute", inset: 0 }} pixelDensity={1} fov={45} pointerEvents="none">
          <ShaderGradient
            animate={still ? "off" : "on"}
            type="waterPlane"
            shader="defaults"
            uSpeed={0.18}
            uStrength={2.6}
            uDensity={1.3}
            uFrequency={5.5}
            uAmplitude={0}
            color1="#2f5480"
            color2="#e8336d"
            color3="#060c18"
            positionX={0}
            positionY={0.4}
            positionZ={0}
            rotationX={0}
            rotationY={10}
            rotationZ={50}
            cAzimuthAngle={180}
            cPolarAngle={105}
            cDistance={3.4}
            cameraZoom={1}
            lightType="3d"
            brightness={1.1}
            reflection={0.1}
            grain="on"
          />
        </ShaderGradientCanvas>
      )}
    </div>
  );
}

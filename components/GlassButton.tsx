"use client";

import { useSyncExternalStore } from "react";
import LiquidGlass from "liquid-glass-react";
import Email from "./Email";

const subscribe = () => () => {};
const canRefract = () => window.matchMedia("(min-width: 901px) and (pointer: fine)").matches;

// The contact button is real refracting glass over the moving gradient on desktop,
// and a plain frosted button elsewhere.
export default function GlassButton() {
  const liquid = useSyncExternalStore(subscribe, canRefract, () => false);

  if (!liquid) return <Email className="glass-plain" label="Email me" />;

  return (
    <div className="glass-slot">
      <LiquidGlass
        displacementScale={70}
        blurAmount={0.06}
        saturation={140}
        aberrationIntensity={2}
        elasticity={0.3}
        cornerRadius={999}
        padding="26px 56px"
        style={{ position: "absolute", top: "50%", left: "50%" }}
      >
        <Email className="glass-label" label="Email me" />
      </LiquidGlass>
    </div>
  );
}

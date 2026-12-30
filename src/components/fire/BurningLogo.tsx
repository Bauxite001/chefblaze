"use client";

import type { RefObject } from "react";
import { Logo } from "@/components/brand/Logo";
import { logoMask } from "@/components/brand/logo-paths";
import { Flames } from "./Flames";

/** The logo with fire inside the letters. */
export function BurningLogo({ className = "", dial, heat }: { className?: string; dial?: RefObject<number>; heat?: number }) {
  return (
    <div className={`burning ${className}`}>
      <Logo title="Blaze" />
      <div className="burning-fire" style={{ maskImage: logoMask, WebkitMaskImage: logoMask }}>
        <Flames dial={dial} heat={heat} />
      </div>
    </div>
  );
}

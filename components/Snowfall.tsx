"use client";

import { useEffect, useMemo, useState } from "react";

/**
 * Full-screen CSS snowfall. Generated deterministically so server and client
 * markup match on the first paint, then gently varied after mount.
 */
export default function Snowfall() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const flakes = useMemo(() => {
    const count = 70;
    return Array.from({ length: count }, (_, i) => {
      // Deterministic pseudo-random (no Math.random during SSR).
      const seed = (i * 9301 + 49297) % 233280;
      const rnd = seed / 233280;
      const rnd2 = ((i * 4909 + 7) % 1000) / 1000;
      const size = 3 + Math.round(rnd * 6);
      return {
        left: `${Math.round(rnd * 100)}%`,
        size,
        duration: 9 + rnd2 * 14,
        delay: -(rnd2 * 20).toFixed(2),
        opacity: 0.35 + rnd * 0.55,
        blur: rnd2 > 0.7,
      };
    });
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      style={{ contain: "strict" }}
    >
      {flakes.map((flake, i) => (
        <span
          key={i}
          className="snowflake"
          style={{
            left: flake.left,
            width: flake.size,
            height: flake.size,
            opacity: mounted ? flake.opacity : 0.6,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            filter: flake.blur ? "blur(1px)" : undefined,
          }}
        />
      ))}
    </div>
  );
}

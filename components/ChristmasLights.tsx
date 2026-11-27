"use client";

const COLORS = ["#FF4D6D", "#FFD166", "#2EE6A6", "#5B8CFF", "#C084FC", "#FFFFFF"];

/**
 * Cartoon string of Christmas lights. The wire sags between bulbs and each
 * bulb glows on its own rhythm. Purely decorative.
 */
export default function ChristmasLights({
  count = 18,
  flip = false,
}: {
  count?: number;
  flip?: boolean;
}) {
  const bulbs = Array.from({ length: count }, (_, i) => ({
    color: COLORS[i % COLORS.length],
    delay: `${(i % 6) * 0.28}s`,
    sag: Math.sin((i / (count - 1)) * Math.PI) * 10,
  }));

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none relative h-16 w-full select-none"
      style={{ transform: flip ? "scaleY(-1)" : undefined }}
    >
      <svg
        className="absolute inset-x-0 top-0 h-6 w-full"
        viewBox="0 0 1200 40"
        preserveAspectRatio="none"
      >
        <path
          d="M0,4 C 200,34 400,34 600,4 C 800,34 1000,34 1200,4"
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M0,4 C 200,34 400,34 600,4 C 800,34 1000,34 1200,4"
          fill="none"
          stroke="rgba(255,255,255,0.10)"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </svg>

      <div className="absolute inset-x-0 top-0 flex justify-between px-1 sm:px-4">
        {bulbs.map((bulb, i) => (
          <div
            key={i}
            className="flex flex-col items-center"
            style={{ marginTop: `${6 + bulb.sag}px` }}
          >
            <span
              className="bulb"
              style={{
                color: bulb.color,
                background: `radial-gradient(circle at 35% 25%, #ffffff 0%, ${bulb.color} 55%, ${bulb.color} 100%)`,
                animationDelay: bulb.delay,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

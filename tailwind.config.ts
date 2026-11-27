import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        xmas: {
          red: "#FF4D6D",
          "red-dark": "#C9184A",
          "red-light": "#FF7A93",
          green: "#2EE6A6",
          "green-dark": "#0FBF7E",
          "green-light": "#7CFFD1",
          blue: "#5B8CFF",
          "blue-light": "#9FC4FF",
          cream: "#EEF6FF",
          gold: "#FFD166",
          ink: "#EEF6FF",
          night: "#050B1F",
        },
      },
      fontFamily: {
        display: ["Baloo 2", "Fredoka", "Trebuchet MS", "sans-serif"],
        body: ["Nunito", "Segoe UI", "Trebuchet MS", "sans-serif"],
      },
      boxShadow: {
        cartoon: "0 18px 40px -20px rgba(0, 0, 0, 0.8)",
        "cartoon-sm": "0 10px 24px -14px rgba(0, 0, 0, 0.75)",
        glow: "0 0 28px rgba(46, 230, 166, 0.45)",
      },
      keyframes: {
        sway: {
          "0%, 100%": { transform: "rotate(-2.5deg)" },
          "50%": { transform: "rotate(2.5deg)" },
        },
        bobble: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.35", transform: "scale(0.85)" },
          "50%": { opacity: "1", transform: "scale(1.15)" },
        },
        pulseRing: {
          "0%": { transform: "scale(0.9)", opacity: "0.7" },
          "70%": { transform: "scale(1.35)", opacity: "0" },
          "100%": { transform: "scale(1.35)", opacity: "0" },
        },
        wiggle: {
          "0%, 100%": { transform: "rotate(-6deg)" },
          "50%": { transform: "rotate(6deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "100%": { backgroundPosition: "200% 50%" },
        },
      },
      animation: {
        sway: "sway 4.5s ease-in-out infinite",
        bobble: "bobble 3.2s ease-in-out infinite",
        twinkle: "twinkle 2.4s ease-in-out infinite",
        pulseRing: "pulseRing 2.6s ease-out infinite",
        wiggle: "wiggle 1.8s ease-in-out infinite",
        shimmer: "shimmer 6s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;

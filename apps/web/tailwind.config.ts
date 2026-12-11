import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        /* shadcn/ui CSS variable tokens */
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        /* DESIGN.md Semantic & Warm-Stone Surface Tokens */
        stone: {
          ground: "var(--bg-page-stone)",
          well: "var(--surface-recessed)",
          hairline: "var(--hairline)",
        },
        safety: {
          critical: "var(--safety-critical)",
          "critical-tint": "var(--safety-critical-tint)",
          "critical-ink": "var(--safety-critical-ink)",
          "critical-ring": "var(--safety-critical-ring)",
          caution: "var(--safety-caution)",
          "caution-tint": "var(--safety-caution-tint)",
          "caution-ink": "var(--safety-caution-ink)",
          "caution-ring": "var(--safety-caution-ring)",
          advisory: "var(--safety-advisory)",
          "advisory-tint": "var(--safety-advisory-tint)",
          "advisory-ink": "var(--safety-advisory-ink)",
          "advisory-ring": "var(--safety-advisory-ring)",
          safe: "var(--safety-safe)",
          "safe-tint": "var(--safety-safe-tint)",
          "safe-ink": "var(--safety-safe-ink)",
          "safe-ring": "var(--safety-safe-ring)",
          verified: "var(--safety-verified)",
          "verified-tint": "var(--safety-verified-tint)",
          "verified-ink": "var(--safety-verified-ink)",
          "verified-ring": "var(--safety-verified-ring)",
        },
        /* Preserved legacy semantic palette for unmigrated routes */
        brand: {
          DEFAULT: "#09090B",
          primary: "#1D4ED8",
          accent: "#C81E1E",
        },
        danger: {
          critical: "#C81E1E",
          "critical-bg": "#FEF2F2",
          "critical-border": "#FECACA",
          "critical-dark": "#991B1B",
          warning: "#C2410C",
          "warning-bg": "#FFF7ED",
          "warning-border": "#FED7AA",
          caution: "#B45309",
          "caution-bg": "#FFFBEB",
          "caution-border": "#FDE68A",
          safe: "#047857",
          "safe-bg": "#ECFDF5",
          "safe-border": "#A7F3D0",
        },
        surface: {
          base: "#FFFFFF",
          subtle: "#F7F5F0",
          muted: "#EFECE6",
          border: "#E4DFD5",
          dark: "#09090B",
          panel: "#1B1B1E",
        },
        content: {
          primary: "#09090B",
          secondary: "#52525B",
          muted: "#71717A",
          inverse: "#FAFAFA",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-jakarta)",
          "var(--font-hind-siliguri)",
          "var(--font-noto-bengali)",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "sans-serif",
        ],
        bengali: [
          "var(--font-hind-siliguri)",
          "var(--font-noto-bengali)",
          "sans-serif",
        ],
        mono: [
          "var(--font-jetbrains-mono)",
          "ui-monospace",
          "SFMono-Regular",
          "Menlo",
          "monospace",
        ],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        "floating-day": "0 8px 28px rgba(9, 9, 11, 0.10)",
        "floating-night": "0 12px 32px rgba(0, 0, 0, 0.45)",
        card: "0 1px 3px 0 rgba(9, 9, 11, 0.06)",
        overlay: "0 10px 30px -5px rgba(9, 9, 11, 0.12)",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;

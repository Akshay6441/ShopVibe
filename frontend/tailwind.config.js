/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      colors: {
        // ── Brand tokens (warm lifestyle palette) ─────────────────────────────
        // brand-primary: teal — CTAs, active nav, primary actions
        brand: {
          50:  "#f0fdfa",
          100: "#ccfbf1",
          200: "#99f6e4",
          300: "#5eead4",
          400: "#2dd4bf",
          500: "#14b8a6",
          600: "#0d9488",
          700: "#0f766e",
          800: "#115e59",
          900: "#134e4a",
          950: "#042f2e",
        },
        // brand-secondary: orange — secondary CTAs, "Shop Now", promo
        orange: {
          400: "#ffac5f",
          500: "#FF7A1A",   // --brand-secondary
          600: "#e86300",
          700: "#c25300",
        },
        // accent-purple: hero bgs, featured badges, electronics tint
        purple: {
          50:  "#f5f0ff",
          100: "#ede0ff",
          200: "#d9bfff",
          300: "#bf8fff",
          400: "#a366f5",
          500: "#9B4FE0",   // --accent-purple
          600: "#8338cc",
          700: "#6a28aa",
          800: "#562192",
          900: "#431b73",
        },
        // Keep primary as alias to brand for existing classes
        primary: {
          50:  "#f0fdfa",
          100: "#ccfbf1",
          200: "#99f6e4",
          300: "#5eead4",
          400: "#2dd4bf",
          500: "#14b8a6",
          600: "#0d9488",
          700: "#0f766e",
          800: "#115e59",
          900: "#134e4a",
          950: "#042f2e",
        },
        accent: {
          400: "#ffac5f",
          500: "#FF7A1A",
          600: "#e86300",
        },
        // Status tokens — ONLY for functional state meaning (never decorative)
        status: {
          success: "#16A34A",   // in-stock, verified, active — green
          warning: "#F59E0B",   // low stock, pending — amber
          danger:  "#DC2626",   // destructive, out-of-stock, log out — red
        },
      },
      fontFamily: {
        sans:    ["Inter", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
        display: ["Poppins", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card:        "0 4px 24px -4px rgba(0,0,0,0.10)",
        "card-hover":"0 8px 40px -4px rgba(0,0,0,0.18)",
        "brand-glow":"0 0 0 3px rgba(45,212,191,0.25)",
      },
      animation: {
        "fade-in":  "fadeIn 0.4s ease-out",
        "slide-up": "slideUp 0.4s ease-out",
      },
      keyframes: {
        float:   { "0%,100%": { transform: "translateY(0)" }, "50%": { transform: "translateY(-14px)" } },
        fadeIn:  { "0%": { opacity: 0 }, "100%": { opacity: 1 } },
        slideUp: { "0%": { opacity: 0, transform: "translateY(20px)" }, "100%": { opacity: 1, transform: "translateY(0)" } },
      },
    },
  },
  plugins: [],
};

import type { Config } from "tailwindcss";

// Two families only. Poppins is the interface and the white headlines; Manrope
// is the red accent line, the section labels and the small captions.
const poppins = ["var(--font-poppins)", "ui-sans-serif", "system-ui", "sans-serif"];
const manrope = ["var(--font-manrope)", "ui-sans-serif", "system-ui", "sans-serif"];

/**
 * Palette supplied with the brand board, used verbatim: page, alternating
 * section, card, brand red, primary and secondary text, and the border tone.
 * Surfaces stay darker than the text so the site reads as a dark room with a
 * red light in it.
 */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#090909",
        paper: "#141414",
        card: "#1C1C1C",
        ink: "#F5F2ED",
        muted: "#A8A8A8",
        line: "#303030",
        cobalt: {
          DEFAULT: "#E53935",
          deep: "#B32420",
          soft: "#2A1110",
        },
        clay: {
          DEFAULT: "#E53935",
          deep: "#B32420",
          soft: "#2A1110",
        },
        saffron: {
          DEFAULT: "#E53935",
          deep: "#B32420",
          soft: "#2A1110",
        },
        sage: {
          DEFAULT: "#A8A8A8",
          deep: "#303030",
          soft: "#1C1C1C",
        },
        mist: "#141414",
        lilac: "#141414",
      },
      fontFamily: {
        // `sans` is the document default, `display` names the headline use of
        // the same family, `accent` is Manrope.
        sans: poppins,
        display: poppins,
        accent: manrope,
      },
      boxShadow: {
        lift: "0 36px 72px -44px rgba(0,0,0,0.9)",
        card: "0 1px 1px rgba(0,0,0,0.4), 0 22px 48px -38px rgba(0,0,0,0.85)",
        cinema: "0 64px 128px -70px rgba(0,0,0,0.95)",
        rail: "0 1px 2px rgba(0,0,0,0.5), 0 18px 44px -34px rgba(0,0,0,0.9)",
      },
      maxWidth: {
        shell: "1400px",
      },
      transitionTimingFunction: {
        cinema: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
    },
  },
  plugins: [],
};

export default config;

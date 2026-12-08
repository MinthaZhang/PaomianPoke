/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#1a1a1a",
        cream: "#fff6e0",
        paper: "#ffefd0",
        felt: "#14261f",
        felth: "#1d3a2c",
        noodle: "#ffd93d",
        hot: "#ff3b30",
        chilly: "#2f6bff",
        coin: "#ffcf1b",
        plum: "#7b2cbf",
      },
      fontFamily: {
        display: ['"ZCOOL KuaiLe"', "Impact", '"Arial Black"', "system-ui", "sans-serif"],
        body: ['"Noto Sans SC"', "system-ui", "-apple-system", "sans-serif"],
        num: ['"DIN Alternate"', "Impact", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 0 rgba(0,0,0,.55)",
        pop: "0 8px 0 rgba(0,0,0,.45)",
        glow: "0 0 24px rgba(255,217,61,.55)",
      },
      keyframes: {
        float: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-6px)" },
        },
        pop: {
          "0%": { transform: "scale(.6)", opacity: "0" },
          "70%": { transform: "scale(1.08)", opacity: "1" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        shine: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        shake: {
          "0%,100%": { transform: "translateX(0)" },
          "25%": { transform: "translateX(-4px) rotate(-1deg)" },
          "75%": { transform: "translateX(4px) rotate(1deg)" },
        },
      },
      animation: {
        float: "float 3.2s ease-in-out infinite",
        pop: "pop .28s cubic-bezier(.2,1.4,.4,1) both",
        shine: "shine 2.4s linear infinite",
        shake: "shake .3s ease-in-out",
      },
    },
  },
  plugins: [],
};

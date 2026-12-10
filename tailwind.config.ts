import type { Config } from "tailwindcss";
export default {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#FFF9F0",   // 奶油纸
        blush: "#FBD5DA",   // 暖粉
        petal: "#F4A5B0",   // 花瓣粉
        bloom: "#E5484D",   // 小红花红
        sun: "#FFC857",     // 花蕊黄
        leaf: "#8DB28A",    // 叶绿
        ink: "#4B3A3A",     // 墨褐
        mute: "#9B8888",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      boxShadow: { card: "0 2px 0 #F3E3D3, 0 10px 24px -12px rgba(120,70,60,.25)" },
    },
  },
  plugins: [],
} satisfies Config;

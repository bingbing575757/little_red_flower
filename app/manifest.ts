import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "小红花",
    short_name: "小红花",
    description: "送小红花，换共同的小心愿",
    start_url: "/",
    display: "standalone",
    background_color: "#FFF9F0",
    theme_color: "#FFF9F0",
    lang: "zh-CN",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}

import type { MetadataRoute } from "next";

/**
 * Web app manifest so Zwyp can be installed on a phone's home screen.
 * Android needs PNG icons at 192 and 512 px (SVG alone fails to install);
 * they live in public/icons and are rendered from src/app/icon.svg.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Zwyp",
    short_name: "Zwyp",
    description: "Swap what you have for what you want.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#faf8ff",
    theme_color: "#5b21b6",
    categories: ["shopping", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}

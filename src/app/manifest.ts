import type { MetadataRoute } from "next";

/** Web app manifest so Zwyp can be added to a phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Zwyp",
    short_name: "Zwyp",
    description: "Swap what you have for what you want.",
    start_url: "/",
    display: "standalone",
    background_color: "#faf8ff",
    theme_color: "#5b21b6",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jatayu — Atmospheric Intelligence",
    short_name: "Jatayu",
    description:
      "Personalized winter smog defense, inversion timing, and daily lung shield.",
    start_url: "/",
    display: "standalone",
    background_color: "#0F172A",
    theme_color: "#0F172A",
    orientation: "portrait",
    icons: [
      {
        src: "/jatayu-logo.webp",
        sizes: "192x192",
        type: "image/webp",
        purpose: "maskable",
      },
      {
        src: "/jatayu-logo.webp",
        sizes: "512x512",
        type: "image/webp",
        purpose: "any",
      },
    ],
    shortcuts: [
      {
        name: "Check Safe Window",
        url: "/?tab=routine",
        description: "View today's thermal lift safe ventilation hours",
      },
      {
        name: "Scan Room Leak",
        url: "/?tab=indoor&action=scan",
        description: "Audit room window gaps using Gemini Vision",
      },
    ],
  };
}

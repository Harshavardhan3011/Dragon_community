import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dragon Up Gaming",
    short_name: "Dragon Up",
    description: "Dragon Up Free Fire & PC Gaming Community",
    start_url: "/",
    display: "standalone",
    background_color: "#030403",
    theme_color: "#00FF66",
    icons: [
      {
        src: "/logos/DragonProfile.jpg",
        sizes: "any",
        type: "image/jpeg",
      },
    ],
  };
}

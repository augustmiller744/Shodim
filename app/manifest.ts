import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "Сходим — афиша", short_name: "Сходим", lang: "ru",
    start_url: "/", scope: "/", display: "standalone",
    theme_color: "#fbfafa", background_color: "#fbfafa",
    icons: [192, 512].map(size => ({
      src: `/shodim/app-${size}.png`, sizes: `${size}x${size}`, type: "image/png", purpose: "any",
    })),
  };
}

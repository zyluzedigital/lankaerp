import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "LankaERP — Sri Lanka E-Commerce ERP & Profit Tracker",
    short_name: "LankaERP",
    description:
      "Track true LKR net profit, COD returns, ad spend, inventory, and export Sri Lankan courier bulk CSVs.",
    start_url: "/app",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#059669",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}

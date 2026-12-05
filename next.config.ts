import type { NextConfig } from "next";

// Export statique : l'application vit entièrement dans le navigateur.
const config: NextConfig = { output: "export", basePath: process.env.BASE_PATH ?? "", trailingSlash: true };
export default config;

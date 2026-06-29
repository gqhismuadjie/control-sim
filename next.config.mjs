/**
 * Next.js configuration tuned for a fully static export so the app can be
 * hosted on GitHub Pages (or any static file host).
 *
 * GitHub Pages project sites are served from `https://<user>.github.io/<repo>/`,
 * so we need a `basePath`/`assetPrefix` matching the repository name. This is
 * injected via the `NEXT_PUBLIC_BASE_PATH` env var by the deploy workflow and
 * defaults to "" for local development (`npm run dev`).
 */

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  basePath,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  images: {
    // next/image optimization requires a server; disable for static export.
    unoptimized: true,
  },
  // Emit `path/index.html` so deep links resolve without a server rewrite.
  trailingSlash: true,
  reactStrictMode: true,
};

export default nextConfig;

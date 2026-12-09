const apiInternalUrl = process.env.API_INTERNAL_URL ?? "http://127.0.0.1:4000";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  // The browser always talks to the Next.js origin; Next proxies /api to Express.
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${apiInternalUrl}/api/:path*`,
      },
    ];
  },
  // Allowed cross-origin dev host used by the Freebuff preview panel.
  allowedDevOrigins: [
    "p9wkmx73a8-3000.agent37.app",
    "localhost",
    "127.0.0.1",
  ],
};

export default nextConfig;

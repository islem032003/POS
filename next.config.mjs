/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverActions: true,
  },
  eslint: {
    ignoreDuringBuilds: true, // ⛔ Désactive ESLint au moment du build
  },
};

export default nextConfig;

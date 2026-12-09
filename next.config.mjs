/** @type {import('next').NextConfig} */
const nextConfig = {
  distDir: process.env.PORT === '4582' ? '.next-player' : '.next-host',
  experimental: {
    agentUpgrade: 'security',
  },
  reactStrictMode: true,
}

export default nextConfig

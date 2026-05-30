/** @type {import('next').NextConfig} */
const nextConfig = {
  // Standalone output is used for the Docker image (Linux). It is gated behind
  // an env flag because tracing symlinks require Developer Mode on Windows.
  output: process.env.NEXT_STANDALONE ? "standalone" : undefined,
  reactStrictMode: true,
  // Workspace packages ship TS source, so Next must transpile them.
  // Only @paypulse/api-client is used (types only) by the SSR statement.
  transpilePackages: ["@paypulse/api-client"],
};

export default nextConfig;

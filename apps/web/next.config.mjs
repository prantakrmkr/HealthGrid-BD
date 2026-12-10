/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    typedRoutes: true,
  },
  i18n: undefined, // we use app-router [locale] segment instead
  transpilePackages: ['@healthgrid/contracts', '@healthgrid/ui'],
};

export default nextConfig;

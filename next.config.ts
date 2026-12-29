// eslint-disable-next-line @typescript-eslint/no-require-imports -- next-pwa é CommonJS e o next.config roda em Node
const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,
  clientsClaim: true,
  disable: process.env.NODE_ENV === "development",
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  //força webpack e desativa turbopack
  turbopack: {},
};

module.exports = withPWA(nextConfig);
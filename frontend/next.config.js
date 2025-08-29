/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000',
  },
  experimental: {
    appDir: true,
    // Ensure server can import native deps without bundling issues
    serverComponentsExternalPackages: ['@grpc/grpc-js', '@hyperledger/fabric-gateway'],
  },
  webpack: (config, { isServer }) => {
    // Do not attempt to bundle optional HSM dependency; we don't use it
    config.resolve = config.resolve || {};
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      pkcs11js: false,
    };
    if (isServer) {
      config.externals = config.externals || [];
      config.externals.push('pkcs11js');
    }
    return config;
  },
};

module.exports = nextConfig;

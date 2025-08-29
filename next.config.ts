import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ["lh3.googleusercontent.com"],
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://cdn.web3auth.io https://*.web3auth.io https://js.web3auth.io",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: https: https://lh3.googleusercontent.com https://web3auth.io https://*.web3auth.io",
              "connect-src 'self' https://*.web3auth.io https://api.web3auth.io https://broadcast-server.web3auth.io wss://broadcast-server.web3auth.io https://ipapi.co https://ipinfo.io https://accounts.google.com https://appleid.apple.com",
              "frame-src 'self' https://*.web3auth.io https://auth.web3auth.io https://accounts.google.com https://appleid.apple.com",
              "object-src 'none'",
              "base-uri 'self'",
            ].join("; "),
          },
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
        ],
      },
    ];
  },
  serverExternalPackages: ['@web3auth/modal'],
};

export default nextConfig;

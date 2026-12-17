import type { NextConfig } from "next";

const backendUrl = process.env.BACKEND_URL;
if (!backendUrl) {
  throw new Error("BACKEND_URL 환경변수가 설정되지 않았습니다. (예: http://127.0.0.1:8080)");
}

const nextConfig: NextConfig = {
  async rewrites() {
    const personaUrl = process.env.PERSONA_API_URL ?? "http://127.0.0.1:8081";
    return [
      { source: "/api/persona/:path*", destination: `${personaUrl}/:path*` },
      { source: "/api/:path*", destination: `${backendUrl}/:path*` },
    ];
  },
};

export default nextConfig;

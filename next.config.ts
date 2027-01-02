import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/** Lessons load pictures and sound from storage and from links teachers paste, so those allow any https site. */
function contentSecurityPolicy() {
  const api = process.env.NEXT_PUBLIC_API_URL ? new URL(process.env.NEXT_PUBLIC_API_URL).origin : "";
  const google = "https://accounts.google.com/gsi/";
  return [
    "default-src 'self'",
    // Next.js puts inline scripts in every page; React needs eval in development only.
    `script-src 'self' 'unsafe-inline' ${google}client${isDev ? " 'unsafe-eval'" : ""}`,
    `style-src 'self' 'unsafe-inline' ${google}style`,
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob: https:",
    "font-src 'self' data:",
    // The storage hosts are for downloading class files.
    `connect-src 'self' ${api} ${google} https://*.r2.cloudflarestorage.com https://*.r2.dev${isDev ? " ws:" : ""}`,
    `frame-src ${google}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy() },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
  async redirects() {
    return [
      {
        source: "/schedule",
        destination: "/dashboard/student/schedule",
        permanent: true,
      },
      // Legacy teacher URLs → unified /dashboard/teacher/* structure
      {
        source: "/teacher/:path*",
        destination: "/dashboard/teacher/:path*",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

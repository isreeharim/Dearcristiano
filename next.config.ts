export default {
  poweredByHeader: false,
  outputFileTracingIncludes: {
    "/api": [
      "./node_modules/ffmpeg-static/ffmpeg",
      "./node_modules/ffmpeg-static/ffmpeg.LICENSE",
    ],
  },
  devIndicators: false,
  // Match the server adapter without sending database credentials to the browser.
  env: {
    NEXT_PUBLIC_DIRECT_AUTH: process.env.DATABASE_URL ? "1" : "0",
  },
  serverExternalPackages: ["postgres", "ffmpeg-static"],
  async headers() {
    const storage = process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).origin
      : "";
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "base-uri 'none'",
              "form-action 'self'",
              "object-src 'none'",
              "frame-ancestors 'none'",
              "script-src 'self' 'unsafe-inline'" +
                (process.env.NODE_ENV === "development"
                  ? " 'unsafe-eval'"
                  : ""),
              "style-src 'self' 'unsafe-inline'",
              "font-src 'self' data:",
              "worker-src 'self' blob:",
              "img-src 'self' data: blob: " + storage,
              "media-src 'self' blob: " + storage,
              "connect-src 'self' blob: " +
                storage +
                (process.env.NODE_ENV === "development" ? " ws: wss:" : ""),
            ].join("; "),
          },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "geolocation=(), microphone=(), camera=()",
          },
        ],
      },
    ];
  },
};

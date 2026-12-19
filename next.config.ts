import type { NextConfig } from "next";

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self'",
  "manifest-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
  "worker-src 'self'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: csp }] : []),
];

const STATIC_PAGES = [
  "/",
  "/bairros/:path*",
  "/vereadores/:path*",
  "/:page(como-funciona|correcoes|dados|lacunas|metodologia|offline|privacidade|sobre|termos)",
];

const config: NextConfig = {
  ...(process.env.STANDALONE_BUILD === "1" ? { output: "standalone" as const } : {}),
  poweredByHeader: false,
  agentRules: false,
  outputFileTracingIncludes: { "/**": ["./data/generated/**"] },
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      ...STATIC_PAGES.map((source) => ({
        source,
        headers: [{ key: "Cache-Control", value: "s-maxage=300, stale-while-revalidate=60" }],
      })),
      { source: "/api/:path*", headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
      { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache, max-age=0, must-revalidate" }] },
    ];
  },
};

export default config;

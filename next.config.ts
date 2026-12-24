import type { NextConfig } from "next";

/** Sent with every page. Google sign-in opens a popup, so the opener policy allows popups. */
const securityHeaders = [
  {
    // Photos load only from where ours are kept, so nobody can slip in one that reports who saw it.
    key: "Content-Security-Policy",
    value: [
      "img-src 'self' data: blob: https://res.cloudinary.com https://images.unsplash.com https://*.googleusercontent.com https://*.razorpay.com",
      "object-src 'none'",
      "base-uri 'self'",
      "frame-ancestors 'none'",
    ].join("; "),
  },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self \"https://api.razorpay.com\" \"https://checkout.razorpay.com\")" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

/**
 * Firebase's sign-in helper pages, served from this site so the Google popup
 * names zwyp.in instead of the project's firebaseapp.com address.
 */
const FIREBASE_PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

/**
 * Headers for Firebase's sign-in helper pages. The helper runs in a hidden
 * frame on our own pages, so it may be framed by this site only. It also opens
 * the Google popup and then hands it to Google; an opener policy here would
 * cut the popup off from the page that opened it, and Firebase would report
 * the popup as closed while the person is still choosing an account.
 */
const authHelperHeaders = securityHeaders
  .filter((header) => !["Cross-Origin-Opener-Policy", "Content-Security-Policy"].includes(header.key))
  .map((header) => (header.key === "X-Frame-Options" ? { ...header, value: "SAMEORIGIN" } : header));

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    if (!FIREBASE_PROJECT_ID) return [];
    return [{ source: "/__/:path*", destination: `https://${FIREBASE_PROJECT_ID}.firebaseapp.com/__/:path*` }];
  },
  async redirects() {
    // Offers and buy requests had their own pages; responding now happens on the item's page.
    return [{ source: "/listings/:id/:old(swap|buy)", destination: "/listings/:id", permanent: false }];
  },
  async headers() {
    return [
      { source: "/((?!__/).*)", headers: securityHeaders },
      { source: "/__/:path*", headers: authHelperHeaders },
      {
        // The browser must always fetch the latest service worker.
        source: "/sw.js",
        headers: [
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
        ],
      },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

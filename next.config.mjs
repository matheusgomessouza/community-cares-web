import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          // The sign-in page carries the GitHub OAuth code in its URL. An
          // older browser default sends the full URL to other sites. The
          // origin must stay: an API key with an HTTP referrer restriction,
          // as Google Maps uses, needs it, so "no-referrer" is not an option.
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  experimental: {
    // The legal pages read their text with fs. The include keeps the files
    // in the server bundle if a page ever renders at request time.
    outputFileTracingIncludes: {
      "/[locale]/privacy": ["./content/legal/**/*.md"],
      "/[locale]/terms": ["./content/legal/**/*.md"],
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'avatars.githubusercontent.com',
        port: '',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        port: '',
      },
    ],
  },
};

export default withNextIntl(nextConfig);

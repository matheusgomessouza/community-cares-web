import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

/** @type {import('next').NextConfig} */
const nextConfig = {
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

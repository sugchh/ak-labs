import { withPayload } from "@payloadcms/next/withPayload"
import type { NextConfig } from "next"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

const NEXT_PUBLIC_SERVER_URL = process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:3000"

const nextConfig: NextConfig = {
  // Dependabot proposes the updates (DEV-6 and DEV-17), so Next.js writes no reminders of them into AGENTS.md.
  experimental: { agentUpgrade: false },
  images: {
    localPatterns: [
      {
        pathname: "/api/media/file/**",
      },
    ],
    // The store's own photographs take Next.js's usual 75, which a phone gets in time for its first
    // paint. The template's ask for 90.
    qualities: [75, 90, 100],
    remotePatterns: [
      ...[NEXT_PUBLIC_SERVER_URL /* 'https://example.com' */].map((item) => {
        const url = new URL(item)

        return {
          hostname: url.hostname,
          protocol: url.protocol === "https:" ? ("https" as const) : ("http" as const),
        }
      }),
    ],
  },
  reactStrictMode: true,
  webpack: (webpackConfig: { resolve: { extensionAlias?: Record<string, string[]> } }) => {
    webpackConfig.resolve.extensionAlias = {
      ".cjs": [".cts", ".cjs"],
      ".js": [".ts", ".tsx", ".js", ".jsx"],
      ".mjs": [".mts", ".mjs"],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

const { headers: headersOfPanel, ...withPanel } = withPayload(nextConfig)
if (!headersOfPanel) throw new Error("Payload gives its panel no headers any more")

export default {
  ...withPanel,
  // Payload asks each page's browser for its colour scheme, with a header that makes a new browser ask
  // for its first page again. The admin panel alone draws itself by it.
  headers: async () => [
    ...(await headersOfPanel()).map((rule) =>
      rule.headers.some(({ key }) => key === "Critical-CH")
        ? { ...rule, source: "/admin/:path*" }
        : rule
    ),
    // Who is signed in. At Back a browser takes what it kept, and would name a shopper who has signed out since.
    { source: "/api/users/me", headers: [{ key: "Cache-Control", value: "no-store" }] },
  ],
} satisfies NextConfig

import type { ReactNode } from "react"

import { AdminBar } from "@/components/AdminBar"
import { Footer } from "@/components/Footer"
import { Header } from "@/components/Header"
import { PageChange } from "@/components/layout/page-change"
import { LivePreviewListener } from "@/components/LivePreviewListener"
import { Providers } from "@/providers"
import { InitTheme } from "@/providers/Theme/InitTheme"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { draftMode } from "next/headers"
import React from "react"
import "./globals.css"

export default async function RootLayout({ children }: { children: ReactNode }) {
  const { isEnabled: isDraft } = await draftMode()

  return (
    <html
      className={[GeistSans.variable, GeistMono.variable].filter(Boolean).join(" ")}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <InitTheme />
        <link href="/favicon.ico" rel="icon" sizes="32x32" />
        <link href="/favicon.svg" rel="icon" type="image/svg+xml" />
      </head>
      <body>
        <Providers>
          <AdminBar />
          {/* It reads the page again as it starts. On a page not found that loaded the page again, and so
              on for ever, so it stands on a draft alone, which only the admin panel opens. */}
          {isDraft && <LivePreviewListener />}

          <Header />
          {/* It takes the focus after a page change, and draws no ring, since it is no control. */}
          <main tabIndex={-1} className="outline-none">
            {children}
          </main>
          <Footer />
          <PageChange />
        </Providers>
      </body>
    </html>
  )
}

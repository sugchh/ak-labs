import type { ReactNode } from "react"

import { AdminBar } from "@/components/AdminBar"
import { Footer } from "@/components/Footer"
import { Header } from "@/components/Header"
import { NeedsScript, NoScript } from "@/components/layout/no-script"
import { PageChange } from "@/components/layout/page-change"
import { LivePreviewListener } from "@/components/LivePreviewListener"
import { Providers } from "@/providers"
import { InitTheme } from "@/providers/Theme/InitTheme"
import { getCachedGlobal } from "@/utilities/getGlobals"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import type { Metadata } from "next"
import { draftMode } from "next/headers"
import React from "react"
import "./globals.css"

/** An iPhone makes a phone link of any number that looks like one, an order's too (FRM-23). */
export const metadata: Metadata = { formatDetection: { telephone: false } }

export default async function RootLayout({ children }: { children: ReactNode }) {
  const [{ isEnabled: isDraft }, { whatsApp }] = await Promise.all([
    draftMode(),
    getCachedGlobal("business")(),
  ])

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
            <NoScript>
              <div className="container my-8">
                <NeedsScript whatsApp={whatsApp} link="font-bold underline" />
              </div>
            </NoScript>
            {children}
          </main>
          <Footer />
          <PageChange />
        </Providers>
      </body>
    </html>
  )
}

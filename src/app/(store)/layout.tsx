import type { Metadata, Viewport } from "next"
import { draftMode } from "next/headers"
import type { ReactNode } from "react"

import { chalk, ui } from "./fonts"
import "./theme.css"

import { ErrorSheet } from "@/components/feedback/error-sheet"
import { ErrorPlace } from "@/components/feedback/error-state"
import { AnnouncementBar } from "@/components/layout/announcement-bar"
import { NoScript, NoScriptSheet } from "@/components/layout/no-script"
import { OfflineMessage } from "@/components/layout/offline-message"
import { PageChange } from "@/components/layout/page-change"
import { SiteFooter } from "@/components/layout/site-footer"
import { SiteHeader } from "@/components/layout/site-header"
import { SkipLink } from "@/components/layout/skip-link"
import { LivePreviewListener } from "@/components/LivePreviewListener"
import { readFrame } from "@/lib/data/frame"
import { ERROR_PAGE, MAIN_OF_ERROR_PAGE, mainRoom } from "@/lib/layout"
import { WHO_IS_SIGNED_IN } from "@/lib/who-is-signed-in"
import { getServerSideURL } from "@/utilities/getURL"

// The footer names the year, so each page is drawn again after a day at the latest. A change in the admin
// panel draws it sooner (hooks/redrawFrame.ts).
export const revalidate = 86400

export const metadata: Metadata = {
  // A page names its canonical as a path, and Next.js writes it on the site's own origin.
  metadataBase: new URL(getServerSideURL()),
  title: { default: "ArtisanKatha", template: "%s | ArtisanKatha" },
  description:
    "Indian craft pieces, each listed with its craft, its place and what you’ll receive.",
  // An iPhone makes a phone link of any number that looks like one, an order's too.
  formatDetection: { telephone: false },
}

// The page reaches the screen's edges, so an iPhone tells it how much room its home indicator takes.
export const viewport: Viewport = { viewportFit: "cover" }

export default async function StoreLayout({ children }: { children: ReactNode }) {
  const [frame, { isEnabled: isDraft }] = await Promise.all([readFrame(), draftMode()])
  const { whatsApp, supportHours: hours } = frame.business
  return (
    <html lang="en-IN" className={`${ui.variable} ${chalk.variable}`}>
      {/* The bar, the header and the footer read from here which page is shown: the checkout, an
          error page, or one that covers a phone's screen (lib/layout.ts). */}
      <body className={`group/page ${ERROR_PAGE}`}>
        {/* The header's account waits for this answer, and for the scripts that draw it. Asked for now, the
            answer is there when they run, so it costs no round trip of its own (lib/header-account.ts). */}
        <link rel="preload" as="fetch" href={WHO_IS_SIGNED_IN} crossOrigin="anonymous" />
        <SkipLink />
        {/* It reads the page again as a draft saves itself, and only the admin panel opens a draft. */}
        {isDraft && <LivePreviewListener />}
        <AnnouncementBar sentences={frame.announcement} />
        <SiteHeader frame={frame} />
        {/* It takes the focus from the skip link, and after a page change. A screen magnifier follows. */}
        <main id="content" tabIndex={-1} className={`${mainRoom} ${MAIN_OF_ERROR_PAGE}`}>
          <NoScript>
            <NoScriptSheet whatsApp={whatsApp} hours={hours} />
          </NoScript>
          <ErrorPlace sheet={<ErrorSheet hours={hours} ownLinks={frame.ownLinks} />}>
            {children}
          </ErrorPlace>
        </main>
        <SiteFooter frame={frame} />
        <PageChange />
        <OfflineMessage />
      </body>
    </html>
  )
}

import type { ReactNode } from "react"

import { phoneText, whatsAppHref } from "@/lib/phone"

// A loader waits for a script to bring the page, and the template hides its pages until one has run, so
// with neither both would wait for ever.
const STYLE = "html { opacity: 1 !important } [data-loader] { display: none !important }"

/** What a page shows to a browser that runs no JavaScript, and to no other. Each frame places it. */
export function NoScript({ children }: { children: ReactNode }) {
  return (
    <noscript>
      <style>{STYLE}</style>
      {children}
    </noscript>
  )
}

/** Its words: that the store needs JavaScript, and the number to write to, unless it is taken out. */
export function NeedsScript({ whatsApp, link }: { whatsApp?: string | null; link: string }) {
  return (
    <p>
      This store needs JavaScript. Turn it on
      {whatsApp && (
        <>
          {", or "}
          <a href={whatsAppHref(whatsApp)} className={link}>
            WhatsApp us on {phoneText(whatsApp)}
          </a>
        </>
      )}
      .
    </p>
  )
}

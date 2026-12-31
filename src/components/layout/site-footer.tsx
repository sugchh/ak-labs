import { StoreLink as Link } from "@/components/layout/store-link"

import { ChalkAside } from "@/components/editorial/chalk-aside"
import { WrittenWords } from "@/components/editorial/written-words"
import { Lockup } from "@/components/layout/lockup"
import { linkOf } from "@/components/layout/navigation"
import type { Frame } from "@/lib/data/frame"
import {
  OFF_CHECKOUT,
  UNDER_SEARCH_LOADER,
  UNDER_SEARCH_START,
  groupLabel,
  pageContainer,
} from "@/lib/layout"

// The footer (DESIGN.md, Footer): the brand column with the lockup, what the stall is and the chalk
// sign-off, beside the columns of links from 1,024 px and over them below it. With the text
// enlarged the link columns go under the brand column once they can't have 420 px beside it. Then
// the legal line under a jute rule, with the links India's E-Commerce Rules and Razorpay ask for.
// The checkout shows no footer.
//
// A link of two lines, as with the text enlarged, keeps clear of the next one by its padding.
const LINK =
  "inline-flex min-h-11 min-w-11 items-center py-2 text-body text-kajal no-underline answer:underline pressed:decoration-2"
const LEGAL_LINK =
  "inline-flex min-h-11 min-w-11 items-center py-2 text-small text-dust no-underline answer:underline pressed:decoration-2"

/** The footer of every page. */
export function SiteFooter({ frame }: { frame: Frame }) {
  const { footer, legal, business } = frame
  return (
    <footer
      className={`bg-khadi pt-10 pb-9 md:pt-16 md:pb-10 ${OFF_CHECKOUT} ${UNDER_SEARCH_START} ${UNDER_SEARCH_LOADER}`}
    >
      <div className={pageContainer}>
        <div className="flex flex-col gap-8 lg:flex-row lg:flex-wrap lg:gap-x-16">
          <div className="flex max-w-105 flex-col items-start gap-5 lg:basis-105">
            <Lockup place="footer" />
            {business.blurb && (
              <p>
                <WrittenWords text={business.blurb} />
              </p>
            )}
            <ChalkAside state="footer" />
          </div>
          {footer.length > 0 && (
            <div className="grid grow grid-cols-2 gap-x-4 gap-y-6 lg:basis-105 lg:gap-x-10">
              {footer.map(({ heading, links }, at) => {
                const id = `footer-${at + 1}`
                return (
                  <nav key={id} aria-labelledby={id}>
                    <h2 id={id} className={groupLabel}>
                      {heading}
                    </h2>
                    <ul className="mt-2">
                      {links.map((link, place) => (
                        <li key={place}>
                          <Link {...linkOf(link)} className={LINK}>
                            {link.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </nav>
                )
              })}
            </div>
          )}
        </div>
        <div className="mt-10 flex flex-col gap-x-6 gap-y-1 border-t-1 border-jute pt-6 text-small text-dust lg:mt-12 lg:flex-row lg:flex-wrap lg:items-center">
          <LegalLine {...business} />
          {legal.length > 0 && (
            <nav aria-label="Legal" className="lg:ml-auto">
              <ul className="flex flex-wrap gap-x-4">
                {legal.map((link, place) => (
                  <li key={place}>
                    <Link {...linkOf(link)} className={LEGAL_LINK}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>
      </div>
    </footer>
  )
}

/**
 * The legal line. A page is drawn ahead of its visits, so the year is the one it was drawn in: the frame
 * asks for each page to be drawn again once a day (app/(store)/layout.tsx).
 */
function LegalLine({ projectOf, gstin, legalName }: Frame["business"]) {
  const seller = legalName && ` (${legalName})`
  return (
    <p>
      {[
        projectOf && `© ${new Date().getFullYear()} ${projectOf}.`,
        gstin && `GSTIN ${gstin}${seller ?? ""}.`,
        "Prices in rupees.",
      ]
        .filter(Boolean)
        .join(" ")}
    </p>
  )
}

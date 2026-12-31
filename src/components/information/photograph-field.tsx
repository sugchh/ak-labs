import type { CSSProperties } from "react"

import {
  isPhotograph,
  PagePhotograph,
  type PhotographFetch,
} from "@/components/information/page-photograph"
import type { Page } from "@/payload-types"

// The photographs of a page's opening, each a print cropped to 4 by 5, in columns that don't line up
// (AboutLaptop and AboutPhone). Six fill the field as it is drawn. Fewer close up: a print keeps its size,
// and no column and no row is empty.

/** The field in the drawing's own px: how wide a print is, how far apart, and how much lower the second column. */
type Drawing = Readonly<{ print: number; gap: number; drop: number; width: number }>
const PHONE: Drawing = { print: 135, gap: 16, drop: 36, width: 286 }
const LAPTOP: Drawing = { print: 180, gap: 24, drop: 54, width: 588 }

const share = (part: number, whole: number) => `${(part / whole) * 100}%`

/** Where so many prints stand in so many columns, filled one after the other. */
function arrange(count: number, columns: number, { print, gap, drop, width }: Drawing) {
  const height = print * (5 / 4)
  const rows = Math.ceil(count / columns)
  const places = Array.from({ length: count }, (_, at) => {
    const column = Math.floor(at / rows)
    const row = at % rows
    return {
      row,
      left: column * (print + gap),
      top: row * (height + gap) + (column === 1 ? drop : 0),
    }
  })
  const field = {
    width: columns * print + (columns - 1) * gap,
    height: Math.max(...places.map(({ top }) => top + height)),
  }
  return {
    shape: `${field.width} / ${field.height}`,
    share: share(field.width, width),
    print: share(print, field.width),
    places: places.map(({ row, left, top }) => ({
      row,
      left: share(left, field.width),
      top: share(top, field.height),
    })),
  }
}

/** Two rows at most, in as many columns as they take. */
const columnsOnLaptop = (count: number) => Math.ceil(count / Math.ceil(count / 3))

const FIELD =
  "relative aspect-(--phone-shape) w-(--phone-share) sm:aspect-(--shape) sm:w-(--share) lg:ml-auto"
const PRINT =
  "absolute top-(--phone-top) left-(--phone-left) aspect-piece w-(--phone-print) rounded-thumb bg-khadi shadow-print-small sm:top-(--top) sm:left-(--left) sm:w-(--print) md:shadow-print"

/** The photographs beside a page's first words, in the order of the admin panel, or nothing without one. */
export function PhotographField({ photographs }: Readonly<Pick<Page["hero"], "photographs">>) {
  const shown = (photographs ?? []).filter(isPhotograph)
  if (shown.length === 0) return null
  const phone = arrange(shown.length, Math.min(shown.length, 2), PHONE)
  const laptop = arrange(shown.length, columnsOnLaptop(shown.length), LAPTOP)
  const field = {
    "--phone-shape": phone.shape,
    "--phone-share": phone.share,
    "--phone-print": phone.print,
    "--shape": laptop.shape,
    "--share": laptop.share,
    "--print": laptop.print,
  } as CSSProperties
  return (
    <div style={field} className={FIELD}>
      {shown.map((photograph, at) => {
        const [small, large] = [phone.places[at]!, laptop.places[at]!]
        const place = {
          "--phone-left": small.left,
          "--phone-top": small.top,
          "--left": large.left,
          "--top": large.top,
        } as CSSProperties
        // A phone's first screen shows no more than the two highest of each column.
        const later: PhotographFetch = small.row > 1 ? "lazy" : "eager"
        // A photograph wider than 4 by 5 is cropped at its sides, so the browser needs it that much wider.
        const wider = Math.max(1, photograph.width / photograph.height / (4 / 5))
        const [px, tablet, screen] = [206, 29, 44].map((width) => Math.ceil(width * wider))
        return (
          // One photograph can stand in two places, so its place is its key.
          <div key={at} style={place} className={PRINT}>
            <PagePhotograph
              media={photograph}
              sizes={`(min-width: 64rem) ${px}px, (min-width: 40rem) ${tablet}vw, ${screen}vw`}
              fetch={at === 0 ? "first" : later}
              className="size-full rounded-thumb object-cover hairline"
            />
          </div>
        )
      })}
    </div>
  )
}

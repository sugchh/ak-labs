import {
  CameraIcon,
  HandIcon,
  HeartIcon,
  type DrawnIcon,
  MapPinIcon,
  PackageIcon,
  TruckIcon,
} from "@/components/icons/drawn"

import { WrittenHeading, WrittenWords } from "@/components/editorial/written-words"
import { pageContainer, phoneInset8 } from "@/lib/layout"
import type { StatementsBlock } from "@/payload-types"

type Statement = NonNullable<StatementsBlock["statements"]>[number]

/** The icons that the admin panel offers, by their names there. */
const ICONS: Record<Statement["icon"], DrawnIcon> = {
  hand: HandIcon,
  camera: CameraIcon,
  box: PackageIcon,
  truck: TruckIcon,
  heart: HeartIcon,
  place: MapPinIcon,
}

// Three across, 40 px apart, of any number. One that can't have 10rem beside another, as with the text
// enlarged, goes under it. The pixel is for the browser's rounding of a third.
const COLUMNS =
  "md:grid-cols-[repeat(auto-fit,minmax(min(100%,max(10rem,(100%-5rem)/3-1px)),1fr))] md:gap-x-10"

/**
 * A neem band with a heading and short statements, each a haldi disc with its icon over a name and a
 * sentence or two (DESIGN.md, "How the stall works"). The heading stands at the left from 1,024 px, and
 * over them below it. `className` is its space from what comes before. Without a statement there is no band.
 */
export function Statements({
  heading,
  statements,
  className,
}: Readonly<Pick<StatementsBlock, "heading" | "statements"> & { className: string }>) {
  const shown = (statements ?? []).filter(({ title }) => title?.trim())
  if (shown.length === 0) return null
  return (
    <section className={`${pageContainer} ${className}`}>
      <div
        className={`rounded-lg border border-transparent bg-neem p-8 text-cotton shadow-panel lg:grid lg:grid-cols-12 lg:gap-x-6 lg:p-12 ${phoneInset8}`}
      >
        {heading?.trim() && (
          <div className="@container lg:col-span-3">
            <h2 className="text-h2">
              <WrittenHeading text={heading} />
            </h2>
          </div>
        )}
        {/* Safari reads a list without marks as one only when it is told so. */}
        <ul
          role="list"
          className={`mt-8 grid gap-8 first:mt-0 lg:col-span-9 lg:col-start-4 lg:mt-0 ${COLUMNS}`}
        >
          {shown.map(({ id, icon, title, text }) => {
            // The live preview draws a statement whose icon was just cleared.
            const Icon = ICONS[icon] ?? HandIcon
            return (
              <li key={id} className="@container">
                <span className="flex size-11 items-center justify-center rounded-pill bg-haldi text-kajal">
                  <Icon size={24} className="size-6" aria-hidden="true" focusable="false" />
                </span>
                <h3 className="mt-3 text-lead font-bold">
                  <WrittenHeading text={title} />
                </h3>
                {text?.trim() && (
                  <p className="mt-2 text-body">
                    <WrittenWords text={text} />
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}

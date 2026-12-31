import { Prose, textOf } from "@/components/editorial/prose"
import { WholeWords } from "@/components/ui/whole-words"
import { pageContainer } from "@/lib/layout"
import type { BandBlock } from "@/payload-types"

/**
 * A band of cloth across the screen between two quiet rules, with a heading and a few paragraphs: beside
 * each other from 1,024 px, and one under the other below it. `className` is its space from what comes
 * before. With nothing to say there is no band.
 */
export function Band({
  heading,
  richText,
  className,
}: Readonly<Pick<BandBlock, "heading" | "richText"> & { className: string }>) {
  const hasWords = Boolean(textOf(richText?.root).trim())
  if (!heading?.trim() && !hasWords) return null
  return (
    <section
      className={`border-y-1 border-rule bg-cloth pt-10 pb-11 lg:pt-18 lg:pb-19 ${className}`}
    >
      <div className={`${pageContainer} lg:grid lg:grid-cols-12 lg:gap-x-6`}>
        {heading?.trim() && (
          <div className="@container lg:col-span-4">
            <h2 className="text-h2">
              <WholeWords>{heading}</WholeWords>
            </h2>
          </div>
        )}
        {hasWords && (
          <div className="mt-4 first:mt-0 lg:col-span-8 lg:col-start-5 lg:mt-1.75">
            <Prose words={richText} as="band" />
          </div>
        )}
      </div>
    </section>
  )
}

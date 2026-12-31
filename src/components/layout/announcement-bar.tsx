import { WrittenWords } from "@/components/editorial/written-words"
import { OFF_CHECKOUT, OFF_ERROR_PAGE, UNDER_SEARCH_START, pageContainer } from "@/lib/layout"

/**
 * The bar over the header (DESIGN.md, Announcement bar): the Header setting's sentences on neem, and no
 * bar without one. A region with a name, so a screen reader can pass over it, and never a live region:
 * what it says is in the page as it arrives. The padding sits on the section, so the bar is 40 px tall on
 * a line, and a sentence that wraps keeps clear of the edges. A screen less than 400 px tall, the
 * checkout and an error page show none.
 */
export function AnnouncementBar({ sentences }: { sentences: readonly string[] }) {
  if (sentences.length === 0) return null
  return (
    <section
      aria-label="Announcements"
      className={`bg-neem py-2 short:hidden ${OFF_CHECKOUT} ${OFF_ERROR_PAGE} ${UNDER_SEARCH_START}`}
    >
      <div
        className={`${pageContainer} flex min-h-6 flex-col items-center justify-center md:flex-row md:flex-wrap md:gap-x-8 lg:gap-x-12`}
      >
        {sentences.map((sentence, at) => (
          <p key={at} className="text-center text-small font-medium text-cotton">
            <WrittenWords text={sentence} />
          </p>
        ))}
      </div>
    </section>
  )
}

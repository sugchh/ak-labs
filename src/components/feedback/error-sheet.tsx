import { WrittenWords } from "@/components/editorial/written-words"
import { ErrorTries } from "@/components/feedback/error-state"
import { HELP } from "@/components/layout/navigation"
import { StoreLink as Link } from "@/components/layout/store-link"
import { buttonVariants } from "@/components/ui/button-variants"
import { WholeWords } from "@/components/ui/whole-words"
import { answerHours } from "@/lib/copy"
import { ERROR_WORDS } from "@/lib/error-words"
import { centredSheet, pageContainer, phoneInset8 } from "@/lib/layout"
import type { OwnLink } from "@/lib/own-pages"

// The page's one haldi button, and the outline one beside it: large, across a phone's column, whose words keep
// their room when the text is enlarged.
const WIDE = `w-full md:w-auto ${phoneInset8}`

/**
 * The sheet of an error page: a thread that has parted, what happened in plain words, that it was nothing the
 * shopper did, "Try again" and the way home, then when someone answers, with Help once its page exists. The
 * server draws it for every page, since it alone knows the words, and a page that fails shows it.
 */
export function ErrorSheet({
  hours,
  ownLinks,
}: {
  hours: string | null
  ownLinks: readonly OwnLink[]
}) {
  const hasHelp = ownLinks.includes(HELP.href)
  return (
    <div className={`${pageContainer} pt-[20px] pb-10 lg:pt-18 lg:pb-24`}>
      <div className={`${centredSheet} pt-8 pb-3 md:pt-12 md:pb-4`}>
        <PartedThread />
        <h1 tabIndex={-1} className="w-full @container text-h1">
          <WholeWords>{ERROR_WORDS.title}</WholeWords>
        </h1>
        <ErrorTries
          line="mt-4 text-lead text-balance"
          buttons="mt-8 flex w-full flex-col gap-3 md:w-auto md:flex-row"
          button={`${buttonVariants({ size: "lg" })} ${WIDE}`}
        >
          <Link
            href="/"
            className={`${buttonVariants({ variant: "outline", size: "lg" })} ${WIDE}`}
          >
            {ERROR_WORDS.home}
          </Link>
        </ErrorTries>
        {(hours || hasHelp) && (
          <div className="mt-6 flex w-full flex-col flex-wrap items-center justify-between border-t-1 border-rule pt-4 md:mt-8 md:min-h-14 md:flex-row md:pt-3">
            {hours && (
              <p className="text-dust max-md:last:pb-3">
                <WrittenWords text={answerHours(hours)} />
              </p>
            )}
            {hasHelp && (
              <Link
                href={HELP.href}
                className={`${buttonVariants({ variant: "link" })} md:-mr-2 md:ml-auto`}
              >
                Help and contact
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

/** A running stitch that broke, and the needle that takes it up again. A drawing alone, so it has no words. */
function PartedThread() {
  return (
    <svg
      viewBox="0 24 280 48"
      fill="none"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className="mb-6 w-[245px] max-w-full shrink-0 overflow-visible stroke-neem md:mb-8 md:w-[280px]"
    >
      <path d="M8 52C36 30 62 34 84 50S112 66 126 44" strokeDasharray="12 8" />
      <circle cx="8" cy="52" r="6" className="fill-neem stroke-none" />
      <path d="M148 62C156 38 170 34 186 44" strokeDasharray="12 8" />
      <g
        transform="translate(186 44)rotate(-166)scale(0.7)translate(-117 0)"
        className="stroke-none"
      >
        <path
          d="M0 0C45-2.6 90-3.6 118-4.2Q128-4 128 0 128 4 118 4.2C90 3.6 45 2.6 0 0Z"
          className="fill-kajal"
        />
        <ellipse cx="116" rx="6.5" ry="1.7" className="fill-cotton" />
      </g>
    </svg>
  )
}

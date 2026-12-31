import { WrittenWords } from "@/components/editorial/written-words"
import { HELP } from "@/components/layout/navigation"
import { StoreLink as Link } from "@/components/layout/store-link"
import { buttonVariants } from "@/components/ui/button-variants"
import { answerHours } from "@/lib/copy"
import { ON_ERROR_PAGE, pageContainer } from "@/lib/layout"
import type { OwnLink } from "@/lib/own-pages"

/**
 * When someone answers, with Help once its page exists, under an error page. The layout draws it after every
 * page, since the server alone knows the words, and it shows on an error page.
 */
export function ErrorHelp({
  hours,
  ownLinks,
}: {
  hours: string | null
  ownLinks: readonly OwnLink[]
}) {
  return (
    <div className={`${ON_ERROR_PAGE} ${pageContainer} pt-8 pb-12 text-center`}>
      {hours && (
        <p>
          <WrittenWords text={answerHours(hours)} />
        </p>
      )}
      {ownLinks.includes(HELP.href) && (
        <Link href={HELP.href} className={buttonVariants({ variant: "link" })}>
          Help and contact
        </Link>
      )}
    </div>
  )
}

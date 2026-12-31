import { HELP } from "@/components/layout/navigation"
import { StoreLink as Link } from "@/components/layout/store-link"
import { buttonVariants } from "@/components/ui/button-variants"
import { ON_ERROR_PAGE, pageContainer } from "@/lib/layout"

/**
 * When someone answers, with Help once its page exists, under an error page. The layout draws it after every
 * page, since the server alone knows the words, and it shows on an error page.
 */
export function ErrorHelp({ hours, pages }: { hours: string | null; pages: readonly string[] }) {
  return (
    <div className={`${ON_ERROR_PAGE} ${pageContainer} pt-8 pb-12 text-center`}>
      {hours && <p>We answer from {hours}.</p>}
      {pages.includes(HELP.href) && (
        <Link href={HELP.href} className={buttonVariants({ variant: "link" })}>
          Help and contact
        </Link>
      )}
    </div>
  )
}

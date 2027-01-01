import { Loader } from "@/components/feedback/loader"
import { StartAtTop } from "@/components/layout/shell-islands"

/**
 * What every page shows until all of it is ready, drawn by a loading.tsx beside the pages. The store's frame
 * has one page so far, and nothing leads from one page of it to another, so no such file is there yet: it
 * would stand in the place of About's words for a browser with no script.
 */
export function PageLoader({ checkout = false }: { checkout?: boolean }) {
  return (
    <Loader checkout={checkout}>
      <StartAtTop />
    </Loader>
  )
}

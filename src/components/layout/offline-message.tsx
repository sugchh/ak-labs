import { WifiOffIcon, XIcon } from "lucide-react"

import { OfflineLine } from "@/components/layout/shell-islands"
import { buttonVariants, onKajalLink } from "@/components/ui/button-variants"

// The toast's kajal slip (DESIGN.md, Toast). On a phone it crosses the column, 20 px from the screen's sides
// and its foot. From 768 px it stands in the middle, 24 px from the foot and as wide as its words. A phone's
// slip keeps its narrow insides whatever the size of the text, and with the text enlarged its two buttons go
// under the words.
const SLIP =
  "fixed inset-x-[20px] bottom-[calc(var(--buy-bar-height)+max(20px,env(safe-area-inset-bottom)))] z-60 flex min-h-14 animate-toast-in flex-wrap items-center gap-x-3 rounded-thumb border-transparent bg-kajal py-1.5 pr-[6px] pl-[16px] font-medium text-cotton shadow-float data-leaving:animate-toast-out md:bottom-6 md:mx-auto md:w-fit forced-colors:border"

/**
 * The message that a press came to nothing, over whatever is open: "You’re offline.", or what didn't come,
 * with "Try again" and Close. Each page has it from the start, since nothing can be fetched when it is needed.
 * So the server draws it, and only what it does and its words are a script (shell-islands.tsx).
 */
export function OfflineMessage() {
  return (
    <OfflineLine
      className={SLIP}
      icon={<WifiOffIcon size={20} className="size-5 shrink-0" focusable="false" />}
    >
      <span className="ml-auto flex items-center gap-x-3">
        <button type="button" data-again className={onKajalLink}>
          Try again
        </button>
        <button
          type="button"
          aria-label="Close"
          className={buttonVariants({ variant: "onKajal", size: "icon" })}
        >
          <XIcon size={20} focusable="false" />
        </button>
      </span>
    </OfflineLine>
  )
}

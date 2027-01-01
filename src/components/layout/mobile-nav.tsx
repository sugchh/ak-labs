"use client"
// The menu's button opens the drawer and takes the focus back when it closes, in the browser.

import { useRef, useState, type ReactNode } from "react"

import type { NavItem } from "@/components/layout/navigation"
import { menuButton } from "@/lib/layout"
import { useOnDemand } from "@/lib/on-demand"
import type { OwnLink } from "@/lib/own-pages"

// The phone menu's button, below 1,024 px. Every page carries the header, so the button is all that
// the first load holds: the drawer, with Base UI's Dialog under it, is a module of its own, fetched
// when a shopper first reaches for the button by pointer or by focus. The rows, the help links, the
// lockup and the icon come from the server as props, so this island imports no icon and no mark.
const loadDrawer = () => import("@/components/layout/menu-drawer")

/** The header's menu button below 1,024 px, which fetches and opens the phone menu. */
export function MobileNav({
  items,
  ownLinks,
  help,
  lockup,
  children,
}: {
  /** The menu's rows. */
  items: readonly NavItem[]
  /** Which of the frame's own links have a page. */
  ownLinks: readonly OwnLink[]
  /** The help links at the drawer's foot, drawn by the server. */
  help: ReactNode
  /** The lockup at the start of the drawer's top row, drawn by the server. */
  lockup: ReactNode
  /** The button's icon, drawn by the server. */
  children: ReactNode
}) {
  const button = useRef<HTMLButtonElement>(null)
  const [open, setOpen] = useState(false)
  const [isByKey, setIsByKey] = useState(false)
  const drawer = useOnDemand(loadDrawer, {
    open: (isKey) => {
      setIsByKey(isKey)
      setOpen(true)
    },
    lost: "The menu didn’t open.",
  })
  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-busy={drawer.isWaiting || undefined}
        onPointerEnter={drawer.warm}
        onFocus={drawer.warm}
        onClick={(click) => void drawer.press(click)}
        className={menuButton}
      >
        {children}
      </button>
      {drawer.module ? (
        <drawer.module.MenuDrawer
          items={items}
          ownLinks={ownLinks}
          help={help}
          lockup={lockup}
          open={open}
          isByKey={isByKey}
          onOpenChange={setOpen}
          opener={button}
        />
      ) : null}
    </>
  )
}

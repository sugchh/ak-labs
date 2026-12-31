"use client"
// A drawer that opens over the page, keeps the focus inside it, closes on Escape and follows a finger:
// Base UI's Drawer does all four, so this module runs in the browser.

import { Drawer as SheetPrimitive } from "@base-ui/react/drawer"
import { createContext, use, useRef, type RefObject } from "react"

import { useCloseOnBack } from "@/lib/close-on-back"
import { isFocusOnPage } from "@/lib/page-focus"
import { useIgnoreSecondPress } from "@/lib/second-press"
import { cn } from "@/lib/utils"

// shadcn's Sheet as `npx shadcn add sheet` writes it, rewired by DESIGN.md's "Sheets and drawers":
// - Cotton over a kajal scrim at 42 percent, with no shadow and no blur. The scrim does the lifting.
// - Three sides, each rounding only its open side. The right, for the bag drawer from 768 px: the
//   screen's height and at most 27.5rem wide, its open corners at 16 px. The left, for the menu:
//   five sixths of a phone's screen with its open corners at 24 px, then at most 25rem from 768 px
//   with 16 px corners. The bottom, for Sort's and the filters' sheets and the bag below 768 px:
//   the screen's width and at most 85 % of its height, its two top corners at 24 px, with a 40 by
//   5 px jute grabber 8 px from the top. The grabber is a cue, not a control, so a screen reader
//   skips it. Tests find it by its data-slot.
// - A finger drags it shut towards its edge, from anywhere on it: past half its size, or with a flick.
//   Let go before that, it comes back. What it holds scrolls first. A mouse drags nothing.
// - Back closes it before the page is left (lib/close-on-back.ts).
// - For 0.4 s after it opens a press does nothing, so a double press on what opens it chooses nothing in it
//   (lib/second-press.ts). As soon as it starts to close, a press reaches the page, and what was pressed there
//   keeps the focus.
// - It slides in from its edge over 360 ms and leaves over 240 ms, on DESIGN.md's slide. The scrim fades.
//   With reduced motion it fades in place.
// - One that is taller than the screen scrolls, so that its last button can always be reached. What stays in
//   place, such as the menu's top row, is the part's own to keep, over a middle that scrolls.
// - The page reaches under a phone's camera and its home indicator, so a sheet at the screen's edge keeps
//   what it holds clear of them. A bottom sheet's own last row does so.
// - The kit's trigger, header, footer, description and floating Close are left out. The menu's
//   button is a plain button in every page's first load, and the menu draws its own top row.

type Side = "right" | "left" | "bottom"
const SideContext = createContext<Side>("left")

/** A drawer from the right or the left edge, or a sheet from the bottom one, over a kajal scrim. */
function Sheet({
  side = "left",
  open = false,
  ...props
}: Omit<SheetPrimitive.Root.Props, "swipeDirection" | "actionsRef"> & { side?: Side }) {
  const actions = useRef<SheetPrimitive.Root.Actions>(null)
  useCloseOnBack(open, () => actions.current?.close(), { hasWatcher: true })
  useIgnoreSecondPress(open)
  return (
    <SideContext value={side}>
      <SheetPrimitive.Root
        data-slot="sheet"
        open={open}
        actionsRef={actions}
        swipeDirection={side === "bottom" ? "down" : side}
        {...props}
      />
    </SideContext>
  )
}

function SheetClose(props: SheetPrimitive.Close.Props) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "fixed inset-0 z-50 bg-kajal/42 transition-opacity duration-answer ease-answer data-ending-style:pointer-events-none data-ending-style:opacity-0 data-starting-style:opacity-0",
        className
      )}
      {...props}
    />
  )
}

// Each side's place, size, corners and slide. The classes they share are in SheetContent.
const SIDES: Record<Side, string> = {
  right:
    "inset-y-0 right-0 h-full pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] w-full max-w-drawer rounded-l-md data-starting-style:translate-x-full data-ending-style:translate-x-full motion-reduce:data-starting-style:translate-x-0 motion-reduce:data-ending-style:translate-x-0",
  left: "inset-y-0 left-0 h-full pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] w-5/6 rounded-r-lg data-starting-style:-translate-x-full data-ending-style:-translate-x-full md:w-full md:max-w-menu md:rounded-r-md motion-reduce:data-starting-style:translate-x-0 motion-reduce:data-ending-style:translate-x-0",
  bottom:
    "inset-x-0 bottom-0 max-h-[85dvh] rounded-t-lg data-starting-style:translate-y-full data-ending-style:translate-y-full motion-reduce:data-starting-style:translate-y-0 motion-reduce:data-ending-style:translate-y-0",
}

/** What a sheet shows, over its scrim. `finalFocus` is what opened it, which takes the focus back. */
function SheetContent({
  className,
  children,
  finalFocus,
  ...props
}: Omit<SheetPrimitive.Popup.Props, "finalFocus"> & {
  finalFocus?: RefObject<HTMLElement | null>
}) {
  const side = use(SideContext)
  const popup = useRef<HTMLDivElement>(null)
  return (
    <SheetPrimitive.Portal data-slot="sheet-portal">
      <SheetOverlay />
      <SheetPrimitive.Viewport className="contents">
        <SheetPrimitive.Popup
          ref={popup}
          data-slot="sheet-content"
          data-side={side}
          finalFocus={() => (isFocusOnPage(popup.current) ? false : (finalFocus?.current ?? true))}
          className={cn(
            // Where the finger has it is a transform of Base UI's, apart from the slide's translate, so
            // that the slide starts from there.
            "fixed z-50 flex overflow-y-auto overscroll-contain transform-[translate(var(--drawer-swipe-movement-x),var(--drawer-swipe-movement-y))] flex-col border border-transparent bg-cotton text-body text-kajal transition-[translate,transform,opacity] duration-slide-out ease-slide data-open:duration-slide-in data-ending-style:pointer-events-none motion-reduce:transition-opacity motion-reduce:data-starting-style:opacity-0 motion-reduce:data-ending-style:opacity-0",
            SIDES[side],
            className
          )}
          {...props}
        >
          {side === "bottom" ? (
            <div
              data-slot="sheet-grabber"
              aria-hidden="true"
              className="mx-auto mt-2 h-1.25 w-10 shrink-0 rounded-pill bg-jute"
            />
          ) : null}
          {/* Base UI leaves a mouse alone in here, so that it can select the words. */}
          <SheetPrimitive.Content className="contents">{children}</SheetPrimitive.Content>
        </SheetPrimitive.Popup>
      </SheetPrimitive.Viewport>
    </SheetPrimitive.Portal>
  )
}

function SheetTitle({ className, ...props }: SheetPrimitive.Title.Props) {
  return (
    <SheetPrimitive.Title
      data-slot="sheet-title"
      className={cn("text-h3 text-kajal", className)}
      {...props}
    />
  )
}

export { Sheet, SheetClose, SheetContent, SheetTitle }

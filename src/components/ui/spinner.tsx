// shadcn's Spinner, rewired by DESIGN.md's Buttons: lucide's loader-circle arc turning over its own track,
// the label's colour at 25 %, so it adds no colour. It leads a waiting button's words ("Adding", "Placing
// order"), or takes the place of an icon, a number or a count while it waits. It is hidden from assistive
// technology, because the words beside it and the button's aria-busy already say what is happening, where
// the kit's role="status" would say it twice. For a shopper who asked for less motion it stands still, and
// fades to 45 % and back.
/** The turning arc that leads a waiting button's words. */
export function Spinner({ className = "size-5" }: { className?: "size-4" | "size-5" }) {
  return (
    <svg
      data-slot="spinner"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={`${className} animate-spin motion-reduce:animate-breathe`}
    >
      <circle cx="12" cy="12" r="9" opacity="0.25" />
      <path d="M21 12a9 9 0 1 1-6.219-8.56" />
    </svg>
  )
}

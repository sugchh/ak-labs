// The store's one button (DESIGN.md, Buttons): the classes of every button, and of every link
// drawn as one. Two tables and a function, so a server page, a client island and a link take the
// same string, and no class library comes to the browser.

/**
 * What a button is for: the one action, a second action, a quiet one, an icon alone, the toast's Close
 * on its kajal slip, or words.
 */
export type ButtonVariant = "primary" | "outline" | "ringed" | "plain" | "onKajal" | "link"
/**
 * 44 px tall, 52 px for the large size, 52 px with the default's padding beside a 52 px field, or a
 * 44 px circle round an icon.
 */
export type ButtonSize = "default" | "lg" | "field" | "icon"

// Every button is a pill, its label in Bricolage 700 on a 20 px line, an icon in it 20 px. It answers a
// pointer and a press with its colours, and gives a little under the press (theme.css's press).
const BASE =
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-pill text-body leading-5 font-bold [&_svg]:size-5 [&_svg]:shrink-0"

// An outline button in either edge. On a khadi ground it takes that ground and washes cotton.
const OUTLINE =
  "press border bg-cotton text-center text-kajal no-underline shadow-outline answer:bg-khadi on-khadi:bg-transparent on-khadi:answer:bg-cotton off:border-sutli off:bg-transparent off:text-dust off:shadow-none"

// The focus line of a button on the kajal toast, inside it, where a halo has no room.
const ON_TOAST =
  "focus-visible:outline-haldi-soft focus-visible:-outline-offset-4 focus-visible:[--halo:none]"

// A filled button reaches to its very edge, and draws one in forced colours alone, which take its fill away.
// One that is off turns khadi inside a sutli edge with dust words. It is never faded and never jute,
// because a shopper still has to read it. Each pill takes away the underline that every link has, so a
// link drawn as a pill reads as one.
const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    "press bg-haldi text-center text-kajal no-underline shadow-button answer:bg-haldi-press over:shadow-button-over off:bg-khadi off:text-dust off:shadow-button-off forced-colors:border",
  outline: `${OUTLINE} border-kajal`,
  ringed: `${OUTLINE} border-sutli`,
  // No fill and no edge: the Close of a phone's bottom sheet (DESIGN.md, Sheets and drawers).
  plain:
    "press border border-transparent text-center text-kajal no-underline answer:bg-khadi off:text-sutli",
  // A cotton icon on the kajal toast: its Close (DESIGN.md, Icon). It turns khadi with a kajal icon.
  onKajal: `press border border-transparent text-center text-cotton no-underline answer:bg-khadi answer:text-kajal ${ON_TOAST}`,
  // It has no shape to shrink, so its line thickens. Over two lines its words start at its left edge.
  link: "border border-transparent text-neem underline decoration-1 underline-offset-4 transition-colors answer:text-kajal answer:decoration-2 off:text-dust off:no-underline",
}

const SIZES: Record<ButtonSize, string> = {
  default: "min-h-11 py-2",
  lg: "min-h-13 px-8 py-2",
  // A button beside a field takes the field's height: the delivery check's Check.
  field: "min-h-13 px-6 py-2",
  icon: "press-icon size-11 p-0",
}

/** The classes of a button, or of a link drawn as one. No two of its classes set one property. */
export function buttonVariants({
  variant = "primary",
  size = "default",
}: { variant?: ButtonVariant; size?: ButtonSize } = {}): string {
  // At the default size a pill's label sits 24 px in, and a link's words 8 px.
  const padding = size !== "default" ? "" : variant === "link" ? "px-2" : "px-6"
  return [BASE, VARIANTS[variant], SIZES[size], padding].filter(Boolean).join(" ")
}

/**
 * A filter pill that is a link (DESIGN.md, Filter pill): 44 px tall, 16 px in, a sutli edge on
 * cotton, its words in Body 500 kajal, khadi under the pointer. Never wider than its row: at enlarged
 * text its words wrap inside it. The not-found page's kinds on a phone, and under an applied
 * filter's chip.
 */
export const pillLink =
  "press inline-flex min-h-11 max-w-full items-center gap-2 rounded-pill border border-sutli bg-cotton px-4 py-2 text-body font-medium text-kajal no-underline answer:bg-khadi"

/**
 * A form's main button (DESIGN.md "A form's main button"): across the form on a phone and its own
 * width from 768 px, as Save changes, Save address and Send the link end the account's forms. A
 * card's one action takes the same rule: an order's next step and Download invoice. Its own width
 * is fit-content, so a form laid out as a flex column doesn't stretch it.
 */
export function formButton(
  variant: "primary" | "outline" = "primary",
  size: "default" | "lg" = "default"
): string {
  return `${buttonVariants({ variant, size })} w-full md:w-fit`
}

/** A large button across its row: Add to bag, Check out, Pay, Place order, Sign in, Register. */
export function rowButton(variant: "primary" | "outline" = "primary"): string {
  return `${buttonVariants({ variant, size: "lg" })} w-full`
}

/**
 * The toast's Undo (DESIGN.md, Toast): a link's look on the kajal slip, Body 700 in haldi-soft,
 * underlined, 44 px tall, and cotton under the pointer and while pressed. While it runs it loses its
 * underline and shows the spinner.
 */
export const onKajalLink = `inline-flex min-h-11 items-center gap-2 rounded-thumb px-2.5 font-bold text-haldi-soft underline decoration-1 underline-offset-4 transition-colors answer:text-cotton off:no-underline ${ON_TOAST} [&_svg]:size-5 [&_svg]:shrink-0`

/** The quantity stepper: a 48 px cotton pill in a sutli edge that holds minus and plus. */
export const stepperFrame = "flex min-h-12 items-center rounded-pill border border-sutli bg-cotton"

/**
 * Minus or plus, 44 px each way, its icon 20 px as in every button (DESIGN.md, Icon). At its stop it
 * stays in place, and its sign turns dust. A finger has no pointer to hover, so a press washes it khadi too.
 */
export const stepButton =
  "press press-icon flex size-11 items-center justify-center rounded-pill text-h3 answer:bg-khadi off:text-dust [&_svg]:size-5"

// The lightbox's controls, on its kajal ground (DESIGN.md, Colors). Their words and icons are
// cotton there, and so is the focus line. Each one's own ground is kajal too: it shows once a
// zoomed photograph fills the screen under them.
const ON_KAJAL =
  "focus-visible:outline-cotton focus-visible:outline-offset-3 focus-visible:[--halo:none]"

/**
 * The lightbox's Close: a 44 px ring round a cotton cross on a phone, then the word beside it from
 * 768 px. Its jute edge is the one light edge on the dark ground, the one control drawn in jute.
 */
export const lightboxClose = `${BASE} ${ON_KAJAL} press border border-jute bg-kajal text-cotton answer:bg-khadi answer:text-kajal size-11 p-0 md:w-auto md:px-5`

/**
 * Previous and Next beside the lightbox's photograph on a wide screen: 56 px cotton circles with 24 px
 * kajal chevrons, khadi under the pointer. At either end, an empty sutli ring round a sutli
 * chevron, so it never reads as a live arrow. The lightbox places them and shows them.
 */
export const lightboxStep = `${ON_KAJAL} size-14 items-center justify-center rounded-pill border border-transparent bg-cotton text-kajal press press-icon answer:bg-khadi off:border-sutli off:bg-kajal off:text-sutli [&_svg]:size-6`

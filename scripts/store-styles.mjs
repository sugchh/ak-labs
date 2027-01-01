// The lint rules of the store's own files, which eslint.config.mjs switches on.
//
// One styling system: Tailwind 4 on the @theme blocks of src/app/(store)/theme.css, which write
// DESIGN.md's tokens. Those blocks clear Tailwind's default colours, text sizes, weights, tracking,
// leading, radii, shadows, blurs, perspectives, aspect ratios, easings, containers and breakpoints, so a
// class from the default set compiles to nothing and Tailwind gives no warning. The patterns below turn
// each such class, a colour literal in source, the few classes Tailwind compiles whatever the theme
// (rounded-full, max-w-prose, an arbitrary shadow), and a control drawn in jute, into a lint error that
// names the token to use instead. src/app/(store)/lint-rules.test.ts holds them to theme.css.
//
// Class strings appear as string literals (className, a variant table, a function's arguments) and inside
// template literals, so every pattern is checked on both node types. Patterns are anchored to a utility
// prefix, a size suffix or a whole value so that copy such as "off-white", "Order #1042" or "shadow
// puppets" passes; for that reason the bare words shadow, blur and rounded stay out and only their sized
// and sided forms are rejected. A pattern may not contain "/": esquery's selector grammar ends the regex
// there, so "\x2F" stands for it.

/** The folders of the store's own files. */
const STORE = [
  "src/app/(store)/**/*.{ts,tsx}",
  "src/components/{editorial,feedback,information,layout,ui}/**/*.{ts,tsx}",
  "src/components/icons/drawn.tsx",
  "src/lib/**/*.{ts,tsx}",
]
// The template's parts that stand in the same folders. The step that replaces one takes it off.
const TEMPLATE = [
  "src/components/layout/search/**",
  "src/components/ui/{button,carousel,checkbox,dialog,input,label,select,template-sheet,textarea}.tsx",
]

const utility =
  "(?:bg|text|border(?:-[xysetrbl])?|ring|ring-offset|inset-ring|outline|fill|stroke|divide|placeholder|caret|accent|decoration|shadow|inset-shadow|drop-shadow|text-shadow|from|via|to)"

// Tailwind's container scale, which theme.css replaces with DESIGN.md's containers, and its
// shadow scale, which it replaces with DESIGN.md's shadows.
const containerSize = "(?:3xs|2xs|xs|sm|md|lg|xl|[2-7]xl)"
const shadowSize = "(?:2xs|xs|sm|md|lg|xl|2xl)"

const bannedStyling = [
  [
    String.raw`\b(?:slate|gray|zinc|neutral|stone|mauve|olive|mist|taupe|red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose)-(?:50|[1-9]00|950)\b`,
    "Raw Tailwind palette class: theme.css clears Tailwind's colours, so it compiles to nothing. Use a colour of DESIGN.md's Colors: bg-cotton, bg-cloth, bg-khadi, bg-wash, border-rule, border-jute, border-sutli, text-dust, text-kajal, bg-haldi, bg-haldi-soft, text-neem, bg-neem-soft, text-rani or bg-rani-soft.",
  ],
  [
    String.raw`\b(?:${utility}|font)-(?:white|black)\b`,
    "text-white, bg-black and font-black compile to nothing here (theme.css clears Tailwind's colours): Haat has no white or black. Words on neem, rani or kajal are text-cotton, words on haldi text-kajal, ink is text-kajal, the overlay scrim is bg-kajal/42, and the heaviest weight is font-bold (DESIGN.md, Colors and Typography).",
  ],
  [
    String.raw`^#(?:[0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$|\[#[0-9a-fA-F]{3,8}\]|\b(?:rgba?|hsla?|oklch|oklab|lab|lch|hwb|color-mix|light-dark)\(`,
    "Colour literal in source: every colour value lives once in theme.css, as DESIGN.md gives it. Use a colour's utility, or var(--color-*) where CSS is unavoidable.",
  ],
  [
    String.raw`\btext-(?:xs|sm|base|lg|xl|[2-9]xl)\b|\btext-\[`,
    "Tailwind's text sizes compile to nothing here (theme.css clears --text-*), and an arbitrary size breaks the 12px floor (DESIGN.md, Typography). Use a type role: text-display, text-h1, text-h2, text-h3, text-lead, text-body, text-small, text-label, text-price or text-chalk.",
  ],
  [
    String.raw`\brounded(?:-[a-z]{1,2})?-(?:xs|xl|[2-4]xl|full)\b|\brounded-(?:[trblse]|ss|se|ee|es|tl|tr|br|bl)\b(?!-)|\brounded(?:-[a-z]{1,2})?-\[`,
    "Only DESIGN.md's six radii exist (Shapes): rounded-sm (8px), rounded-thumb (12px), rounded-md (16px), rounded-tile (20px), rounded-lg (24px) and rounded-pill, and a side takes one of them (rounded-t-lg). rounded-xs, rounded-xl and up and a side alone (rounded-t) compile to nothing; rounded-full and rounded-[...] are not one of the six.",
  ],
  [
    String.raw`\bdark:`,
    "Light only, by the owner's decision (DESIGN.md, Overview): no dark: variant.",
  ],
  [
    String.raw`(?<![\w-])(?:max-|min-)?2xl:`,
    "2xl: compiles to nothing here: Haat's breakpoints are sm (640px), md (768px), lg (1024px) and xl (1440px) (DESIGN.md, Layout).",
  ],
  [
    String.raw`\boutline-(?:none|hidden)\b|\bfocus(?:-visible)?:ring-|\bring-offset-|\bfocus-visible:border-ring\b|\baria-invalid:ring-`,
    "The :focus-visible ring in theme.css, the kajal line with its haldi-soft halo, is the one focus style: outline-none removes it and ring classes add a second one. A field adds focus-field, padded rows inside a scroll container add focus-inset, and a card's one link uses .card-link.",
  ],
  [
    String.raw`\bbg-(?:primary|destructive|haldi|neem|rani)\x2F\d+`,
    "A fill thinned with transparency is not a state in DESIGN.md: hover and press use bg-haldi-press on haldi (Components, Buttons); the only fills with alpha are the scrims, bg-kajal/42 and bg-kajal/92.",
  ],
  [
    String.raw`\bmax-w-prose\b|\b(?:max-w|min-w|w|max-inline|min-inline|inline|basis|columns)-${containerSize}\b`,
    "Tailwind's container sizes (3xs to 7xl on max-w-, min-w-, w-, the inline- forms, basis- and columns-) compile to nothing here, and max-w-prose is a fixed 65ch. Use one of DESIGN.md's containers on the same utility: max-w-page, max-w-measure, max-w-reading, max-w-drawer, max-w-menu, max-w-dialog, w-drawer, min-w-measure (DESIGN.md, Layout).",
  ],
  [
    String.raw`(?<![\w-])@(?:max-|min-)?${containerSize}(?:\x2F[\w-]+)?:`,
    "Container-query breakpoints (@sm: to @7xl:, @max-md:, @md/name:) compile to nothing here: theme.css clears --container-* and keeps only DESIGN.md's containers. Use a viewport breakpoint (sm:, md:, lg:, xl:), or @min-[...]: on a @container.",
  ],
  [
    String.raw`\bshadow-inner\b|\bshadow-${shadowSize}\b|\b(?:inset|drop|text)-shadow(?:-${shadowSize})?\b(?!-)|\b(?:(?:inset|drop|text)-)?shadow-\[`,
    "Only DESIGN.md's shadows exist (Elevation & Depth): shadow-edge round a quiet box, shadow-rest under a sheet, shadow-lift under a card that a pointer raises, shadow-float under what opens over the page, and the small ones of a button (shadow-button, shadow-button-over, shadow-outline), a field (shadow-field), About's prints and panel, and the sticker. Tailwind's shadow sizes, shadow-inner and the inset-shadow-, drop-shadow- and text-shadow- forms compile to nothing, and an arbitrary shadow is not one of them.",
  ],
  [
    String.raw`\b(?:backdrop-)?blur-(?:xs|sm|md|lg|xl|2xl|3xl)\b|\bbackdrop-blur\b(?!-)`,
    "backdrop-blur and the blur sizes compile to nothing here (theme.css clears --blur-*): no ground is blurred, and the overlay scrim is bg-kajal/42 (DESIGN.md, Elevation & Depth).",
  ],
  [
    String.raw`\bease-(?:in|out|in-out|linear)\b`,
    "Haat has three curves (DESIGN.md, Motion): ease-answer for presses, menus, cards and messages, ease-travel for what is on the screen and moves to another place, and ease-slide for drawers and sheets. A change of colour takes none, since it fades by default. ease-in, ease-out and ease-in-out compile to nothing here, and ease-linear is not one of the three.",
  ],
  [
    String.raw`\bfont-(?:thin|extralight|light|extrabold)\b`,
    "Only font-normal (400), font-medium (500), font-semibold (600) and font-bold (700) exist (DESIGN.md, Typography); the other weights compile to nothing.",
  ],
  [
    String.raw`\bfont-mono\b`,
    "Only font-sans and font-hand exist (DESIGN.md, Typography); font-mono compiles to nothing, and figures line up with tabular-nums.",
  ],
  [
    String.raw`\bfont-serif\b`,
    "Haat has no serif: font-serif compiles to nothing. Every word is font-sans, the default, and a heading's weight and tracking come with its role (text-display, text-h1 to text-h3), and the chalk aside is font-hand (DESIGN.md, Typography).",
  ],
  [
    String.raw`\btracking-(?:tighter|tight|normal|wide|wider|widest)\b`,
    "Letter-spacing comes with the type roles (the headings' negative tracking, text-label's capitals) and tracking-digits for a PIN code or mobile number; tracking-tight and the other named values compile to nothing here (theme.css clears --tracking-*).",
  ],
  [
    String.raw`\bleading-(?:tight|snug|normal|relaxed|loose)\b`,
    "Line-height comes with the type roles (text-body, text-small and the rest), or a spacing step such as leading-5 for a compact row; leading-tight and the other named values compile to nothing here (theme.css clears --leading-*).",
  ],
  [
    String.raw`\baspect-video\b`,
    "Only aspect-piece, aspect-square, aspect-hero and aspect-landscape exist; aspect-video compiles to nothing.",
  ],
  [
    String.raw`\bperspective-(?:dramatic|near|normal|midrange|distant)\b`,
    "perspective-near and the other named perspectives compile to nothing here (theme.css clears --perspective-*): movement is transform and opacity only (DESIGN.md, Components).",
  ],
  [
    String.raw`\banimate-(?:pulse|ping|bounce)\b`,
    "No pulse, ping or bounce: movement uses transform and opacity only, and a page that waits shows the loader (DESIGN.md, Components).",
  ],
  // No control is jute. Caught here: a disabled state in jute, in any of its spellings and
  // stacked with any other state, and a pill whose one class string sets a jute edge. A pill
  // whose classes are joined from several strings (a variant table, a function's arguments, a
  // template) is out of a lint rule's reach; src/components/ui/control-edges.test.ts holds the
  // shared ones instead. Jute stays legal on its own for hairlines, rules, fact tags, panels and
  // cards, and for the lightbox's Close, the one light edge on the dark backdrop.
  [
    String.raw`\b(?:off|aria-disabled|disabled|data-\[disabled\]|aria-\[disabled=true\])(?::[\w-]+)*:(?:bg|text|border(?:-[xysetrbl])?|ring|outline|fill|stroke)-jute\b|\brounded-pill\b.*\bborder-jute\b|\bborder-jute\b.*\brounded-pill\b`,
    "A control is never jute (DESIGN.md, Colors): a pill or ring takes border-sutli, and a disabled control is text-dust on bg-khadi inside border-sutli. Jute is for hairlines, rules, fact tags, panels and cards; the lightbox's Close on its dark backdrop is the one jute edge on a control.",
  ],
]

// The names the shadcn primitives expect are read only inside components/ui; everywhere else
// the token names are used.
const shadcnAliasOutsideUi = [
  String.raw`\b${utility}-(?:background|foreground|card|card-foreground|popover|popover-foreground|primary|primary-foreground|secondary|secondary-foreground|muted|muted-foreground|accent|accent-foreground|destructive|border|input|ring)\b`,
  "A shadcn alias name (bg-primary, bg-background, text-muted-foreground, border-border, ...) belongs only in components/ui. Elsewhere use the token it points at: haldi, cotton, khadi, kajal, dust, neem, rani, jute, sutli.",
]

// Copy that the store never writes (docs/spec/01-store-frame.md, FRM-42).
const bannedWords = [["[Pp]lease try again", 'Messages say "Try again", never "Please try again".']]

const selectors = (patterns) =>
  patterns.flatMap(([pattern, message]) =>
    ["Literal[value", "TemplateElement[value.raw", "JSXText[value"].map((node) => ({
      selector: `${node}=/${pattern}/]`,
      message,
    }))
  )
// FRM-60. An error's words are for a developer.
const straightApostrophe = ["Literal[value", "TemplateElement[value.raw", "JSXText[value"].map(
  (node) => ({
    selector: `${node}=/[A-Za-z]'[A-Za-z]/]:not(NewExpression *)`,
    message:
      "Every apostrophe that a shopper reads is a curly apostrophe, \u2019 (DESIGN.md, Typography).",
  })
)

const everywhere = selectors([...bannedStyling, ...bannedWords])
const outsideUi = [...everywhere, ...selectors([shadcnAliasOutsideUi])]
const UI = "src/components/ui/**/*.{ts,tsx}"
const banned = (list) => ({ "no-restricted-syntax": ["error", ...list] })

/** Rule options don't merge, so each entry carries the whole list that its files take. */
export const storeStyles = [
  { files: STORE, ignores: TEMPLATE, rules: banned([...outsideUi, ...straightApostrophe]) },
  { files: [UI], ignores: TEMPLATE, rules: banned([...everywhere, ...straightApostrophe]) },
  // No shopper reads the names of a test's cases, or its sample data.
  {
    files: STORE.map((folder) => [folder, "**/*.{test,fixtures}.{ts,tsx}"]),
    ignores: TEMPLATE,
    rules: banned(outsideUi),
  },
  { files: [[UI, "**/*.test.{ts,tsx}"]], ignores: TEMPLATE, rules: banned(everywhere) },
]

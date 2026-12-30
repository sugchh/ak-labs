// The speed budget's rows, from the old store's tests/lhci/budgets.cjs: a page of each kind, and the
// most script it may load, in KB as served. first-load.mjs weighs each from the build.
export const STOREFRONT_URL = "http://localhost:3000"
export const KB = 1024

// A row with `step` waits for that step of docs/spec, which ports its page. Until then the page is
// the template's, or there is none, and it may weigh about what the heaviest of the template's pages
// did on 30 December 2026, 285.7 KB. The step takes its rows' `step` away, and nothing raises a number.
export const TEMPLATE_SCRIPT = 290

export const ROWS = [
  { path: "/", script: 155, step: 3 },
  { path: "/shop", script: 155, step: 4 },
  { path: "/search?q=kantha", script: 155, step: 4 },
  { path: "/products/sky-blue-floral-diary", script: 160, step: 5 },
  { path: "/crafts/kantha", script: 155, step: 6 },
  { path: "/about", script: 155, step: 7 },
  { path: "/policies/delivery-and-returns", script: 155, step: 7 },
  { path: "/login", script: 180, step: 8 },
  { path: "/register", script: 180, step: 8 },
  { path: "/register/confirm", script: 180, step: 8 },
  { path: "/forgot-password", script: 180, step: 8 },
  { path: "/reset-password", script: 180, step: 8 },
  { path: "/account", script: 180, step: 8 },
  { path: "/account/addresses", script: 180, step: 8 },
  { path: "/account/addresses/new", script: 180, step: 8 },
  { path: "/account/details", script: 180, step: 8 },
  { path: "/bag", script: 170, step: 10 },
  { path: "/checkout", script: 220, step: 10 },
  { path: "/order/confirmed/1", script: 180, step: 12 },
  { path: "/order/view", script: 180, step: 12 },
  // The template's own addresses, which the old store doesn't have. Each goes with its page.
  { path: "/create-account", script: 180, step: 8 },
  { path: "/logout", script: 180, step: 8 },
  { path: "/checkout/confirm-order", script: 180, step: 11 },
  { path: "/find-order", script: 180, step: 12 },
  { path: "/orders", script: 180, step: 12 },
  { path: "/orders/1", script: 180, step: 12 },
]

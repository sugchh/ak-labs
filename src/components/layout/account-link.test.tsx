import { act, type ComponentProps, type ReactNode } from "react"
import { createRoot } from "react-dom/client"
import { renderToStaticMarkup } from "react-dom/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

// The header's account link and the menu's first row (DESIGN.md, Header icons): the person outline,
// named "Sign in", or once signed in the neem disc with the first name's initial, or the outline with a
// neem tick for an account with no first name, named "Account". A page is drawn once for everybody, so
// the browser asks who is signed in, and until then the place is empty and never says Sign in.
vi.mock("lucide-react", () => ({
  CheckIcon: (props: ComponentProps<"svg">) => <svg data-icon="check" {...props} />,
  UserRoundIcon: (props: ComponentProps<"svg">) => <svg data-icon="person" {...props} />,
}))
vi.mock("next/link", () => ({
  default: ({
    href,
    children,
    ...rest
  }: Omit<ComponentProps<"a">, "href"> & { href: { pathname: string } }) => (
    <a href={href.pathname} {...rest}>
      {children}
    </a>
  ),
}))
;(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true

const OWN_LINKS = ["/login", "/account"] as const
const ASHA = { id: 1, email: "asha@example.com", name: "Asha Devi" }

/** The two parts, afresh: each page asks once who is signed in, and keeps the answer. */
async function parts() {
  vi.resetModules()
  const { AccountLink: Link } = await import("./account-link")
  const { MenuAccount } = await import("./menu-account")
  // The server draws the header's icons, and hands them over.
  const icons = { person: <svg data-icon="person" />, tick: <svg data-icon="check" /> }
  const AccountLink = (props: Omit<ComponentProps<typeof Link>, "icons">) => (
    <Link {...props} icons={icons} />
  )
  return { AccountLink, MenuAccount }
}

/** What a browser shows of a part once Payload has answered with this user. */
async function shownTo(user: object | null, part: "AccountLink" | "MenuAccount") {
  const answer = { ok: true, json: async () => ({ user }) }
  const asked = vi.spyOn(globalThis, "fetch").mockResolvedValue(answer as unknown as Response)
  const { [part]: Part } = await parts()
  const box = document.body.appendChild(document.createElement("div"))
  const root = createRoot(box)
  await act(async () => root.render(<Part ownLinks={OWN_LINKS} />))
  const markup = box.innerHTML
  await act(async () => root.unmount())
  return { markup, asked }
}
const words = (markup: string) =>
  markup
    .replace(/<(\w+)[^>]* aria-hidden="true"[^>]*>.*?<\/\1>/g, "")
    .split(/<[^>]+>/)
    .filter((line) => line.trim() !== "")
const drawn = (part: ReactNode) => renderToStaticMarkup(part)

beforeEach(() => vi.restoreAllMocks())
afterEach(() => {
  vi.useRealTimers()
  document.body.replaceChildren()
})

// A browser can bring a page back from memory as it was left, its scripts and all, and somebody may have signed
// out or in since.
it.each([
  ["signs out", ASHA, null, /^A$/, "Sign in"],
  ["signs in", null, ASHA, "Sign in", /^A$/],
])(
  "the header and the menu ask again when a page comes back from memory after somebody %s",
  async (_, before, after, was, is) => {
    let user = before
    const asked = vi
      .spyOn(globalThis, "fetch")
      .mockImplementation(async () => new Response(JSON.stringify({ user })))
    const { AccountLink, MenuAccount } = await parts()
    const box = document.body.appendChild(document.createElement("div"))
    const root = createRoot(box)
    await act(async () =>
      root.render(
        <>
          <AccountLink ownLinks={OWN_LINKS} />
          <MenuAccount ownLinks={OWN_LINKS} />
        </>
      )
    )
    const mark = () => box.querySelector("a span")?.textContent || box.querySelector("a")?.ariaLabel
    const show = (persisted: boolean) =>
      act(async () => void dispatchEvent(new PageTransitionEvent("pageshow", { persisted })))
    expect(mark()).toMatch(was)
    user = after
    // As the page loads, the answer is on its way already.
    await show(false)
    expect([mark()!.match(was) !== null, asked.mock.calls.length]).toEqual([true, 1])
    await show(true)
    expect(mark()).toMatch(is)
    expect(box.textContent).toContain(after ? "Your account" : "Sign in")
    expect(asked).toHaveBeenCalledTimes(2)
    await act(async () => root.unmount())
  }
)

describe("the header's account link", () => {
  it("is the person outline, named Sign in, to Sign in, without a session", async () => {
    const { markup } = await shownTo(null, "AccountLink")
    expect(markup).toMatch(/^<a href="\/login"[^>]* aria-label="Sign in"/)
    expect(markup).toContain('data-icon="person"')
    expect(markup).not.toContain('data-icon="check"')
    // Its word under the icon is for the eye: the link is named already.
    expect(words(markup)).toEqual([])
    expect(markup).toMatch(/<span aria-hidden="true" class="[^"]+">Sign in<\/span><\/a>$/)
  })

  it("is an empty place of its own size on the page as it is drawn, so a signed-in shopper never reads Sign in", async () => {
    const { AccountLink } = await parts()
    const place = drawn(<AccountLink ownLinks={OWN_LINKS} />)
    expect(place).toMatch(/^<span aria-hidden="true" class="[^"]+"><\/span>$/)
    const size = /class="([^"]+)"/.exec(place)![1]!.split(" ")
    expect(size).toEqual(expect.arrayContaining(["h-11", "w-[min(2.75rem,20vw)]"]))
    for (const user of [null, ASHA, { ...ASHA, name: null }]) {
      const { markup } = await shownTo(user, "AccountLink")
      expect(/class="([^"]+)"/.exec(markup)![1]!.split(" ")).toEqual(expect.arrayContaining(size))
    }
  })

  it("is the neem disc with the first name's initial once signed in, named Account, to the account", async () => {
    const { markup, asked } = await shownTo(ASHA, "AccountLink")
    expect(markup).toMatch(/^<a href="\/account"[^>]* aria-label="Account"/)
    expect(markup).toMatch(
      /<span aria-hidden="true" class="[^"]*\bbg-neem\b[^"]*\bfont-bold\b[^"]*\btext-cotton\b[^"]*">A<\/span>/
    )
    expect(markup).not.toContain('data-icon="person"')
    expect(markup).toMatch(/<span aria-hidden="true" class="[^"]+">Account<\/span><\/a>$/)
    expect(asked).toHaveBeenCalledTimes(1)
  })

  it("is the person outline with a neem tick for an account with no first name, named Account", async () => {
    const { markup } = await shownTo({ ...ASHA, name: null }, "AccountLink")
    expect(markup).toMatch(/^<a href="\/account"[^>]* aria-label="Account"/)
    expect(markup).toContain('data-icon="person"')
    expect(markup).toMatch(
      /<span aria-hidden="true"[^>]* class="[^"]*\bbg-neem\b[^"]*"><svg data-icon="check"/
    )
    expect(words(markup)).toEqual([])
  })

  it.each([
    ["answers with an error", async () => new Response("", { status: 500 })],
    ["doesn't answer", () => Promise.reject(new TypeError("Failed to fetch"))],
  ])(
    "stays an empty place while the store %s, and asks again until it says who is signed in",
    async (_, failure) => {
      vi.useFakeTimers()
      const asked = vi.spyOn(globalThis, "fetch").mockImplementation(failure)
      const { AccountLink } = await parts()
      const box = document.body.appendChild(document.createElement("div"))
      const root = createRoot(box)
      await act(async () => root.render(<AccountLink ownLinks={OWN_LINKS} />))
      await act(() => vi.advanceTimersByTimeAsync(60_000))
      expect(box.innerHTML).toBe(drawn(<AccountLink ownLinks={OWN_LINKS} />))
      expect(box.querySelector("a")).toBeNull()

      asked.mockImplementation(async () => Response.json({ user: ASHA }))
      await act(() => vi.advanceTimersByTimeAsync(10_000))
      expect(box.querySelector("a")!.getAttribute("aria-label")).toBe("Account")
      asked.mockClear()
      await act(() => vi.advanceTimersByTimeAsync(60_000))
      expect(asked).not.toHaveBeenCalled()
      await act(async () => root.unmount())
    }
  )

  it("shows only while its page exists", async () => {
    const answer = { ok: true, json: async () => ({ user: null }) }
    vi.spyOn(globalThis, "fetch").mockResolvedValue(answer as unknown as Response)
    const { AccountLink } = await parts()
    const box = document.body.appendChild(document.createElement("div"))
    const root = createRoot(box)
    await act(async () => root.render(<AccountLink ownLinks={["/account"]} />))
    expect(box.childElementCount).toBe(0)
    await act(async () => root.unmount())
  })
})

describe("the menu's account row", () => {
  it("is Sign in, to Sign in, with the person icon, signed out", async () => {
    const { markup } = await shownTo(null, "MenuAccount")
    expect(markup).toContain('<a href="/login"')
    expect(words(markup)).toEqual(["Sign in"])
    expect(markup).toContain('data-icon="person"')
  })

  it("is the initial and the first name over Your account, to the account, signed in", async () => {
    const { markup } = await shownTo(ASHA, "MenuAccount")
    expect(markup).toContain('<a href="/account"')
    expect(words(markup)).toEqual(["Asha", "Your account"])
    // The header's own mark, its initial drawn beside the name a screen reader hears.
    expect(markup).toMatch(/<span aria-hidden="true"[^>]*>A<\/span>/)
    expect(markup).not.toContain('data-icon="person"')
  })

  it("is Your account over what it holds for an account with no first name, with the header's tick", async () => {
    const { markup } = await shownTo({ ...ASHA, name: " " }, "MenuAccount")
    expect(words(markup)).toEqual(["Your account", "Your orders, addresses and details"])
    expect(markup).toContain('data-icon="check"')
  })

  it("is empty until the store has answered, with no link, words or icon, never Sign in", async () => {
    const { MenuAccount } = await parts()
    const markup = drawn(<MenuAccount ownLinks={OWN_LINKS} />)
    expect(markup).not.toContain("<a ")
    expect(words(markup)).toEqual([])
    expect(markup).not.toContain("data-icon")
  })
})

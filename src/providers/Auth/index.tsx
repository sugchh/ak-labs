"use client"

import type { User } from "@/payload-types"

import { Refused } from "@/lib/answers"
import { send } from "@/lib/send"
import { untilAnswered } from "@/lib/until-answered"
import { useEcommerce } from "@payloadcms/plugin-ecommerce/client/react"
import React, { createContext, useCallback, useContext, useEffect, useState } from "react"

type AuthContext = {
  /** Signs in. It throws Refused when the store refuses, and what `send` throws when it does neither. */
  login: (args: { email: string; password: string }) => Promise<void>
  /** Signs out, as login signs in. The store refuses it to somebody who is signed out already. */
  logout: () => Promise<void>
  setUser: (user: User | null) => void
  /** Undefined until the store has said who is signed in, and null once it says that nobody is. */
  user?: User | null
}

const Context = createContext({} as AuthContext)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>()
  // The shop plugin holds the cart and the addresses of whoever was signed in as the page loaded. Signing in
  // or out loads no page, so it hears of each from here.
  const { onLogin, onLogout, user: shopUser } = useEcommerce()

  const login = useCallback<AuthContext["login"]>(
    async ({ email, password }) => {
      const { ok, body } = await send<{ user: User }>("users/login", { data: { email, password } })
      if (!ok || !body) throw new Refused("The store refused to sign in")
      setUser(body.user)
      // Nothing waits for it. A form that needs the account asks for it once more (AddressForm).
      onLogin().catch(() => {})
    },
    [onLogin]
  )

  const logout = useCallback<AuthContext["logout"]>(async () => {
    const { ok } = await send("users/logout")
    setUser(null)
    if (!ok) throw new Refused("Nobody was signed in")
  }, [])

  // It takes the account's cart away, and leaves alone the cart of a shopper who wasn't signed in.
  useEffect(() => {
    if (user === null && shopUser) onLogout()
  }, [user, shopUser, onLogout])

  useEffect(
    () =>
      untilAnswered(
        async () => (await send<{ user: User | null }>("users/me", { method: "GET" })).body,
        // A sign-in or a sign-out meanwhile knows better.
        (body) => setUser((known) => (known === undefined ? (body?.user ?? null) : known))
      ),
    []
  )

  return <Context.Provider value={{ login, logout, setUser, user }}>{children}</Context.Provider>
}

export const useAuth = () => useContext(Context)

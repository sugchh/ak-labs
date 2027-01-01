"use client"

import type { User } from "@/payload-types"

import { Refused } from "@/lib/answers"
import { send } from "@/lib/send"
import { untilAnswered } from "@/lib/until-answered"
import React, { createContext, useCallback, useContext, useEffect, useState } from "react"

import { useShopOf } from "./useShopOf"

type AuthContext = {
  /** Signs in. It throws Refused when the store refuses, and what `send` throws when it does neither. */
  login: (args: { email: string; password: string }) => Promise<void>
  /** Signs out, as login signs in. The store refuses it to somebody who is signed out already. */
  logout: () => Promise<void>
  /** Reads the shop plugin's cart and addresses again, for whoever is signed in. */
  readShopAgain: () => Promise<void>
  setUser: (user: User | null) => void
  /** Undefined until the store has said who is signed in, and null once it says that nobody is. */
  user: User | null | undefined
}

const Context = createContext<AuthContext | null>(null)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>()
  // Signing in or out loads no page, so the shop plugin hears of each from here.
  const { readAgain, settle, settleLast, forget } = useShopOf(user, setUser)

  const login = useCallback<AuthContext["login"]>(
    async ({ email, password }) => {
      const { ok, body } = await send<{ user: User }>("users/login", { data: { email, password } })
      if (!ok || !body) throw new Refused("The store refused to sign in")
      setUser(body.user)
      readAgain()
    },
    [readAgain]
  )

  const logout = useCallback<AuthContext["logout"]>(async () => {
    await settleLast()
    const { ok } = await send("users/logout")
    // The cart of a shopper who wasn't signed in is left alone.
    if (ok) forget()
    setUser(null)
    if (!ok) throw new Refused("Nobody was signed in")
  }, [settleLast, forget])

  useEffect(
    () =>
      untilAnswered(
        async () => (await send<{ user: User | null }>("users/me", { method: "GET" })).body,
        // A sign-in or a sign-out meanwhile knows better.
        (body) => setUser((known) => (known === undefined ? (body?.user ?? null) : known))
      ),
    []
  )

  return (
    <Context.Provider value={{ login, logout, readShopAgain: settle, setUser, user }}>
      {children}
    </Context.Provider>
  )
}

export function useAuth() {
  const auth = useContext(Context)
  if (!auth) throw new Error("useAuth is asked outside of AuthProvider")
  return auth
}

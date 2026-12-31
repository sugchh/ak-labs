"use client"

import type { User } from "@/payload-types"

import { send } from "@/lib/send"
import React, { createContext, useCallback, useContext, useEffect, useState } from "react"

type AuthContext = {
  /** Signs in. It throws NoAnswer when the store doesn't answer, and another error when it refuses. */
  login: (args: { email: string; password: string }) => Promise<void>
  /** Signs out, as login signs in. The store refuses it to somebody who is signed out already. */
  logout: () => Promise<void>
  setUser: (user: User | null) => void
  /** Undefined until the store has said who is signed in. */
  user?: User | null
}

const Context = createContext({} as AuthContext)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>()

  const login = useCallback<AuthContext["login"]>(async ({ email, password }) => {
    const { ok, body } = await send<{ user: User }>("users/login", { data: { email, password } })
    if (!ok || !body) throw new Error("The store refused to sign in")
    setUser(body.user)
  }, [])

  const logout = useCallback<AuthContext["logout"]>(async () => {
    const { ok } = await send("users/logout")
    setUser(null)
    if (!ok) throw new Error("Nobody was signed in")
  }, [])

  useEffect(() => {
    send<{ user: User | null }>("users/me", { method: "GET" }).then(
      ({ body }) => setUser(body?.user ?? null),
      () => setUser(null)
    )
  }, [])

  return <Context.Provider value={{ login, logout, setUser, user }}>{children}</Context.Provider>
}

export const useAuth = () => useContext(Context)

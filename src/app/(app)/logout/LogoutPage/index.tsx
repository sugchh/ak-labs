"use client"

import { Message } from "@/components/Message"
import { buttonVariants } from "@/components/ui/button"
import { SubmitButton } from "@/components/ui/submit-button"
import { Refused, wordsFor } from "@/lib/answers"
import { useAuth } from "@/providers/Auth"
import Link from "next/link"
import React, { useEffect, useEffectEvent, useState } from "react"

/** What became of signing out: that nobody is signed in now, or why the press came to nothing. */
type Outcome = { done: string } | { failed: string }

export const LogoutPage: React.FC = () => {
  const { logout } = useAuth()
  const [outcome, setOutcome] = useState<Outcome>()
  const [isTrying, setIsTrying] = useState(true)

  const signOut = async () => {
    const became = await logout().then(
      (): Outcome => ({ done: "Logged out successfully." }),
      // The store refuses it to somebody who is signed out. On any other failure the session may still stand.
      (error): Outcome =>
        error instanceof Refused
          ? { done: "You are already logged out." }
          : { failed: wordsFor(error, "") }
    )
    setOutcome(became)
    setIsTrying(false)
  }

  // The page signs out as it opens. The button is for a press that came to nothing.
  const signOutAtOnce = useEffectEvent(signOut)
  useEffect(() => void signOutAtOnce(), [])

  if (!outcome) return <p role="status">Signing out</p>

  if ("failed" in outcome) {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          setIsTrying(true)
          void signOut()
        }}
      >
        <h1 className="text-xl mb-4">Sign out</h1>
        <Message error={!isTrying && outcome.failed} />
        <SubmitButton className={buttonVariants()} busy={isTrying} waiting="Signing out">
          Sign out
        </SubmitButton>
      </form>
    )
  }

  return (
    <div className="prose dark:prose-invert">
      <h1>{outcome.done}</h1>
      <p>
        What would you like to do next? <Link href="/search">Click here</Link>
        {` to shop. To log back in, `}
        <Link href="/login">click here</Link>.
      </p>
    </div>
  )
}

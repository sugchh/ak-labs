"use client"

import { Message } from "@/components/Message"
import { buttonVariants } from "@/components/ui/button"
import { SubmitButton } from "@/components/ui/submit-button"
import { NO_ANSWER } from "@/lib/offline"
import { NoAnswer } from "@/lib/send"
import { useAuth } from "@/providers/Auth"
import Link from "next/link"
import React, { useCallback, useEffect, useState } from "react"

/** What became of signing out: what the page says of it once it is done, or that no answer came. */
type Outcome = "Logged out successfully." | "You are already logged out." | "unanswered"

export const LogoutPage: React.FC = () => {
  const { logout } = useAuth()
  const [outcome, setOutcome] = useState<Outcome>()
  const [isTrying, setIsTrying] = useState(true)

  const signOut = useCallback(async () => {
    setIsTrying(true)
    try {
      await logout()
      setOutcome("Logged out successfully.")
    } catch (error) {
      setOutcome(error instanceof NoAnswer ? "unanswered" : "You are already logged out.")
    }
    setIsTrying(false)
  }, [logout])

  // The page signs out as it opens. The button is for a press that got no answer.
  useEffect(() => {
    void signOut()
  }, [signOut])

  if (!outcome) return <p role="status">Signing out</p>

  if (outcome === "unanswered") {
    return (
      <form
        onSubmit={(event) => {
          event.preventDefault()
          void signOut()
        }}
      >
        <h1 className="text-xl mb-4">Sign out</h1>
        <Message error={!isTrying && NO_ANSWER} />
        <SubmitButton className={buttonVariants()} busy={isTrying} waiting="Signing out">
          Sign out
        </SubmitButton>
      </form>
    )
  }

  return (
    <div className="prose dark:prose-invert">
      <h1>{outcome}</h1>
      <p>
        What would you like to do next? <Link href="/search">Click here</Link>
        {` to shop. To log back in, `}
        <Link href="/login">click here</Link>.
      </p>
    </div>
  )
}

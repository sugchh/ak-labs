"use client"

import { keepPage } from "@/lib/offline"
import { useTheme } from "@/providers/Theme"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { toast, Toaster } from "sonner"

export const SonnerProvider = ({ children }: { children?: React.ReactNode }) => {
  const { theme } = useTheme()
  const router = useRouter()
  // One toast at a time, however often a press comes to nothing. One that leaves can't come back, so each has
  // an id of its own.
  useEffect(() => {
    let shown: string | number | undefined
    return keepPage({
      say: (lost) => {
        if (shown !== undefined) toast.dismiss(shown)
        const action = lost && { label: "Try again", onClick: lost.again }
        shown = lost && toast.error(lost.words, { action })
      },
      go: (address) => router.push(address),
    })
  }, [router])

  return (
    <>
      {children}

      <Toaster richColors position="bottom-left" theme={theme || "light"} />
    </>
  )
}

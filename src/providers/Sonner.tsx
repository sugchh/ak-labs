"use client"

import { keepPage } from "@/lib/offline"
import { useTheme } from "@/providers/Theme"
import { useEffect } from "react"
import { toast, Toaster } from "sonner"

export const SonnerProvider = ({ children }: { children?: React.ReactNode }) => {
  const { theme } = useTheme()
  // One toast, however often a press finds the line cut.
  useEffect(() => keepPage((words) => void toast.error(words, { id: "offline" })), [])

  return (
    <>
      {children}

      <Toaster richColors position="bottom-left" theme={theme || "light"} />
    </>
  )
}

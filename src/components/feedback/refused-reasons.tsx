"use client"

import { useFormModified, useFormSubmitted, useWatchForm } from "@payloadcms/ui"
import { useEffectEvent, useLayoutEffect, useRef } from "react"

type Reason = { path: string; message: string }

/**
 * Keeps the reasons for a refused save beside their fields in the admin panel, and draws nothing.
 *
 * Payload's form asks the store about its fields a moment after each change. Until a save was refused, it
 * asks for no check of them, and its answer then takes every field for a right one. When such an answer
 * came just after the refusal, it wiped the reasons, and nothing on the form said what was wrong. After the
 * next change the form asks for the checks as well, so from there on its answers are the ones to show.
 */
export function RefusedReasons() {
  // Not useAllFormFields(), whose fields come a render later than whether the save was refused.
  const { fields, dispatchFields } = useWatchForm()
  const isRefused = useFormSubmitted()
  const isChanged = useFormModified()
  const reasons = useRef<Reason[]>([])

  const note = useEffectEvent(() => {
    reasons.current = Object.entries(fields).flatMap(([path, { valid, errorMessage }]) =>
      valid === false && errorMessage ? [{ path, message: errorMessage }] : []
    )
  })
  // Before the browser draws, so that a reason never goes and comes back in view.
  useLayoutEffect(() => {
    if (isRefused) note()
    else reasons.current = []
  }, [isRefused])
  useLayoutEffect(() => {
    if (isChanged) reasons.current = []
    const lost = reasons.current.filter(({ path }) => fields[path]?.valid !== false)
    if (lost.length > 0) dispatchFields({ type: "ADD_SERVER_ERRORS", errors: lost })
  }, [fields, isChanged, dispatchFields])
  return null
}

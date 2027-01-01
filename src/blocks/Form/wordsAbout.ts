import type { FieldValues, FormState } from "react-hook-form"

import { capitaliseFirstLetter } from "@/utilities/capitaliseFirstLetter"

/** What a field says while it is empty, by its own name, or false where it may stay so. */
export const neededWords = (name: string, isNeeded: boolean | undefined) =>
  isNeeded ? `${capitaliseFirstLetter(name)} is required.` : false

/** Why a field was refused, in words, if it was. */
export function wordsAbout(error: FormState<FieldValues>["errors"][string]): string | undefined {
  return typeof error?.message === "string" ? error.message : undefined
}

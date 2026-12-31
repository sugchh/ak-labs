import type { FieldValues, FormState } from "react-hook-form"

/** Why a field was refused, in words, if it was. */
export function wordsAbout(error: FormState<FieldValues>["errors"][string]): string | undefined {
  return typeof error?.message === "string" ? error.message : undefined
}

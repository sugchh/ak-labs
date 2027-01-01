import type { Plugin } from "payload"

const REASONS = "@/components/feedback/refused-reasons#RefusedReasons"

/**
 * Keeps the reasons for a refused save on the form of every collection and setting (refused-reasons.tsx). It
 * stands after the other plugins, so it has theirs too.
 */
export const keepReasonsPlugin: Plugin = (config) => ({
  ...config,
  collections: (config.collections ?? []).map((collection) => {
    const { components } = collection.admin ?? {}
    const beforeDocumentControls = [...(components?.edit?.beforeDocumentControls ?? []), REASONS]
    const edit = { ...components?.edit, beforeDocumentControls }
    return { ...collection, admin: { ...collection.admin, components: { ...components, edit } } }
  }),
  globals: (config.globals ?? []).map((global) => {
    const { components } = global.admin ?? {}
    const beforeDocumentControls = [
      ...(components?.elements?.beforeDocumentControls ?? []),
      REASONS,
    ]
    const elements = { ...components?.elements, beforeDocumentControls }
    return { ...global, admin: { ...global.admin, components: { ...components, elements } } }
  }),
})

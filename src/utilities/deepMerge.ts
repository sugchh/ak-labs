type Fields = Record<string, unknown>

/** Whether an item is an object with fields, and no array. */
export function isObject(item: unknown): item is Fields {
  return Boolean(item) && typeof item === "object" && !Array.isArray(item)
}

/** The target with the source's fields on top, object by object. An array is replaced whole. */
export function deepMerge<T>(target: T, source: unknown): T {
  if (!isObject(target) || !isObject(source)) return { ...target }

  const merged: Fields = {}
  for (const [key, value] of Object.entries(source)) {
    merged[key] = isObject(value) && isObject(target[key]) ? deepMerge(target[key], value) : value
  }
  return { ...target, ...merged }
}

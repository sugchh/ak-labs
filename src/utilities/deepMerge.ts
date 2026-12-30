type Fields = Record<string, unknown>

/** Whether an item is an object with fields, and no array. */
export function isObject(item: unknown): item is Fields {
  return Boolean(item) && typeof item === "object" && !Array.isArray(item)
}

/** The target with the source's fields on top, object by object. An array is replaced whole. */
export function deepMerge<T, R>(target: T, source: R): T {
  if (!isObject(target) || !isObject(source)) return { ...target }

  const output: Fields = { ...target }
  for (const [key, value] of Object.entries(source)) {
    output[key] = isObject(value) && isObject(target[key]) ? deepMerge(target[key], value) : value
  }
  return output as T
}

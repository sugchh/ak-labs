type Defined<Values> = {
  [Key in keyof Values as undefined extends Values[Key] ? never : Key]: Values[Key]
} & {
  [Key in keyof Values as undefined extends Values[Key] ? Key : never]?: Exclude<
    Values[Key],
    undefined
  >
}

/** The same values without those that are undefined, for code that takes a missing one and no empty one. */
export const defined = <Values extends object>(values: Values) =>
  // eslint-disable-next-line @typescript-eslint/no-unsafe-type-assertion -- Object.fromEntries knows no name of what it is given
  Object.fromEntries(
    Object.entries(values).filter(([, value]) => value !== undefined)
  ) as Defined<Values>

import React from "react"

import type { Page } from "@/payload-types"

import { HighImpactHero } from "@/heros/HighImpact"
import { LowImpactHero } from "@/heros/LowImpact"
import { MediumImpactHero } from "@/heros/MediumImpact"

const heroes = {
  highImpact: HighImpactHero,
  lowImpact: LowImpactHero,
  mediumImpact: MediumImpactHero,
}

export const RenderHero: React.FC<Page["hero"]> = (props) => {
  const { type } = props || {}
  // The store's own design draws the opening with photographs (components/information/written-page.tsx).
  if (!type || type === "none" || type === "photographs") return null

  const HeroToRender = heroes[type]

  return <HeroToRender {...props} />
}

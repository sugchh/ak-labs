import type { Metadata } from "next"

import { RenderBlocks } from "@/blocks/RenderBlocks"
import { RenderHero } from "@/heros/RenderHero"
import { readPage } from "@/lib/data/pages"
import { isInStoreFrame } from "@/lib/store-pages"
import { generateMeta } from "@/utilities/generateMeta"
import configPromise from "@payload-config"
import { getPayload } from "payload"
import { homeStaticData } from "@/endpoints/seed/home-static"
import React from "react"

import type { Page } from "@/payload-types"
import { notFound } from "next/navigation"

export async function generateStaticParams() {
  const payload = await getPayload({ config: configPromise })
  const pages = await payload.find({
    collection: "pages",
    draft: false,
    limit: 1000,
    overrideAccess: false,
    pagination: false,
    select: {
      slug: true,
    },
  })

  const params = pages.docs
    ?.filter((doc) => {
      // The home and the pages in the store's own design each have a page file of their own.
      return doc.slug !== "home" && !isInStoreFrame(`/${doc.slug}`)
    })
    .map(({ slug }) => {
      return { slug }
    })

  return params
}

type Args = {
  params: Promise<{
    slug?: string
  }>
}

export default async function Page({ params }: Args) {
  const { slug = "home" } = await params

  let page = await readPage(slug)

  // Remove this code once your website is seeded
  if (!page && slug === "home") {
    page = homeStaticData() as Page
  }

  if (!page) {
    return notFound()
  }

  const { hero, layout } = page

  return (
    <article className="pt-16 pb-24">
      <RenderHero {...hero} />
      <RenderBlocks blocks={layout} />
    </article>
  )
}

export async function generateMetadata({ params }: Args): Promise<Metadata> {
  const { slug = "home" } = await params

  const page = await readPage(slug)

  return generateMeta({ doc: page })
}

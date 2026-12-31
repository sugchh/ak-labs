import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { WrittenPage } from "@/components/information/written-page"
import { readPage } from "@/lib/data/pages"

// About, as the store owner writes it in the admin panel. Step 7 brings the old store's words, its layout
// and its photographs.
const SLUG = "about"

export async function generateMetadata(): Promise<Metadata> {
  const page = await readPage(SLUG)
  if (!page) return {}
  const { title, description, image } = page.meta ?? {}
  return {
    // The SEO tab's title stands as it was written, and the page's own goes before the store's name.
    title: title ? { absolute: title } : page.title,
    description: description || undefined,
    alternates: { canonical: `/${SLUG}` },
    // A page's own card replaces the store's whole, so it is written only with a photograph.
    ...(typeof image === "object" &&
      image?.url && { openGraph: { title: title || page.title, images: [image.url] } }),
  }
}

export default async function AboutPage() {
  const page = await readPage(SLUG)
  if (!page) notFound()
  return <WrittenPage page={page} />
}

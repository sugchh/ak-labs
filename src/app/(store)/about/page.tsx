import type { Metadata } from "next"
import { notFound } from "next/navigation"

import { WrittenPage } from "@/components/information/written-page"
import { curly } from "@/lib/curly"
import { readPage } from "@/lib/data/pages"

// About, as the store owner writes it in the admin panel, title and words and photographs.
const SLUG = "about"

export async function generateMetadata(): Promise<Metadata> {
  const page = await readPage(SLUG)
  if (!page) return {}
  const { image } = page.meta ?? {}
  const [title, description] = [page.meta?.title, page.meta?.description].map((words) =>
    curly(words ?? "")
  )
  const name = curly(page.title)
  return {
    // The SEO tab's title stands as it was written, and the page's own goes before the store's name.
    title: title ? { absolute: title } : name,
    description: description || undefined,
    alternates: { canonical: `/${SLUG}` },
    // A page's own card replaces the store's whole, so it is written only with a photograph.
    ...(typeof image === "object" &&
      image?.url && { openGraph: { title: title || name, images: [image.url] } }),
  }
}

export default async function AboutPage() {
  const page = await readPage(SLUG)
  if (!page) notFound()
  return <WrittenPage page={page} />
}

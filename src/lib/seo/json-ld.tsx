// The structured data a page gives to search engines. The serialiser escapes "<", so a product's name
// can never close the script element. From the old store's file of the same name, whose builders for
// the store and its products come with their pages (steps 3 and 5).

import type { Crumb } from "@/components/layout/navigation"

export type JsonLdValue =
  string | number | boolean | null | JsonLdValue[] | { [key: string]: JsonLdValue | undefined }

export function serializeJsonLd(value: JsonLdValue): string {
  return JSON.stringify(value).replaceAll("<", "\\u003c")
}

export function JsonLd({ data }: { data: JsonLdValue }) {
  return (
    <script
      type="application/ld+json"
      // eslint-disable-next-line store/no-raw-html -- JSON-LD has no other way in, and the serialiser escapes it
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  )
}

/** A trail as a BreadcrumbList, each step numbered from one and absolute on the site's origin. */
export function breadcrumbJsonLd(trail: readonly Crumb[], origin: string) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: new URL(crumb.path, origin).href,
    })),
  } satisfies JsonLdValue
}

// The structured data a page gives to search engines. The serialiser escapes "<", so a product's name
// can never close the script element. From the old store's file of the same name, whose builders for
// the store and its products come with their pages (steps 3 and 5).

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

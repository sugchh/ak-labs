import { getImageProps } from "next/image"

import type { Media } from "@/payload-types"

/**
 * A photograph that the store owner put on a page, whole and in its own shape, in a khadi well. It is
 * written on the server as a plain img: getImageProps works out what Next.js's own part would put on it,
 * and a photograph hands the browser no script. The first one of a page is fetched at once.
 */
export function PagePhotograph({
  media,
  sizes,
  isFirst = false,
}: Readonly<{ media: Media | number; sizes: string; isFirst?: boolean }>) {
  // A photograph that is gone is a bare number, and a file without a size, such as a film, is none.
  if (typeof media === "number" || !media.url || !media.width || !media.height) return null
  const { props } = getImageProps({
    src: media.url,
    alt: media.alt,
    width: media.width,
    height: media.height,
    sizes,
    quality: 75,
    loading: isFirst ? "eager" : "lazy",
    fetchPriority: isFirst ? "high" : undefined,
  })
  return (
    // eslint-disable-next-line @next/next/no-img-element -- getImageProps wrote this img's attributes
    <img {...props} alt={media.alt} className="h-auto w-full rounded-md bg-khadi" />
  )
}

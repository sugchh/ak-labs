import { getImageProps } from "next/image"

import { curly } from "@/lib/curly"
import { photographAddress } from "@/lib/photograph-address"
import type { Media } from "@/payload-types"

/** A photograph with a size, which a file that is no picture, such as a film, has none of. */
export type Photograph = Media & { url: string; width: number; height: number }

/** Whether there is a photograph to draw: one that is gone is a bare number. */
export const isPhotograph = (media: Media | number | null | undefined): media is Photograph =>
  typeof media === "object" && Boolean(media?.url && media.width && media.height)

/** When the browser asks for a photograph: before the others, as the page loads, or as it comes near. */
export type PhotographFetch = "first" | "eager" | "lazy"

/** A photograph's looks on a page: whole and in its own shape, in a khadi well. */
const WHOLE = "h-auto w-full rounded-md bg-khadi hairline"

/**
 * A photograph that the store owner put on a page. It is written on the server as a plain img:
 * getImageProps works out what Next.js's own part would put on it, and a photograph hands the browser no
 * script.
 */
export function PagePhotograph({
  media,
  sizes,
  fetch = "lazy",
  className = WHOLE,
}: Readonly<{
  media: Media | number
  sizes: string
  fetch?: PhotographFetch
  className?: string
}>) {
  if (!isPhotograph(media)) return null
  const alt = curly(media.alt)
  const { props } = getImageProps({
    src: photographAddress(media),
    alt,
    width: media.width,
    height: media.height,
    sizes,
    quality: 75,
    loading: fetch === "lazy" ? "lazy" : "eager",
    fetchPriority: fetch === "first" ? "high" : undefined,
  })
  // Next.js makes the words of an image see-through, and they are all that shows of one that doesn't load.
  const style = { ...props.style, color: undefined }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- getImageProps wrote this img's attributes
    <img {...props} style={style} alt={alt} className={className} />
  )
}

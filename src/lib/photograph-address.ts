import type { Media } from "@/payload-types"

/**
 * Where a page finds a photograph's file as it is now. A cropped one keeps its name, and one that replaces
 * another may have a name from before. Next.js keeps each picture that it has resized for hours by its address,
 * and so does a browser. So the address says when the photograph was last saved.
 */
export const photographAddress = ({ url, updatedAt }: Pick<Media, "url" | "updatedAt">) =>
  url ? `${url}?v=${updatedAt}` : ""

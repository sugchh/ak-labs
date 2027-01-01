"use client"

import type { StaticImageData } from "next/image"

import { defined } from "@/lib/defined"
import { photographAddress } from "@/lib/photograph-address"
import { cn } from "@/utilities/cn"
import NextImage from "next/image"
import React from "react"

import type { Props as MediaProps } from "../types"

import { cssVariables } from "@/cssVariables"

const { breakpoints } = cssVariables

export const Image: React.FC<MediaProps> = (props) => {
  const {
    alt: altFromProps,
    fill,
    height: heightFromProps,
    imgClassName,
    onClick,
    onLoad,
    priority,
    resource,
    size: sizeFromProps,
    src: srcFromProps,
    width: widthFromProps,
  } = props

  let width: number | undefined | null
  let height: number | undefined | null
  let alt = altFromProps
  let src: StaticImageData | string = srcFromProps || ""

  if (!src && resource && typeof resource === "object") {
    const { alt: altFromResource, height: fullHeight, width: fullWidth } = resource

    width = widthFromProps ?? fullWidth
    height = heightFromProps ?? fullHeight
    alt = altFromResource

    src = photographAddress(resource)
  }

  // NOTE: this is used by the browser to determine which image to download at different screen sizes
  const sizes = sizeFromProps
    ? sizeFromProps
    : Object.entries(breakpoints)
        .map(([, value]) => `(max-width: ${value}px) ${value}px`)
        .join(", ")

  return (
    <NextImage
      alt={alt || ""}
      className={cn(imgClassName)}
      quality={90}
      sizes={sizes}
      src={src}
      {...defined({
        fill,
        height: fill ? undefined : height || heightFromProps,
        onClick,
        onLoad,
        preload: priority,
        width: fill ? undefined : width || widthFromProps,
      })}
    />
  )
}

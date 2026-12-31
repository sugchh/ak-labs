"use client"

import { RouteError } from "@/components/RouteError"
import type { ErrorPageProps } from "@/lib/error-page"

export default function Error(props: ErrorPageProps) {
  return <RouteError {...props} isPaying />
}

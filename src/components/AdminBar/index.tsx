"use client"

import type { PayloadAdminBarProps } from "@payloadcms/admin-bar"

import { defined } from "@/lib/defined"
import { cn } from "@/utilities/cn"
import { useSelectedLayoutSegments } from "next/navigation"
import { PayloadAdminBar } from "@payloadcms/admin-bar"
import React, { useState } from "react"
import type { User } from "@/payload-types"

const collectionLabels: Record<string, { plural: string; singular: string } | undefined> = {
  pages: {
    plural: "Pages",
    singular: "Page",
  },
  posts: {
    plural: "Posts",
    singular: "Post",
  },
  projects: {
    plural: "Projects",
    singular: "Project",
  },
}

const Title: React.FC = () => <span>Dashboard</span>

export const AdminBar: React.FC<{
  adminBarProps?: PayloadAdminBarProps
}> = (props) => {
  const { adminBarProps } = props || {}
  const segments = useSelectedLayoutSegments()
  const [show, setShow] = useState(false)
  const labels = collectionLabels[segments?.[1] ?? "pages"] ?? collectionLabels["pages"]

  const onAuthChange = React.useCallback<NonNullable<PayloadAdminBarProps["onAuthChange"]>>(
    (user) => {
      // The bar's own type for the user leaves out what this store's users have.
      const roles = (user as Partial<User> | null | undefined)?.roles

      setShow(Array.isArray(roles) && roles.includes("admin"))
    },
    []
  )

  return (
    <div
      className={cn("py-2 bg-black text-white", {
        block: show,
        hidden: !show,
      })}
    >
      <div className="container">
        <PayloadAdminBar
          {...adminBarProps}
          className="py-2 text-white"
          classNames={{
            controls: "font-medium text-white",
            logo: "text-white",
            user: "text-white",
          }}
          {...defined({ cmsURL: process.env.NEXT_PUBLIC_SERVER_URL, collectionLabels: labels })}
          logo={<Title />}
          onAuthChange={onAuthChange}
          style={{
            backgroundColor: "transparent",
            padding: 0,
            position: "relative",
            zIndex: "unset",
          }}
        />
      </div>
    </div>
  )
}

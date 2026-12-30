import React from "react"

export const Logo = () => {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- an SVG from another site, which next/image doesn't take
    <img
      alt="Payload Logo"
      className="max-w-37.5 invert dark:invert-0"
      src="https://raw.githubusercontent.com/payloadcms/payload/3.x/packages/payload/src/admin/assets/images/payload-logo-light.svg"
    />
  )
}

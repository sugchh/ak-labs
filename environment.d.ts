import "react"

declare global {
  namespace NodeJS {
    /**
     * The settings that the store and its tests read. Each may be missing, and a name after a dot that isn't here
     * is a type error, so read each that way. Next.js, too, writes one that starts with NEXT_PUBLIC_ into the
     * browser's code only where it stands after a dot.
     */
    interface ProcessEnv {
      COMPANY_NAME?: string
      DATABASE_URL?: string
      MEDIA_DIR?: string
      NEXT_PUBLIC_SERVER_URL?: string
      NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?: string
      NEXT_PUBLIC_VERCEL_URL?: string
      PAYLOAD_PUBLIC_SERVER_URL?: string
      PAYLOAD_SECRET?: string
      PREVIEW_SECRET?: string
      SITE_NAME?: string
      STRIPE_SECRET_KEY?: string
      STRIPE_WEBHOOKS_SIGNING_SECRET?: string
      VERCEL_PROJECT_PRODUCTION_URL?: string
      /** The tests' own. */
      AK_RUN?: string
      AK_RUN_FOLDER?: string
      CI?: string
      E2E_PROJECTS?: string
      FAKES?: string
    }
  }
}

declare module "react" {
  /** A part hands its stylesheet a value by a name of its own, such as --longest. */
  interface CSSProperties {
    [name: `--${string}`]: string | number | undefined
  }
}

import type { Metadata } from "next"

import { mergeOpenGraph } from "@/utilities/mergeOpenGraph"
import { headers as getHeaders } from "next/headers.js"
import configPromise from "@payload-config"
import { getPayload } from "payload"
import { signInFirst } from "@/lib/sign-in-first"
import { AddressListing } from "@/components/addresses/AddressListing"
import { CreateAddressModal } from "@/components/addresses/CreateAddressModal"

export default async function AddressesPage() {
  const headers = await getHeaders()
  const payload = await getPayload({ config: configPromise })
  const { user } = await payload.auth({ headers })

  if (!user) {
    signInFirst("/account/addresses", "Please login to access your account settings.")
  }

  return (
    <>
      <div className="border p-8 rounded-lg bg-primary-foreground">
        <h1 className="text-3xl font-medium mb-8">Addresses</h1>

        <div className="mb-8">
          <AddressListing />
        </div>

        <CreateAddressModal />
      </div>
    </>
  )
}

export const metadata: Metadata = {
  description: "Manage your addresses.",
  openGraph: mergeOpenGraph({
    title: "Addresses",
    url: "/account/addresses",
  }),
  title: "Addresses",
}

import { Grid } from "@/components/Grid"
import { ProductGridItem } from "@/components/ProductGridItem"
import configPromise from "@payload-config"
import { getPayload } from "payload"
import React from "react"

/** The page's name in the menu's first link, and so its heading and its name in the browser's tab (FRM-4). */
const ALL_PIECES = "All pieces"

export const metadata = {
  description: "Search for products in the store.",
  title: ALL_PIECES,
}

type SearchParams = { [key: string]: string | string[] | undefined }

type Props = {
  searchParams: Promise<SearchParams>
}

/** What an address asks for by a name, the first time it does, without a NUL character (FRM-40). */
const askedWords = (asked: string | string[] | undefined) =>
  [asked].flat()[0]?.replaceAll("\0", "").trim()

export default async function ShopPage({ searchParams }: Props) {
  const asked = await searchParams
  const [searchValue, sort, category] = [asked.q, asked.sort, asked.category].map(askedWords)
  const payload = await getPayload({ config: configPromise })

  const products = await payload.find({
    collection: "products",
    draft: false,
    overrideAccess: false,
    select: {
      title: true,
      slug: true,
      gallery: true,
      categories: true,
      priceInUSD: true,
    },
    sort: sort || "title",
    ...(searchValue || category
      ? {
          where: {
            and: [
              {
                _status: {
                  equals: "published",
                },
              },
              // By the title alone: a description isn't kept as text, so a search in it always failed.
              ...(searchValue ? [{ title: { like: searchValue } }] : []),
              ...(category
                ? [
                    {
                      categories: {
                        contains: category,
                      },
                    },
                  ]
                : []),
            ],
          },
        }
      : {}),
  })

  // A screen reader hears the heading as the page changes. The list has no room for one, so it isn't drawn.
  const { docs: categories } = await payload.find({
    collection: "categories",
    overrideAccess: false,
    pagination: false,
    select: { title: true },
  })
  const heading = categories.find(({ id }) => String(id) === category)?.title ?? ALL_PIECES

  const resultsText = products.docs.length > 1 ? "results" : "result"

  return (
    <div>
      <h1 className="sr-only">{heading}</h1>
      {searchValue ? (
        <p className="mb-4">
          {products.docs?.length === 0
            ? "There are no products that match "
            : `Showing ${products.docs.length} ${resultsText} for `}
          <span className="font-bold">&quot;{searchValue}&quot;</span>
        </p>
      ) : null}

      {!searchValue && products.docs?.length === 0 && (
        <p className="mb-4">No products found. Please try different filters.</p>
      )}

      {products?.docs.length > 0 ? (
        <Grid className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.docs.map((product) => {
            return <ProductGridItem key={product.id} product={product} />
          })}
        </Grid>
      ) : null}
    </div>
  )
}

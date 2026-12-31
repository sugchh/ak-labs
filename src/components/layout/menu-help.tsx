import {
  BanknoteIcon,
  CircleHelpIcon,
  PackageSearchIcon,
  TruckIcon,
  type LucideIcon,
} from "lucide-react"
import { StoreLink as Link } from "@/components/layout/store-link"

import { linkOf } from "@/components/layout/navigation"
import type { Frame } from "@/lib/data/frame"
import { answerHours } from "@/lib/copy"
import { groupLabel } from "@/lib/layout"

type HelpLink = Frame["menuHelp"][number]

const ICONS: Record<HelpLink["icon"], LucideIcon> = {
  delivery: TruckIcon,
  cash: BanknoteIcon,
  order: PackageSearchIcon,
  help: CircleHelpIcon,
}

/**
 * The menu's help links, at its foot, and when someone answers. The header holds no Help icon below
 * 768 px, so this is a phone's way to it. Without a link there is no section.
 */
export function MenuHelp({ links, hours }: { links: readonly HelpLink[]; hours: string | null }) {
  if (links.length === 0) return null
  return (
    <section aria-labelledby="menu-help" className="mt-2 border-t-1 border-jute pt-3">
      <h3 id="menu-help" className={`${groupLabel} px-5`}>
        Help
      </h3>
      <ul className="mt-1">
        {links.map((item, at) => {
          const Icon = ICONS[item.icon]
          return (
            <li key={at}>
              {/* With the text enlarged a row takes two lines: its padding keeps rows apart. */}
              <Link
                {...linkOf(item)}
                className="focus-inset flex min-h-12 items-center gap-3 px-5 py-2 text-body text-kajal no-underline hover:bg-khadi"
              >
                <Icon size={20} className="size-5 shrink-0" focusable="false" />
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
      {hours && <p className="mt-2 px-5 text-small text-dust">{answerHours(hours)}</p>}
    </section>
  )
}

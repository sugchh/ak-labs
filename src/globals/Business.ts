import type { GlobalConfig } from "payload"

import { adminOnly } from "@/access/adminOnly"
import { redrawFrame } from "@/hooks/redrawFrame"

// The seller's details that a page repeats, each kept once, here. A new store starts with the values
// below, and the store owner changes them in the admin panel. An emptied field shows nothing. Step 7
// brings the rest of them, such as the address and the grievance officer.
const PROJECT_OF = "Nanritam"

export const Business: GlobalConfig = {
  slug: "business",
  label: "Business details",
  access: {
    read: () => true,
    update: adminOnly,
  },
  fields: [
    {
      name: "projectOf",
      type: "text",
      label: "The body the store is a project of",
      defaultValue: PROJECT_OF,
    },
    {
      name: "legalName",
      type: "text",
      label: "The seller's legal name",
      admin: { description: "The body that sells the products, and the holder of the GSTIN." },
      defaultValue: "SPECTRA",
    },
    { name: "gstin", type: "text", label: "GSTIN", defaultValue: "19ACZFS8610F1ZG" },
    {
      name: "blurb",
      type: "textarea",
      label: "What the store is",
      admin: { description: "A sentence or two for the footer of every page." },
      defaultValue: `ArtisanKatha is a project of ${PROJECT_OF}. It helps artisans from different regions of India earn a decent livelihood by selling their crafts.`,
    },
    {
      name: "supportHours",
      type: "text",
      label: "When someone answers",
      admin: { description: 'It goes on from "We answer from".' },
      defaultValue: "8 am to 8 pm IST, every day",
    },
    {
      name: "whatsApp",
      type: "text",
      label: "WhatsApp number",
      admin: { description: "With the country's code, such as +91 98765 43210." },
      defaultValue: "+917477793196",
      validate: (number: string | null | undefined) =>
        !number?.trim() ||
        /^\+\d{8,15}$/.test(number.replace(/[\s-]/g, "")) ||
        "Write the number with its country's code, such as +91 98765 43210.",
    },
  ],
  hooks: { afterChange: [redrawFrame] },
}

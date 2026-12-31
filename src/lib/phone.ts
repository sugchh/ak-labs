/** "+91 98765 43210": a number kept as +91 and ten digits, as it is read aloud. Any other stays as it is. */
function formatIndianMobile(phone: string): string {
  const match = /^\+91(\d{5})(\d{5})$/.exec(phone.replaceAll(" ", ""))
  return match ? `+91 ${match[1]} ${match[2]}` : phone
}

/** A phone number as a page writes it, with no-break spaces, so that a line never ends inside it. */
export const phoneText = (number: string) => formatIndianMobile(number).replaceAll(" ", "\u00a0")

/** The link that opens a chat with a number on WhatsApp. WhatsApp takes the digits alone. */
export const whatsAppHref = (number: string) => `https://wa.me/${number.replace(/\D/g, "")}`

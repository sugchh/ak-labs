/**
 * An email address, which breaks before its last "@" and nowhere else (DESIGN.md, Typography). Each half
 * is a box of its own, so a line takes it whole or not at all, and only a half that is wider than its
 * whole line breaks inside. A box takes no underline from the link around it, so it asks for the link's.
 */
export function BreakBeforeAt({ email }: Readonly<{ email: string }>) {
  const at = email.lastIndexOf("@")
  return [email.slice(0, at), email.slice(at)].map((half) => (
    <span key={half} className="inline-block max-w-full [text-decoration:inherit]">
      {half}
    </span>
  ))
}

/** The words under a field that a form refused. */
export function FormError({ id, children }: { id: string; children: string }) {
  return (
    <p id={id} className="text-destructive-foreground text-sm">
      {children}
    </p>
  )
}

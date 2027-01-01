import { useFormStatus } from "react-dom"

import { WaitingButton, type WaitingButtonProps } from "@/components/ui/waiting-button"

type Props = Omit<WaitingButtonProps, "type" | "isWaiting" | "isOff"> & {
  /**
   * Whether the progressive form shows, for a button whose wait isn't its form's own action, such as a form
   * that sends by a script, or Pay while the store confirms a payment. Given, it alone decides.
   */
  busy?: boolean
  /** Whether the button takes no press yet, though nothing is on its way. */
  off?: boolean
}

/** A form's submit button, which takes one press and says what it does while the form is on its way. */
export function SubmitButton({ busy, off, ...button }: Props) {
  // True from the press until the server has answered. Only a browser knows that.
  const { pending } = useFormStatus()
  return (
    <WaitingButton type="submit" isWaiting={busy ?? pending} isOff={pending || off} {...button} />
  )
}

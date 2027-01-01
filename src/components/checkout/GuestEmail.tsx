import { Form } from "@/components/forms/Form"
import { FormItem } from "@/components/forms/FormItem"
import { email } from "@/components/forms/rules"
import { useFields } from "@/components/forms/useFields"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

/** Asks a guest at the checkout for an email, and hands it over once. `isGiven` holds it as it is from then on. */
export function GuestEmail({ isGiven, give }: { isGiven: boolean; give: (email: string) => void }) {
  const {
    form: {
      formState: { errors, submitCount },
      handleSubmit,
      register,
    },
  } = useFields<{ email: string }>()
  return (
    <Form presses={submitCount} onSubmit={handleSubmit((typed) => give(typed.email))}>
      <p className="mb-4">Enter your email to checkout as a guest.</p>

      <FormItem className="mb-6" error={errors.email?.message}>
        <Label htmlFor="email">Email Address</Label>
        <Input id="email" type="email" disabled={isGiven} {...register("email", email)} />
      </FormItem>

      <Button type="submit" disabled={isGiven}>
        Continue as guest
      </Button>
    </Form>
  )
}

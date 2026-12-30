/** The secret that opens Stripe's form. The shop plugin answers "" when Stripe gave it none. */
export function clientSecretOf(paymentData: Record<string, unknown> | null) {
  const secret = paymentData?.["clientSecret"]
  return typeof secret === "string" && secret !== "" ? secret : undefined
}

// The fake Stripe.js, which the browser tests serve in place of https://js.stripe.com/v3. It draws the
// card's fields in a frame with the title and the ids of Stripe's own, and pays at the fake Stripe.
// __FAKE__ is that fake's address, which the fake writes in as it serves this file.
window.Stripe = (key) => {
  const FIELDS = [
    ["numberInput", "Card number"],
    ["expiryInput", "Expiration date"],
    ["cvcInput", "Security code"],
    ["postalCodeInput", "Postal code"],
  ]

  /** Draws the card's fields in the frame, once the frame has a document. */
  function drawFields(frame) {
    const inFrame = frame.contentDocument
    inFrame.title = frame.title
    inFrame.documentElement.lang = "en"
    for (const [id, words] of FIELDS) {
      const label = inFrame.createElement("label")
      const input = inFrame.createElement("input")
      input.id = `Field-${id}`
      label.htmlFor = input.id
      label.textContent = words
      label.style.display = input.style.display = "block"
      inFrame.body.append(label, input)
    }
  }

  function createElement() {
    const heard = new Map()
    const frame = document.createElement("iframe")
    frame.title = "Secure payment input frame"
    frame.style.cssText = "border:0;width:100%;height:15rem;background:#fff"
    frame.addEventListener("load", () => {
      drawFields(frame)
      heard.get("ready")?.()
    })
    return {
      on: (event, listener) => heard.set(event, listener),
      off: (event) => heard.delete(event),
      mount: (place) => place.append(frame),
      update() {},
      destroy: () => frame.remove(),
      valueOf: (id) => frame.contentDocument.getElementById(`Field-${id}`).value,
    }
  }

  function elements({ clientSecret }) {
    let made = null
    return {
      clientSecret,
      create: () => (made = createElement()),
      getElement: () => made,
      update() {},
      submit: async () => ({}),
    }
  }

  async function confirmPayment({ elements: { clientSecret, getElement } }) {
    const [id] = clientSecret.split("_secret_")
    const answer = await fetch(`__FAKE__/v1/payment_intents/${id}/confirm`, {
      method: "POST",
      body: new URLSearchParams({
        key,
        client_secret: clientSecret,
        "payment_method_data[card][number]": getElement().valueOf("numberInput"),
      }),
    })
    const body = await answer.json()
    return answer.ok ? { paymentIntent: body } : { error: body.error }
  }

  const unused = () => {
    throw new Error("The fake Stripe.js has no such call: add it, as docs.stripe.com/js says")
  }
  return {
    elements,
    confirmPayment,
    createToken: unused,
    createPaymentMethod: unused,
    confirmCardPayment: unused,
  }
}

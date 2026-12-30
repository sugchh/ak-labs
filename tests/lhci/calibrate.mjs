// The CPU calibration, from the old store's tests/lhci/calibrate.mjs. Lighthouse slows the host's own
// CPU by a factor, so one factor makes a slower phone of a slower host. This scores the host with
// Lighthouse's own benchmark, in the tests' browser, and gives the factor of budgets.mjs for it.
import { chromium } from "@playwright/test"
import { pageFunctions } from "lighthouse/core/lib/page-functions.js"

import { PHONE_BENCHMARK, slowdownFor } from "./budgets.mjs"

const RUNS = 5

export async function calibrate() {
  const browser = await chromium.launch({ args: ["--no-sandbox"] })
  try {
    const page = await browser.newPage()
    const scores = []
    for (let run = 0; run < RUNS; run += 1) {
      scores.push(await page.evaluate(`(${pageFunctions.computeBenchmarkIndex.toString()})()`))
    }
    const score = scores.toSorted((a, b) => a - b)[Math.floor(RUNS / 2)]
    const slowdown = slowdownFor(score)
    console.log(
      `This host scores ${score}, the median of ${scores.join(", ")}. A CPU ${slowdown} times slower is the phone, which scores about ${PHONE_BENCHMARK}.`
    )
    return slowdown
  } finally {
    await browser.close()
  }
}

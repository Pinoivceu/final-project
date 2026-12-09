import assert from "node:assert/strict"
import test from "node:test"

import { landDeleteSchema } from "./records"

const validDelete = {
  landId: "land-1",
  confirmationName: "Kebun Utara",
  acknowledged: true,
}

test("land deletion requires an explicit acknowledgement", () => {
  assert.equal(
    landDeleteSchema.safeParse({ ...validDelete, acknowledged: false }).success,
    false
  )
  assert.equal(landDeleteSchema.safeParse(validDelete).success, true)
})

test("land deletion keeps the confirmation name exact for server comparison", () => {
  const parsed = landDeleteSchema.safeParse({
    ...validDelete,
    confirmationName: " Kebun Utara ",
  })

  assert.equal(parsed.success, true)
  if (parsed.success) {
    assert.equal(parsed.data.confirmationName, " Kebun Utara ")
  }
})

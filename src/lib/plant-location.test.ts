import assert from "node:assert/strict"
import test from "node:test"

import { getCoordinatePairError } from "./plant-location"

test("plant coordinates are optional only as a complete pair", () => {
  assert.equal(getCoordinatePairError("", ""), null)
  assert.match(getCoordinatePairError("-3.7", "") ?? "", /keduanya/)
  assert.match(getCoordinatePairError("", "102.6") ?? "", /keduanya/)
  assert.equal(getCoordinatePairError("-3.7", "102.6"), null)
})

test("plant coordinates reject values outside latitude and longitude ranges", () => {
  assert.match(getCoordinatePairError("91", "102.6") ?? "", /tidak valid/)
  assert.match(getCoordinatePairError("-3.7", "181") ?? "", /tidak valid/)
  assert.match(getCoordinatePairError("NaN", "102.6") ?? "", /tidak valid/)
})

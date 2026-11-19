import assert from "node:assert/strict"
import test from "node:test"

import {
  assertMandorLand,
  assertMandorTask,
  canAccessMandorRecord,
} from "./access-policy"

test("mandor can access only their own records", () => {
  const mandor = { id: "mandor-a", role: "mandor" as const }

  assert.equal(canAccessMandorRecord(mandor, { mandorId: "mandor-a" }), true)
  assert.equal(canAccessMandorRecord(mandor, { mandorId: "mandor-b" }), false)
  assert.throws(
    () => assertMandorLand(mandor, { mandorId: "mandor-b" }),
    /tidak berhak/
  )
  assert.throws(
    () => assertMandorTask(mandor, { mandorId: "mandor-b" }),
    /tidak berhak/
  )
})

test("owner cannot pass mandor resource checks", () => {
  const owner = { id: "owner-a", role: "owner" as const }

  assert.equal(canAccessMandorRecord(owner, { mandorId: "owner-a" }), false)
})

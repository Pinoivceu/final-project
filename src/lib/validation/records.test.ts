import assert from "node:assert/strict"
import test from "node:test"

import {
  harvestCreateSchema,
  landCreateSchema,
  userCreateSchema,
} from "./records"

test("positive values reject NaN, zero, and negative numbers", () => {
  for (const totalWeight of ["NaN", "0", "-4"]) {
    assert.equal(
      harvestCreateSchema.safeParse({
        landId: "land-1",
        totalWeight,
      }).success,
      false
    )
  }
})

test("land geometry and mandor are required", () => {
  assert.equal(
    landCreateSchema.safeParse({
      nama: "Blok A",
      mandorId: "mandor-1",
      luas: "1000",
    }).success,
    false
  )
})

test("user creation requires an explicit valid role and password", () => {
  assert.equal(
    userCreateSchema.safeParse({
      fullName: "Test User",
      username: "test_user",
      initialPassword: "short",
      role: "admin",
    }).success,
    false
  )
})

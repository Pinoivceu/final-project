import assert from "node:assert/strict"
import test from "node:test"

import { parseLandCoordinates } from "./land-coordinates"

const expected = [
  [-3.7, 102.6],
  [-3.7, 102.7],
  [-3.8, 102.7],
  [-3.7, 102.6],
]

test("land coordinate parser accepts GeoJSON features and polygons", () => {
  const ring = [
    [102.6, -3.7],
    [102.7, -3.7],
    [102.7, -3.8],
    [102.6, -3.7],
  ]

  assert.deepEqual(
    parseLandCoordinates({
      type: "Feature",
      geometry: { type: "Polygon", coordinates: [ring] },
    }),
    expected
  )
  assert.deepEqual(
    parseLandCoordinates({ type: "Polygon", coordinates: [ring] }),
    expected
  )
})

test("land coordinate parser accepts map point arrays", () => {
  assert.deepEqual(
    parseLandCoordinates(expected.map(([lat, lng]) => ({ lat, lng }))),
    expected
  )
})

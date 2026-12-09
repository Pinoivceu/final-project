import assert from "node:assert/strict"
import test from "node:test"

import {
  buildDensityGrid,
  getDensityLevel,
  getDensityScale,
  isPointInPolygon,
} from "./plant-density"

const square: [number, number][] = [
  [-1, 100],
  [-1, 102],
  [1, 102],
  [1, 100],
  [-1, 100],
]

test("density grid counts plants inside the land polygon", () => {
  const cells = buildDensityGrid(square, [
    [0.2, 100.2],
    [0.2, 100.25],
    [0.9, 101.9],
  ])

  assert.equal(
    cells.reduce((total, cell) => total + cell.count, 0),
    3
  )
  assert.ok(cells.some((cell) => cell.count === 0))
  assert.ok(cells.some((cell) => cell.count === 2))
})

test("density grid only includes cells within a concave polygon", () => {
  const concave: [number, number][] = [
    [-1, 100],
    [-1, 102],
    [0, 102],
    [0, 101],
    [1, 101],
    [1, 100],
    [-1, 100],
  ]
  const cells = buildDensityGrid(concave, [[0.5, 101.5]], 10)

  assert.ok(cells.length > 0)
  for (const cell of cells) {
    const center: [number, number] = [
      (cell.bounds[0][0] + cell.bounds[1][0]) / 2,
      (cell.bounds[0][1] + cell.bounds[1][1]) / 2,
    ]
    assert.equal(isPointInPolygon(center, concave), true)
  }
})

test("density levels follow the local count scale", () => {
  const scale = getDensityScale([
    { key: "a", count: 0, bounds: [[0, 0], [1, 1]] },
    { key: "b", count: 6, bounds: [[0, 0], [1, 1]] },
  ])

  assert.equal(getDensityLevel(0, scale), 0)
  assert.equal(getDensityLevel(2, scale), 1)
  assert.equal(getDensityLevel(4, scale), 2)
  assert.equal(getDensityLevel(6, scale), 3)
})

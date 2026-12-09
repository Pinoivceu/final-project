import assert from "node:assert/strict"
import test from "node:test"

import { getTaskImageUrls, normalizeTaskImages } from "./task-images"

test("task evidence accepts HTTPS URLs and JSON arrays", () => {
  assert.equal(
    normalizeTaskImages("https://example.com/task.jpg"),
    "https://example.com/task.jpg"
  )
  assert.equal(
    normalizeTaskImages('["https://example.com/a.jpg","https://example.com/b.jpg"]'),
    '["https://example.com/a.jpg","https://example.com/b.jpg"]'
  )
})

test("task evidence rejects scripts, relative URLs, and oversized arrays", () => {
  assert.throws(() => normalizeTaskImages("javascript:alert(1)"), /HTTPS/)
  assert.throws(() => normalizeTaskImages("/local/image.jpg"), /tidak valid/)
  assert.throws(
    () => normalizeTaskImages(JSON.stringify(Array(11).fill("https://example.com/a.jpg"))),
    /Jumlah/
  )
})

test("task image URLs are collected for cleanup", () => {
  assert.deepEqual(getTaskImageUrls(null), [])
  assert.deepEqual(getTaskImageUrls("https://example.com/task.jpg"), [
    "https://example.com/task.jpg",
  ])
  assert.deepEqual(
    getTaskImageUrls('["https://example.com/a.jpg","https://example.com/b.jpg"]'),
    ["https://example.com/a.jpg", "https://example.com/b.jpg"]
  )
})

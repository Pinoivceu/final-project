import type { Coordinate } from "./plant-density"

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function parseGeoJsonRing(ring: unknown): Coordinate[] {
  if (!Array.isArray(ring)) return []

  return ring.flatMap((point) => {
    if (
      Array.isArray(point) &&
      typeof point[0] === "number" &&
      typeof point[1] === "number"
    ) {
      return [[point[1], point[0]]]
    }
    return []
  })
}

export function parseLandCoordinates(value: unknown): Coordinate[] {
  if (!value) return []

  if (
    isRecord(value) &&
    value.type === "Feature" &&
    isRecord(value.geometry) &&
    value.geometry.type === "Polygon" &&
    Array.isArray(value.geometry.coordinates)
  ) {
    return parseGeoJsonRing(value.geometry.coordinates[0])
  }

  if (
    isRecord(value) &&
    value.type === "Polygon" &&
    Array.isArray(value.coordinates)
  ) {
    return parseGeoJsonRing(value.coordinates[0])
  }

  if (!Array.isArray(value)) return []

  return value.flatMap((point) => {
    if (
      isRecord(point) &&
      typeof point.lat === "number" &&
      typeof point.lng === "number"
    ) {
      return [[point.lat, point.lng]]
    }
    if (
      Array.isArray(point) &&
      typeof point[0] === "number" &&
      typeof point[1] === "number"
    ) {
      return [[point[1], point[0]]]
    }
    return []
  })
}

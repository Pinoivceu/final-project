export type Coordinate = [latitude: number, longitude: number]

export type DensityCell = {
  key: string
  count: number
  bounds: [southWest: Coordinate, northEast: Coordinate]
}

export type DensityScale = {
  sparseMax: number
  mediumMax: number
}

export const DENSITY_STYLES = [
  { label: "Kosong", color: "#ef4444", fillOpacity: 0.3 },
  { label: "Jarang", color: "#f59e0b", fillOpacity: 0.36 },
  { label: "Sedang", color: "#84cc16", fillOpacity: 0.4 },
  { label: "Padat", color: "#059669", fillOpacity: 0.46 },
] as const

export function isPointInPolygon(point: Coordinate, polygon: Coordinate[]) {
  if (polygon.length < 3) return false

  const [latitude, longitude] = point
  let inside = false

  for (let index = 0, previous = polygon.length - 1; index < polygon.length; previous = index++) {
    const [currentLat, currentLng] = polygon[index]
    const [previousLat, previousLng] = polygon[previous]
    const crossesLatitude = currentLat > latitude !== previousLat > latitude
    const intersectionLng =
      ((previousLng - currentLng) * (latitude - currentLat)) /
        (previousLat - currentLat) +
      currentLng

    if (crossesLatitude && longitude < intersectionLng) inside = !inside
  }

  return inside
}

export function buildDensityGrid(
  polygon: Coordinate[],
  plants: Coordinate[],
  targetColumns = 20
) {
  if (polygon.length < 3) return []

  const latitudes = polygon.map(([latitude]) => latitude)
  const longitudes = polygon.map(([, longitude]) => longitude)
  const minLat = Math.min(...latitudes)
  const maxLat = Math.max(...latitudes)
  const minLng = Math.min(...longitudes)
  const maxLng = Math.max(...longitudes)
  const latSpan = maxLat - minLat
  const lngSpan = maxLng - minLng

  if (latSpan <= 0 || lngSpan <= 0) return []

  const columns = Math.max(1, targetColumns)
  const rows = Math.min(
    28,
    Math.max(6, Math.round((columns * latSpan) / lngSpan))
  )
  const cellHeight = latSpan / rows
  const cellWidth = lngSpan / columns
  const counts = Array.from({ length: rows }, () => Array(columns).fill(0))

  for (const [latitude, longitude] of plants) {
    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < minLat ||
      latitude > maxLat ||
      longitude < minLng ||
      longitude > maxLng ||
      !isPointInPolygon([latitude, longitude], polygon)
    ) {
      continue
    }

    const row = Math.min(rows - 1, Math.floor((latitude - minLat) / cellHeight))
    const column = Math.min(
      columns - 1,
      Math.floor((longitude - minLng) / cellWidth)
    )
    counts[row][column] += 1
  }

  const cells: DensityCell[] = []

  for (let row = 0; row < rows; row += 1) {
    const south = minLat + row * cellHeight
    const north = row === rows - 1 ? maxLat : south + cellHeight

    for (let column = 0; column < columns; column += 1) {
      const west = minLng + column * cellWidth
      const east = column === columns - 1 ? maxLng : west + cellWidth
      const center: Coordinate = [south + cellHeight / 2, west + cellWidth / 2]

      if (!isPointInPolygon(center, polygon)) continue

      cells.push({
        key: `${row}-${column}`,
        count: counts[row][column],
        bounds: [
          [south, west],
          [north, east],
        ],
      })
    }
  }

  return cells
}

export function getDensityScale(cells: DensityCell[]): DensityScale {
  const maxCount = cells.reduce((maximum, cell) => Math.max(maximum, cell.count), 0)
  const sparseMax = Math.max(1, Math.ceil(maxCount / 3))

  return {
    sparseMax,
    mediumMax: Math.max(sparseMax + 1, Math.ceil((maxCount * 2) / 3)),
  }
}

export function getDensityLevel(count: number, scale: DensityScale) {
  if (count === 0) return 0
  if (count <= scale.sparseMax) return 1
  if (count <= scale.mediumMax) return 2
  return 3
}

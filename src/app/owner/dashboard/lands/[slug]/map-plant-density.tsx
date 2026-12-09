"use client"

import {
  CircleMarker,
  MapContainer,
  Polygon,
  Popup,
  Rectangle,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet"
import L from "leaflet"
import "@geoman-io/leaflet-geoman-free"
import "leaflet/dist/leaflet.css"
import "@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css"
import { useEffect, useMemo } from "react"
import type { PlantRow } from "@/lib/types"
import {
  buildDensityGrid,
  getDensityLevel,
  getDensityScale,
} from "@/lib/plant-density"

const DENSITY_STYLES = [
  { label: "Kosong", color: "#ef4444", fillOpacity: 0.3 },
  { label: "Jarang", color: "#f59e0b", fillOpacity: 0.36 },
  { label: "Sedang", color: "#84cc16", fillOpacity: 0.4 },
  { label: "Padat", color: "#059669", fillOpacity: 0.46 },
] as const

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function MapFitBounds({ coords }: { coords: [number, number][] }) {
  const map = useMap()
  useEffect(() => {
    if (coords && coords.length > 0) {
      const bounds = L.latLngBounds(coords)
      map.fitBounds(bounds, { padding: [16, 16] })
    }
  }, [coords, map])
  return null
}

export default function MapDensity({ plants, land }: {
  plants: PlantRow[]
  land: { coordinates: unknown } | null
}) {
  // Parsing land coordinates
  const polygonCoords = useMemo(() => {
    const result: [number, number][] = []
    if (land?.coordinates) {
      try {
        const data: unknown = land.coordinates

        // Handle GeoJSON Feature format
        if (
          isRecord(data) &&
          data.type === "Feature" &&
          isRecord(data.geometry) &&
          data.geometry.type === "Polygon" &&
          Array.isArray(data.geometry.coordinates)
        ) {
          // The first array represents the exterior ring
          const ring = data.geometry.coordinates[0]
          if (Array.isArray(ring)) {
            for (const coord of ring) {
              if (Array.isArray(coord) && coord.length >= 2) {
                const lng = coord[0]
                const lat = coord[1]
                if (typeof lat === "number" && typeof lng === "number") {
                  result.push([lat, lng])
                }
              }
            }
          }
        }
        // Handle direct GeoJSON Polygon format
        else if (
          isRecord(data) &&
          data.type === "Polygon" &&
          Array.isArray(data.coordinates)
        ) {
          const ring = data.coordinates[0]
          if (Array.isArray(ring)) {
            for (const coord of ring) {
              if (Array.isArray(coord) && coord.length >= 2) {
                const lng = coord[0]
                const lat = coord[1]
                if (typeof lat === "number" && typeof lng === "number") {
                  result.push([lat, lng])
                }
              }
            }
          }
        }
        // Handle array of {lat, lng} format
        else if (Array.isArray(data)) {
          for (const c of data) {
            if (
              isRecord(c) &&
              typeof c.lat === "number" &&
              typeof c.lng === "number"
            ) {
              result.push([c.lat, c.lng])
            }
          }
        }
      } catch (e) {
        console.error("Failed to parse land coordinates", e)
      }
    }
    return result
  }, [land])

  const plantCoords = useMemo(
    () =>
      plants.flatMap((plant) => {
        if (!isRecord(plant.locationCoordinate)) return []
        const loc = plant.locationCoordinate
        if (typeof loc.lat !== "number" || typeof loc.lng !== "number") return []
        return [[loc.lat, loc.lng] as [number, number]]
      }),
    [plants]
  )
  const densityCells = useMemo(
    () => buildDensityGrid(polygonCoords, plantCoords),
    [plantCoords, polygonCoords]
  )
  const densityScale = useMemo(
    () => getDensityScale(densityCells),
    [densityCells]
  )
  const emptyCells = densityCells.filter((cell) => cell.count === 0).length
  const hasDensityMap = densityCells.length > 0

  return (
    <div className="h-[400px] w-full rounded-md border overflow-hidden relative z-0">
      <MapContainer
        center={[-3.729425736085605, 102.63329254770554]}
        zoom={13}
        maxZoom={24}
        style={{ height: "100%", width: "100%", zIndex: 1 }}
      >
        <TileLayer
          url="https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
          maxNativeZoom={19}
          maxZoom={30}
        />

        {polygonCoords.length > 0 && (
          <>
            {densityCells.map((cell) => {
              const level = getDensityLevel(cell.count, densityScale)
              const style = DENSITY_STYLES[level]

              return (
                <Rectangle
                  key={cell.key}
                  bounds={cell.bounds}
                  pathOptions={{
                    color: "#ffffff",
                    fillColor: style.color,
                    fillOpacity: style.fillOpacity,
                    opacity: 0.45,
                    weight: 0.7,
                  }}
                >
                  <Tooltip sticky opacity={0.95}>
                    <span className="font-medium">{style.label}</span>
                    <span className="ml-1">
                      {cell.count === 0
                        ? "tidak ada tanaman"
                        : `${cell.count} tanaman`}
                    </span>
                  </Tooltip>
                </Rectangle>
              )
            })}
            <Polygon
              positions={polygonCoords}
              pathOptions={{
                color: "#ffffff",
                fillColor: "#ffffff",
                fillOpacity: 0.04,
                weight: 2.5,
              }}
            />
            <MapFitBounds coords={polygonCoords} />
          </>
        )}

        {plants.map((plant) => {
          if (isRecord(plant.locationCoordinate)) {
            const loc = plant.locationCoordinate
            if (typeof loc.lat === "number" && typeof loc.lng === "number") {
              return (
                <CircleMarker
                  key={plant.id}
                  center={[loc.lat, loc.lng]}
                  radius={2.5}
                  pathOptions={{
                    color: "#ffffff",
                    fillColor: "#f8fafc",
                    fillOpacity: 1,
                    weight: 1,
                  }}
                >
                  <Popup>
                    <div className="text-sm">
                      <strong>ID:</strong> {plant.id} <br />
                      <strong>Varietas:</strong> {plant.variety} <br />
                      <strong>Status:</strong> {plant.status}
                    </div>
                  </Popup>
                </CircleMarker>
              )
            }
          }
          return null
        })}
      </MapContainer>

      {hasDensityMap && (
        <>
          <div className="pointer-events-none absolute right-3 top-3 z-[500] rounded-lg bg-slate-950/85 px-3 py-2 text-white shadow-lg ring-1 ring-white/15">
            <p className="text-[11px] text-white/70">Tanaman di peta</p>
            <p className="text-sm font-semibold">{plants.length} tanaman</p>
            <p className="text-[11px] text-white/70">
              {emptyCells} dari {densityCells.length} sel kosong
            </p>
          </div>

          <div className="pointer-events-none absolute bottom-3 left-3 z-[500] rounded-lg bg-slate-950/85 p-3 text-xs text-white shadow-lg ring-1 ring-white/15">
            <p className="mb-2 font-medium">Kepadatan per sel</p>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
              {DENSITY_STYLES.map((style, level) => (
                <div key={style.label} className="flex items-center gap-2">
                  <span
                    className="size-2.5 rounded-sm ring-1 ring-white/40"
                    style={{ backgroundColor: style.color }}
                  />
                  <span>{style.label}</span>
                  <span className="text-white/60">
                    {level === 0
                      ? "0"
                      : level === 1
                        ? `1-${densityScale.sparseMax}`
                        : level === 2
                          ? `${densityScale.sparseMax + 1}-${densityScale.mediumMax}`
                          : `${densityScale.mediumMax + 1}+`}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

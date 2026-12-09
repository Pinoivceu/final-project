"use client"

import Image from "next/image"
import Link from "next/link"
import { Fragment, useEffect, useMemo, useState } from "react"
import {
  MapContainer,
  Polygon,
  Rectangle,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet"
import L from "leaflet"
import "leaflet/dist/leaflet.css"
import {
  Activity,
  ArrowUpRight,
  Layers,
  Map as MapIcon,
  Ruler,
  Sprout,
  Trees,
  UserRound,
} from "lucide-react"

import { EmptyState } from "@/components/empty-state"
import { Button, buttonVariants } from "@/components/ui/button"
import { formatAreaDisplay } from "@/lib/definitions"
import {
  DENSITY_STYLES,
  getDensityLevel,
  getDensityScale,
  type DensityScale,
} from "@/lib/plant-density"
import { cn } from "@/lib/utils"

import { GlobalMapLand } from "./global-map-wrapper"

// Component to auto-fit map bounds to a specific land or all lands
function ZoomController({ lands, selectedLandId }: { lands: GlobalMapLand[], selectedLandId: string }) {
  const map = useMap();
  useEffect(() => {
    if (lands.length === 0) return;

    if (selectedLandId === 'all') {
      const allCoords: [number, number][] = [];
      lands.forEach(land => {
        allCoords.push(...land.polygonCoordinates);
      });
      if (allCoords.length > 0) {
        map.fitBounds(L.latLngBounds(allCoords), { padding: [50, 50] });
      }
    } else {
      const land = lands.find(l => l.id === selectedLandId);
      if (land) {
        const coords = land.polygonCoordinates;
        if (coords.length > 0) {
          map.fitBounds(L.latLngBounds(coords), { padding: [20, 20], maxZoom: 18 });
        }
      }
    }
  }, [lands, selectedLandId, map]);
  return null;
}

type LayerMode = 'default' | 'density' | 'productivity';

const LAYERS: Array<{
  value: LayerMode
  label: string
  icon: typeof Layers
}> = [
  { value: "default", label: "Tampilan lahan", icon: MapIcon },
  { value: "density", label: "Kepadatan tanaman", icon: Sprout },
  { value: "productivity", label: "Produktivitas", icon: Activity },
]

function LayerControls({
  layerMode,
  onLayerChange,
  densityScale,
  maxProductivity,
}: {
  layerMode: LayerMode
  onLayerChange: (mode: LayerMode) => void
  densityScale: DensityScale
  maxProductivity: number
}) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <Layers className="size-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold">Tampilan peta</h2>
      </div>
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
        {LAYERS.map((layer) => {
          const Icon = layer.icon
          const active = layerMode === layer.value

          return (
            <Button
              key={layer.value}
              type="button"
              variant={active ? "secondary" : "ghost"}
              size="sm"
              className={cn(
                "h-auto min-w-0 flex-col gap-1 px-1.5 py-2 text-[11px] leading-4",
                active && "bg-card shadow-sm"
              )}
              aria-pressed={active}
              onClick={() => onLayerChange(layer.value)}
            >
              <Icon className="size-4" />
              <span className="max-w-full truncate">{layer.label}</span>
            </Button>
          )
        })}
      </div>

      {layerMode === "density" && (
        <div className="mt-3 rounded-lg border bg-muted/30 p-3">
          <div className="mb-2 flex items-center justify-between gap-3 text-xs">
            <span className="font-medium">Kepadatan per sel</span>
            <span className="text-muted-foreground">jumlah tanaman</span>
          </div>
          <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px]">
            {DENSITY_STYLES.map((style, level) => (
              <div key={style.label} className="flex items-center gap-2">
                <span
                  className="size-2.5 rounded-sm ring-1 ring-border"
                  style={{ backgroundColor: style.color }}
                />
                <span>{style.label}</span>
                <span className="text-muted-foreground">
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
      )}

      {layerMode === "productivity" && (
        <div className="mt-3 rounded-lg border bg-muted/30 p-3">
          <div className="mb-2 flex items-center justify-between gap-3 text-xs">
            <span className="font-medium">Produktivitas panen</span>
            <span className="text-muted-foreground">kg/pohon</span>
          </div>
          <div className="h-2 rounded-full bg-gradient-to-r from-[hsl(35_62%_74%)] to-[hsl(35_62%_40%)]" />
          <div className="mt-1.5 flex justify-between text-[11px] text-muted-foreground">
            <span>0</span>
            <span>
              {maxProductivity.toLocaleString("id-ID", {
                maximumFractionDigits: 2,
              })}
            </span>
          </div>
        </div>
      )}
    </div>
  )
}

function LandDetail({
  land,
  hasCoordinates,
}: {
  land: GlobalMapLand
  hasCoordinates: boolean
}) {
  return (
    <section className="flex flex-col gap-3">
      <div className="relative h-28 overflow-hidden rounded-lg bg-muted ring-1 ring-border">
        {land.image ? (
          <Image
            src={land.image}
            alt={`Foto ${land.name}`}
            fill
            sizes="340px"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <Trees className="size-8" />
          </div>
        )}
      </div>

      <div>
        <h2 className="text-lg font-semibold tracking-[-0.01em]">{land.name}</h2>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1">
            <UserRound className="size-3.5" />
            {land.mandorName}
          </span>
          <span className="inline-flex items-center gap-1">
            <Ruler className="size-3.5" />
            {formatAreaDisplay(land.areaSize)}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-lg bg-muted/50 p-2.5">
          <p className="text-[11px] text-muted-foreground">Tanaman aktif</p>
          <p className="mt-1 text-sm font-semibold tabular-nums">
            {land.plantCount.toLocaleString("id-ID")}
          </p>
        </div>
        <div className="rounded-lg bg-muted/50 p-2.5">
          <p className="text-[11px] text-muted-foreground">Kepadatan</p>
          <p className="mt-1 text-sm font-semibold tabular-nums">
            {land.density.toLocaleString("id-ID", {
              maximumFractionDigits: 1,
            })}{" "}
            <span className="text-[11px] font-normal text-muted-foreground">
              pohon/ha
            </span>
          </p>
        </div>
        <div className="rounded-lg bg-muted/50 p-2.5">
          <p className="text-[11px] text-muted-foreground">Produksi</p>
          <p className="mt-1 text-sm font-semibold tabular-nums">
            {land.totalProduction.toLocaleString("id-ID", {
              maximumFractionDigits: 1,
            })}{" "}
            <span className="text-[11px] font-normal text-muted-foreground">
              kg
            </span>
          </p>
        </div>
        <div className="rounded-lg bg-muted/50 p-2.5">
          <p className="text-[11px] text-muted-foreground">Produktivitas</p>
          <p className="mt-1 text-sm font-semibold tabular-nums">
            {land.productivity.toLocaleString("id-ID", {
              maximumFractionDigits: 2,
            })}{" "}
            <span className="text-[11px] font-normal text-muted-foreground">
              kg/pohon
            </span>
          </p>
        </div>
      </div>

      {!hasCoordinates && (
        <p className="rounded-lg border border-warning/30 bg-warning/10 p-2.5 text-xs leading-5 text-warning">
          Lahan ini belum memiliki batas koordinat sehingga tidak tampil sebagai
          poligon pada peta.
        </p>
      )}

      <div>
        <Link
          href={`/owner/dashboard/lands/${land.id}`}
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "w-full"
          )}
        >
          Lihat detail
          <ArrowUpRight className="size-4" />
        </Link>
      </div>
    </section>
  )
}

function LandList({
  lands,
  layerMode,
  selectedLandId,
  onSelect,
}: {
  lands: GlobalMapLand[]
  layerMode: LayerMode
  selectedLandId: string
  onSelect: (id: string) => void
}) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between">
        <h2 className="text-sm font-semibold">Lahan aktif</h2>
        <span className="text-xs text-muted-foreground">{lands.length} lahan</span>
      </div>
      <button
        type="button"
        className={cn(
          "mb-2 flex w-full items-center justify-between rounded-lg border px-3 py-2 text-left text-sm transition-colors",
          selectedLandId === "all"
            ? "border-primary/40 bg-primary/8 text-primary"
            : "bg-background hover:bg-muted"
        )}
        aria-pressed={selectedLandId === "all"}
        onClick={() => onSelect("all")}
      >
        <span className="font-medium">Semua lahan</span>
        <span className="text-xs text-muted-foreground">Tampilkan semua</span>
      </button>
      <div className="space-y-1.5">
        {lands.map((land) => {
          const selected = selectedLandId === land.id
          const metric =
            layerMode === "density"
              ? `${land.density.toLocaleString("id-ID", {
                  maximumFractionDigits: 1,
                })} pohon/ha`
              : layerMode === "productivity"
                ? `${land.productivity.toLocaleString("id-ID", {
                    maximumFractionDigits: 2,
                  })} kg/pohon`
                : `${land.plantCount.toLocaleString("id-ID")} tanaman`

          return (
            <button
              key={land.id}
              type="button"
              className={cn(
                "flex w-full items-center gap-3 rounded-lg border p-2.5 text-left transition-colors",
                selected
                  ? "border-primary/40 bg-primary/8"
                  : "bg-background hover:bg-muted/70"
              )}
              aria-pressed={selected}
              onClick={() => onSelect(land.id)}
            >
              <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Trees className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium">
                  {land.name}
                </span>
                <span className="mt-0.5 block text-[11px] text-muted-foreground">
                  {formatAreaDisplay(land.areaSize)} · {metric}
                </span>
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default function GlobalMap({ lands }: { lands: GlobalMapLand[] }) {
  const [layerMode, setLayerMode] = useState<LayerMode>("default")
  const [selectedLandId, setSelectedLandId] = useState("all")

  const maxProductivity = useMemo(
    () => Math.max(...lands.map((land) => land.productivity), 1),
    [lands]
  )
  const allDensityScale = useMemo(
    () => getDensityScale(lands.flatMap((land) => land.densityCells)),
    [lands]
  )
  const effectiveSelectedLandId =
    selectedLandId !== "all" &&
    lands.some((land) => land.id === selectedLandId)
      ? selectedLandId
      : "all"
  const selectedLand =
    lands.find((land) => land.id === effectiveSelectedLandId) ?? null
  const densityScale = selectedLand
    ? getDensityScale(selectedLand.densityCells)
    : allDensityScale

  function getPolygonColor(land: GlobalMapLand) {
    if (layerMode === "productivity") {
      const ratio = land.productivity / maxProductivity
      return `hsl(35 62% ${74 - ratio * 34}%)`
    }

    return "#24513d"
  }

  return (
    <div className="grid min-h-[520px] lg:h-full lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="relative h-[440px] min-w-0 lg:h-full">
        <MapContainer
          center={[-3.7295, 102.6314]}
          zoom={13}
          scrollWheelZoom={false}
          style={{ height: "100%", width: "100%", zIndex: 1 }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.google.com/intl/en_us/help/terms_maps/">Google</a>'
            url="https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
          />
          <ZoomController lands={lands} selectedLandId={effectiveSelectedLandId} />

          {lands.map((land) => {
            const coords = land.polygonCoordinates
            if (coords.length === 0) return null
            const selected = effectiveSelectedLandId === land.id
            const landDensityScale = getDensityScale(land.densityCells)

            return (
              <Fragment key={land.id}>
                {layerMode === "density" &&
                  land.densityCells.map((cell) => {
                    const level = getDensityLevel(cell.count, landDensityScale)
                    const style = DENSITY_STYLES[level]

                    return (
                      <Rectangle
                        key={`${land.id}-${cell.key}`}
                        bounds={cell.bounds}
                        eventHandlers={{
                          click: () => setSelectedLandId(land.id),
                        }}
                        pathOptions={{
                          color: "#ffffff",
                          fillColor: style.color,
                          fillOpacity: style.fillOpacity,
                          opacity: 0.45,
                          weight: 0.7,
                        }}
                      >
                        <Tooltip sticky opacity={0.95}>
                          <span className="font-medium">{land.name}</span>
                          <span className="ml-1">
                            {style.label.toLowerCase()} ·{" "}
                            {cell.count === 0
                              ? "tidak ada tanaman"
                              : `${cell.count} tanaman`}
                          </span>
                        </Tooltip>
                      </Rectangle>
                    )
                  })}

                <Polygon
                  positions={coords}
                  eventHandlers={{
                    click: () => setSelectedLandId(land.id),
                  }}
                  pathOptions={{
                    color: "#ffffff",
                    fillColor:
                      layerMode === "density"
                        ? "#ffffff"
                        : getPolygonColor(land),
                    fillOpacity:
                      layerMode === "density"
                        ? 0.04
                        : layerMode === "default"
                          ? selected
                            ? 0.45
                            : 0.28
                          : selected
                            ? 0.78
                            : 0.6,
                    opacity: selected ? 1 : 0.72,
                    weight: selected ? 3.5 : 1.5,
                  }}
                >
                  <Tooltip sticky>{land.name}</Tooltip>
                </Polygon>
              </Fragment>
            )
          })}
        </MapContainer>

        {lands.length === 0 && (
          <div className="pointer-events-none absolute inset-0 z-[500] flex items-center justify-center bg-background/70 p-6 backdrop-blur-sm">
            <EmptyState
              icon={MapIcon}
              title="Belum ada lahan aktif"
              description="Tambahkan lahan dari dashboard agar batas dan metriknya tampil di peta global."
              className="max-w-sm bg-background"
            />
          </div>
        )}
      </div>

      <aside className="flex min-h-0 flex-col border-t bg-card lg:border-l lg:border-t-0">
        <div className="border-b p-4">
          <LayerControls
            layerMode={layerMode}
            onLayerChange={setLayerMode}
            densityScale={densityScale}
            maxProductivity={maxProductivity}
          />
        </div>
        <div className="min-h-0 flex-1 space-y-5 p-4 lg:overflow-y-auto">
          {selectedLand ? (
            <LandDetail
              land={selectedLand}
              hasCoordinates={selectedLand.polygonCoordinates.length > 0}
            />
          ) : lands.length > 0 ? (
            <div className="rounded-lg bg-muted/40 p-3 text-sm leading-5 text-muted-foreground">
              Pilih lahan pada peta atau daftar untuk melihat detail dan aksi
              pengelolaannya.
            </div>
          ) : (
            <EmptyState
              icon={Trees}
              title="Tidak ada lahan"
              description="Lahan aktif akan muncul di sini setelah ditambahkan."
              className="py-8"
            />
          )}

          {lands.length > 0 && (
            <LandList
              lands={lands}
              layerMode={layerMode}
              selectedLandId={effectiveSelectedLandId}
              onSelect={setSelectedLandId}
            />
          )}
        </div>
      </aside>
    </div>
  )
}

"use client"
import { useEffect, useState, useMemo } from 'react'
import { MapContainer, TileLayer, Polygon, Popup, useMap } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import { GlobalMapLand } from './global-map-wrapper'
import { Layers, Sprout, Activity, Map as MapIcon } from 'lucide-react'
import { formatAreaDisplay } from "@/lib/definitions"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

// Fix standard Leaflet icon issues in Next.js
delete (L.Icon.Default.prototype as L.Icon.Default & { _getIconUrl?: string })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

const parseCoordinates = (land: GlobalMapLand): [number, number][] => {
  const coordinates = land.coordinates;

  if (
    isRecord(coordinates) &&
    isRecord(coordinates.geometry) &&
    Array.isArray(coordinates.geometry.coordinates) &&
    Array.isArray(coordinates.geometry.coordinates[0])
  ) {
    return coordinates.geometry.coordinates[0].flatMap((point) => {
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

  if (Array.isArray(coordinates)) {
    const points = coordinates.flatMap((point) => {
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
    return points as [number, number][]
  }

  return []
};

// Component to auto-fit map bounds to a specific land or all lands
function ZoomController({ lands, selectedLandId }: { lands: GlobalMapLand[], selectedLandId: string }) {
  const map = useMap();
  useEffect(() => {
    if (lands.length === 0) return;

    if (selectedLandId === 'all') {
      const allCoords: [number, number][] = [];
      lands.forEach(land => {
        allCoords.push(...parseCoordinates(land));
      });
      if (allCoords.length > 0) {
        map.fitBounds(L.latLngBounds(allCoords), { padding: [50, 50] });
      }
    } else {
      const land = lands.find(l => l.id === selectedLandId);
      if (land) {
        const coords = parseCoordinates(land);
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

function LayerPanel({
  lands,
  layerMode,
  selectedLandId,
  onLayerChange,
  onLandChange,
  overlay = false,
}: {
  lands: GlobalMapLand[]
  layerMode: LayerMode
  selectedLandId: string
  onLayerChange: (mode: LayerMode) => void
  onLandChange: (id: string) => void
  overlay?: boolean
}) {
  return (
    <div className={overlay ? "rounded-xl bg-card p-3 shadow-lg ring-1 ring-border" : ""}>
      <div className="mb-3 flex items-center gap-2 border-b pb-3">
        <Layers className="size-4 text-muted-foreground" />
        <h3 className="text-sm font-medium">Tampilan peta</h3>
      </div>
      <div className="flex flex-col gap-1">
        {LAYERS.map((layer) => {
          const Icon = layer.icon
          const active = layerMode === layer.value
          return (
            <Button
              key={layer.value}
              type="button"
              variant={active ? "secondary" : "ghost"}
              size="sm"
              className="w-full justify-start"
              aria-pressed={active}
              onClick={() => onLayerChange(layer.value)}
            >
              <Icon className="size-4" /> {layer.label}
            </Button>
          )
        })}
      </div>
      <div className="mt-3 flex flex-col gap-2 border-t pt-3">
        <label htmlFor="map-land-focus" className="text-xs font-medium text-muted-foreground">
          Fokus lokasi
        </label>
        <Select value={selectedLandId} onValueChange={(value) => onLandChange(value ?? "all")}>
          <SelectTrigger id="map-land-focus" className="w-full">
            <SelectValue>
              {selectedLandId === "all"
                ? "Semua lahan"
                : lands.find((land) => land.id === selectedLandId)?.name}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua lahan</SelectItem>
            {lands.map((land) => (
              <SelectItem key={land.id} value={land.id}>
                {land.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  )
}

export default function GlobalMap({ lands }: { lands: GlobalMapLand[] }) {
  const [layerMode, setLayerMode] = useState<LayerMode>('default');
  const [selectedLandId, setSelectedLandId] = useState<string>('all');

  // Calculate min/max for color scaling
  const maxDensity = useMemo(() => Math.max(...lands.map(l => l.density), 1), [lands]);
  const maxProductivity = useMemo(() => Math.max(...lands.map(l => l.productivity), 1), [lands]);

  const getPolygonColor = (land: GlobalMapLand) => {
    if (layerMode === 'density') {
      const ratio = land.density / maxDensity;
      const lightness = 72 - ratio * 32;
      return `hsl(151 38% ${lightness}%)`;
    }

    if (layerMode === 'productivity') {
      const ratio = land.productivity / maxProductivity;
      const lightness = 74 - ratio * 34;
      return `hsl(35 62% ${lightness}%)`;
    }

    return '#24513d';
  };

  return (
    <div className="flex h-full w-full flex-col">
      <div className="border-b bg-card p-3 md:hidden">
        <LayerPanel
          lands={lands}
          layerMode={layerMode}
          selectedLandId={selectedLandId}
          onLayerChange={setLayerMode}
          onLandChange={setSelectedLandId}
        />
      </div>

      <div className="relative min-h-0 flex-1">
        <div className="absolute right-4 top-4 z-[400] hidden w-56 md:block">
          <LayerPanel
            lands={lands}
            layerMode={layerMode}
            selectedLandId={selectedLandId}
            onLayerChange={setLayerMode}
            onLandChange={setSelectedLandId}
            overlay
          />
        </div>

        {layerMode !== 'default' && (
          <div className="absolute bottom-4 left-4 z-[400] rounded-lg bg-card p-3 text-xs shadow-md ring-1 ring-border sm:bottom-6 sm:left-auto sm:right-4">
            <div className="mb-2 font-medium">
              {layerMode === 'density' ? 'Kepadatan (pohon/ha)' : 'Produktivitas (Kg/pohon)'}
            </div>
            <div className="flex items-center gap-2">
              <span>Rendah</span>
              <div className={`h-2.5 w-24 rounded-full ${layerMode === "density" ? "bg-gradient-to-r from-[hsl(151_38%_72%)] to-[hsl(151_38%_40%)]" : "bg-gradient-to-r from-[hsl(35_62%_74%)] to-[hsl(35_62%_40%)]"}`} />
              <span>Tinggi</span>
            </div>
          </div>
        )}

        <MapContainer
          center={[-3.7295, 102.6314]}
          zoom={13}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%', zIndex: 10 }}
        >
        <TileLayer
          attribution='&copy; <a href="https://www.google.com/intl/en_us/help/terms_maps/">Google</a>'
          url="https://mt1.google.com/vt/lyrs=s&x={x}&y={y}&z={z}"
        />
        <ZoomController lands={lands} selectedLandId={selectedLandId} />

        {lands.map((land) => {
          const polyCoords = parseCoordinates(land);
          if (!polyCoords || polyCoords.length === 0) return null;

          const color = getPolygonColor(land);

          return (
            <Polygon
              key={land.id}
              positions={polyCoords}
              pathOptions={{
                color: '#ffffff',
                fillColor: color,
                fillOpacity: layerMode === 'default' ? 0.5 : 0.8,
                weight: 2
              }}
            >
              <Popup>
                <div className="min-w-[150px]">
                  <h3 className="mb-2 border-b pb-2 text-base font-semibold">{land.name}</h3>
                  <div className="flex flex-col gap-1 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Luas:</span>
                      <span className="font-medium">{formatAreaDisplay(land.areaSize)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Pohon:</span>
                      <span className="font-medium">{land.plantCount}</span>
                    </div>
                    <div className="flex justify-between mt-1 pt-1 border-t">
                      <span className="text-xs text-muted-foreground">Kepadatan:</span>
                      <span className="font-medium">{land.density.toFixed(1)} <span className="text-xs font-normal">pohon/ha</span></span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-muted-foreground">Produktivitas:</span>
                      <span className="font-medium">{land.productivity.toFixed(2)} <span className="text-xs font-normal">Kg/pohon</span></span>
                    </div>
                  </div>
                </div>
              </Popup>
            </Polygon>
          );
        })}
      </MapContainer>
      </div>
    </div>
  );
}

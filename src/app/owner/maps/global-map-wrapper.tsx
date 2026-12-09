"use client"
import dynamic from 'next/dynamic';
import type { DensityCell } from "@/lib/plant-density";

export interface GlobalMapLand {
  id: string;
  name: string;
  image: string | null;
  mandorName: string;
  polygonCoordinates: [number, number][];
  densityCells: DensityCell[];
  areaSize: number;
  plantCount: number;
  totalPlantCount: number;
  density: number; 
  totalProduction: number;
  productivity: number;
  taskCount: number;
  harvestCount: number;
  treatmentLogCount: number;
  documentationCount: number;
}

const GlobalMap = dynamic(() => import('./global-map'), {
  ssr: false,
  loading: () => <div className="flex h-full w-full items-center justify-center rounded-xl bg-muted">Memuat peta...</div>
});

export default function GlobalMapWrapper({ lands }: { lands: GlobalMapLand[] }) {
  return (
    <div className="relative min-h-[520px] w-full overflow-hidden rounded-xl bg-card ring-1 ring-border lg:h-[min(76svh,760px)]">
      <GlobalMap lands={lands} />
    </div>
  );
}

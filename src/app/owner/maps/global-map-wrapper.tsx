"use client"
import dynamic from 'next/dynamic';

export interface GlobalMapLand {
  id: string;
  name: string;
  coordinates: unknown;
  areaSize: number;
  plantCount: number;
  density: number; 
  totalProduction: number;
  productivity: number; 
}

const GlobalMap = dynamic(() => import('./global-map'), {
  ssr: false,
  loading: () => <div className="flex h-full w-full items-center justify-center rounded-xl bg-muted">Memuat peta...</div>
});

export default function GlobalMapWrapper({ lands }: { lands: GlobalMapLand[] }) {
  return (
    <div className="relative h-[min(70svh,720px)] min-h-[440px] w-full overflow-hidden rounded-xl bg-card ring-1 ring-border">
      <GlobalMap lands={lands} />
    </div>
  );
}

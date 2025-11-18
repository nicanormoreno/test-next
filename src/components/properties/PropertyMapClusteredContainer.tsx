'use client';

import dynamic from 'next/dynamic';
import { MapCluster, MapMarker } from '@/types/api';
import { Loader2 } from 'lucide-react';

// Dynamically import the map component to avoid SSR issues
const PropertyMapClustered = dynamic(
  () => import('./PropertyMapClustered').then((mod) => mod.PropertyMapClustered),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full flex items-center justify-center bg-gray-100 rounded-lg">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    ),
  }
);

interface PropertyMapClusteredContainerProps {
  clusters: MapCluster[];
  markers: MapMarker[];
  onMarkerClick?: (marker: MapMarker) => void;
  onClusterClick?: (cluster: MapCluster) => void;
  onMapMove?: (bounds: { north: number; south: number; east: number; west: number }, zoom: number) => void;
  onMarkerHover?: (marker: MapMarker) => void;
  onMarkerLeave?: () => void;
  className?: string;
}

export function PropertyMapClusteredContainer(props: PropertyMapClusteredContainerProps) {
  return <PropertyMapClustered {...props} />;
}


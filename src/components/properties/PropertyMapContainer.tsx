'use client';

import dynamic from 'next/dynamic';
import { Property } from '@/types/api';
import { Skeleton } from '@/components/ui/skeleton';

// Dynamically import the map component to avoid SSR issues with Leaflet
const PropertyMap = dynamic(
  () => import('./PropertyMap').then((mod) => mod.PropertyMap),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[400px] rounded-lg overflow-hidden">
        <Skeleton className="w-full h-full" />
      </div>
    ),
  }
);

interface PropertyMapContainerProps {
  properties: Property[];
  onPropertySelect?: (property: Property) => void;
  onLocationChange?: (lat: number, lng: number, radius: number) => void;
  center?: [number, number];
  zoom?: number;
  className?: string;
}

export function PropertyMapContainer(props: PropertyMapContainerProps) {
  return <PropertyMap {...props} />;
}


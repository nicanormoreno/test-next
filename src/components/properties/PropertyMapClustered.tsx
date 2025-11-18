'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapCluster, MapMarker } from '@/types/api';
import 'leaflet/dist/leaflet.css';

// Fix Leaflet default icon issues with Next.js
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

interface PropertyMapClusteredProps {
  clusters: MapCluster[];
  markers: MapMarker[];
  onMarkerClick?: (marker: MapMarker) => void;
  onClusterClick?: (cluster: MapCluster) => void;
  onMapMove?: (bounds: { north: number; south: number; east: number; west: number }, zoom: number) => void;
  onMarkerHover?: (marker: MapMarker) => void;
  onMarkerLeave?: () => void;
  className?: string;
}

export function PropertyMapClustered({
  clusters,
  markers,
  onMarkerClick,
  onClusterClick,
  onMapMove,
  onMarkerHover,
  onMarkerLeave,
  className = 'h-[600px] w-full',
}: PropertyMapClusteredProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  // Initialize map (only once)
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Default view: Global view
    const map = L.map(mapContainerRef.current).setView([20, 0], 2);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;
    layerGroupRef.current = L.layerGroup().addTo(map);

    // Handle map move events
    if (onMapMove) {
      map.on('moveend', () => {
        const bounds = map.getBounds();
        const currentZoom = map.getZoom();
        onMapMove(
          {
            north: bounds.getNorth(),
            south: bounds.getSouth(),
            east: bounds.getEast(),
            west: bounds.getWest(),
          },
          currentZoom
        );
      });
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Only initialize once

  // Update markers and clusters
  useEffect(() => {
    if (!mapRef.current || !layerGroupRef.current) return;

    // Clear existing markers
    layerGroupRef.current.clearLayers();

    // Add clusters
    clusters.forEach((cluster) => {
      const clusterIcon = L.divIcon({
        html: `
          <div style="
            width: ${Math.max(40, 30 + cluster.count * 2)}px;
            height: ${Math.max(40, 30 + cluster.count * 2)}px;
            background: linear-gradient(135deg, #4285F4 0%, #1967D2 100%);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 14px;
            border: 3px solid white;
            box-shadow: 0 4px 8px rgba(0,0,0,0.3);
            cursor: pointer;
          ">
            ${cluster.count}
          </div>
        `,
        className: 'custom-cluster-icon',
        iconSize: [Math.max(40, 30 + cluster.count * 2), Math.max(40, 30 + cluster.count * 2)],
        iconAnchor: [Math.max(20, 15 + cluster.count), Math.max(20, 15 + cluster.count)],
      });

      const marker = L.marker([cluster.center.latitude, cluster.center.longitude], {
        icon: clusterIcon,
      });

      marker.bindPopup(`
        <div style="padding: 8px;">
          <div style="font-weight: bold; font-size: 16px; margin-bottom: 8px;">
            ${cluster.count} ${cluster.count === 1 ? 'Property' : 'Properties'}
          </div>
          <div style="margin-bottom: 4px;">
            <strong>Price Range:</strong><br/>
            $${cluster.price_range.min.toFixed(2)} - $${cluster.price_range.max.toFixed(2)}
          </div>
          <div style="margin-bottom: 4px;">
            <strong>Average:</strong> $${cluster.price_range.avg.toFixed(2)}/night
          </div>
          <div style="font-size: 11px; color: #666; margin-top: 8px;">
            Click to zoom in
          </div>
        </div>
      `);

      marker.on('click', () => {
        if (onClusterClick) {
          onClusterClick(cluster);
        } else if (mapRef.current) {
          // Default behavior: zoom to cluster bounds
          const bounds = L.latLngBounds(
            [cluster.bounds.south, cluster.bounds.west],
            [cluster.bounds.north, cluster.bounds.east]
          );
          mapRef.current.fitBounds(bounds, { padding: [50, 50] });
        }
      });

      layerGroupRef.current?.addLayer(marker);
    });

    // Add individual property markers
    markers.forEach((property) => {
      const markerIcon = L.divIcon({
        html: `
          <div style="
            background: linear-gradient(135deg, #EA4335 0%, #C5221F 100%);
            color: white;
            padding: 6px 12px;
            border-radius: 20px;
            font-weight: bold;
            font-size: 13px;
            white-space: nowrap;
            border: 2px solid white;
            box-shadow: 0 3px 6px rgba(0,0,0,0.3);
            cursor: pointer;
          ">
            $${property.price}
          </div>
        `,
        className: 'custom-property-icon',
        iconSize: [80, 30],
        iconAnchor: [40, 15],
      });

      const marker = L.marker([property.position.latitude, property.position.longitude], {
        icon: markerIcon,
      });

      marker.bindPopup(`
        <div style="width: 250px;">
          ${property.image ? `
            <img 
              src="${property.image}" 
              alt="${property.name}"
              style="width: 100%; height: 150px; object-fit: cover; border-radius: 8px; margin-bottom: 8px;"
            />
          ` : ''}
          <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold;">
            ${property.name}
          </h3>
          <div style="color: #666; font-size: 13px; margin-bottom: 8px;">
            📍 ${property.city}, ${property.country}
          </div>
          <div style="margin-bottom: 8px;">
            <span style="font-size: 18px; font-weight: bold; color: #EA4335;">
              $${property.price} ${property.currency}
            </span>
            <span style="color: #666; font-size: 13px;">/night</span>
          </div>
          <div style="font-size: 13px; color: #666; margin-bottom: 8px;">
            🛏️ ${property.bedrooms} bed${property.bedrooms !== 1 ? 's' : ''} • 
            🚿 ${property.bathrooms} bath${property.bathrooms !== 1 ? 's' : ''}
          </div>
          <div style="margin-top: 12px;">
            <a 
              href="/properties/${property.id}" 
              style="
                display: inline-block;
                background: linear-gradient(135deg, #4285F4 0%, #1967D2 100%);
                color: white;
                padding: 8px 16px;
                border-radius: 6px;
                text-decoration: none;
                font-weight: 500;
                font-size: 13px;
              "
            >
              View Details →
            </a>
          </div>
        </div>
      `);

      marker.on('click', () => {
        if (onMarkerClick) {
          onMarkerClick(property);
        }
      });

      marker.on('mouseover', () => {
        if (onMarkerHover) {
          onMarkerHover(property);
        }
      });

      marker.on('mouseout', () => {
        if (onMarkerLeave) {
          onMarkerLeave();
        }
      });

      layerGroupRef.current?.addLayer(marker);
    });
  }, [clusters, markers, onMarkerClick, onClusterClick, onMarkerHover, onMarkerLeave]);

  return (
    <div 
      ref={mapContainerRef} 
      className={className}
      style={{ minHeight: '400px', height: '100%', width: '100%' }}
    />
  );
}


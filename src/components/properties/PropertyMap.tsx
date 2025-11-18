'use client';

import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Property } from '@/types/api';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MapPin, Loader2 } from 'lucide-react';

// Fix for default marker icons in Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

interface PropertyMapProps {
  properties: Property[];
  onPropertySelect?: (property: Property) => void;
  onLocationChange?: (lat: number, lng: number, radius: number) => void;
  center?: [number, number];
  zoom?: number;
  className?: string;
}

export function PropertyMap({
  properties,
  onPropertySelect,
  onLocationChange,
  center = [25.7617, -80.1918], // Default: Miami
  zoom = 12,
  className = '',
}: PropertyMapProps) {
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const markersRef = useRef<L.Marker[]>([]);
  const userLocationMarkerRef = useRef<L.Marker | null>(null);
  const searchCircleRef = useRef<L.Circle | null>(null);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    // Create map
    const map = L.map(mapContainerRef.current).setView(center, zoom);

    // Add tile layer (OpenStreetMap)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }
    };
  }, []);

  // Update markers when properties change
  useEffect(() => {
    if (!mapRef.current) return;

    // Clear existing markers
    markersRef.current.forEach((marker) => marker.remove());
    markersRef.current = [];

    // Add new markers
    properties.forEach((property) => {
      const marker = L.marker([property.latitude, property.longitude])
        .addTo(mapRef.current!);

      // Create popup content
      const popupContent = `
        <div class="property-popup">
          <h3 class="font-semibold text-base mb-1">${property.name}</h3>
          <p class="text-sm text-gray-600 mb-2">${property.city}, ${property.country}</p>
          <p class="text-lg font-bold text-blue-600">$${property.base_price_per_night}/night</p>
          <p class="text-xs text-gray-500 mt-1">${property.bedrooms} bed · ${property.bathrooms} bath</p>
        </div>
      `;

      marker.bindPopup(popupContent);

      // Handle marker click
      marker.on('click', () => {
        if (onPropertySelect) {
          onPropertySelect(property);
        }
      });

      markersRef.current.push(marker);
    });

    // Fit bounds to show all markers if there are any
    if (properties.length > 0) {
      const bounds = L.latLngBounds(
        properties.map((p) => [p.latitude, p.longitude])
      );
      mapRef.current.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [properties, onPropertySelect]);

  // Get user's current location
  const getUserLocation = () => {
    if (!mapRef.current) return;

    setIsLoadingLocation(true);

    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          
          // Remove previous user location marker
          if (userLocationMarkerRef.current) {
            userLocationMarkerRef.current.remove();
          }

          // Create custom icon for user location
          const userIcon = L.divIcon({
            className: 'user-location-marker',
            html: '<div style="background: #3b82f6; width: 20px; height: 20px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.3);"></div>',
            iconSize: [20, 20],
            iconAnchor: [10, 10],
          });

          // Add user location marker
          const userMarker = L.marker([latitude, longitude], {
            icon: userIcon,
          }).addTo(mapRef.current!);

          userMarker.bindPopup('Your Location').openPopup();
          userLocationMarkerRef.current = userMarker;

          // Center map on user location
          mapRef.current!.setView([latitude, longitude], 13);

          // Add search radius circle (10km)
          if (searchCircleRef.current) {
            searchCircleRef.current.remove();
          }

          const circle = L.circle([latitude, longitude], {
            color: '#3b82f6',
            fillColor: '#3b82f6',
            fillOpacity: 0.1,
            radius: 10000, // 10km in meters
          }).addTo(mapRef.current!);

          searchCircleRef.current = circle;

          // Notify parent component
          if (onLocationChange) {
            onLocationChange(latitude, longitude, 10);
          }

          setIsLoadingLocation(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to get your location. Please enable location services.');
          setIsLoadingLocation(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0,
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
      setIsLoadingLocation(false);
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div
        ref={mapContainerRef}
        className="w-full h-full rounded-lg overflow-hidden"
        style={{ minHeight: '400px' }}
      />
      
      {/* Location button */}
      <Button
        onClick={getUserLocation}
        disabled={isLoadingLocation}
        className="absolute top-4 right-4 z-[1000] shadow-lg"
        size="sm"
      >
        {isLoadingLocation ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
        ) : (
          <MapPin className="w-4 h-4 mr-2" />
        )}
        {isLoadingLocation ? 'Getting location...' : 'Use My Location'}
      </Button>

      {/* Properties count badge */}
      {properties.length > 0 && (
        <div className="absolute bottom-4 left-4 z-[1000] bg-white px-3 py-2 rounded-lg shadow-lg text-sm font-medium">
          {properties.length} {properties.length === 1 ? 'property' : 'properties'} shown
        </div>
      )}
    </div>
  );
}


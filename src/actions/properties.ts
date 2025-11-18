'use server';

import {
  Property,
  PropertyDetail,
  PropertyFilters,
  PropertiesListResponse,
  SearchByLocationResponse,
  AvailabilityResponse,
  PriceCalculation,
  MapViewResponse,
  MapViewFilters,
} from '@/types/api';
import { APIClient, buildQueryString } from '@/lib/api-client';

/**
 * Fetch properties with optional filters
 */
export async function getProperties(
  filters: PropertyFilters = {}
): Promise<PropertiesListResponse> {
  const queryString = buildQueryString(filters);
  return APIClient.get<PropertiesListResponse>(`/properties/${queryString}`);
}

/**
 * Get a single property by ID
 */
export async function getPropertyById(id: number): Promise<PropertyDetail> {
  return APIClient.get<PropertyDetail>(`/properties/${id}/`);
}

/**
 * Search properties by location (geolocation)
 */
export async function searchPropertiesByLocation(
  latitude: number,
  longitude: number,
  radiusKm: number = 10,
  additionalFilters: Omit<PropertyFilters, 'latitude' | 'longitude' | 'radius_km'> = {}
): Promise<SearchByLocationResponse> {
  const queryString = buildQueryString({
    latitude,
    longitude,
    radius_km: radiusKm,
    ...additionalFilters,
  });
  return APIClient.get<SearchByLocationResponse>(
    `/properties/search-by-location/${queryString}`
  );
}

/**
 * Get property availability calendar
 */
export async function getPropertyAvailability(
  propertyId: number,
  startDate: string,
  endDate: string
): Promise<AvailabilityResponse> {
  const queryString = buildQueryString({
    start_date: startDate,
    end_date: endDate,
  });
  return APIClient.get<AvailabilityResponse>(
    `/properties/${propertyId}/availability/${queryString}`
  );
}

/**
 * Calculate price for a date range
 */
export async function calculatePrice(
  propertyId: number,
  checkIn: string,
  checkOut: string
): Promise<PriceCalculation> {
  return APIClient.post<PriceCalculation>('/properties/calculate-price/', {
    property_id: propertyId,
    check_in: checkIn,
    check_out: checkOut,
  });
}

/**
 * Get map view with clustering (optimized for map display)
 */
export async function getMapView(
  filters: MapViewFilters
): Promise<MapViewResponse> {
  const queryString = buildQueryString(filters);
  return APIClient.get<MapViewResponse>(`/properties/map-view/${queryString}`);
}


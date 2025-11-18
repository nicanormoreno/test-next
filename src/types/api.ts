// User Types
export interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginResponse {
  user: User;
  access_token: string;
  refresh_token: string;
}

// Property Types
export type PropertyType = 'apartment' | 'house' | 'villa' | 'condo' | 'studio' | 'other';

export interface PropertyImage {
  id: number;
  image_url: string;
  is_primary: boolean;
}

export interface PricingInfo {
  property_id: number;
  check_in: string;
  check_out: string;
  num_nights: number;
  total_price: string;
  average_per_night: string;
}

export interface DailyPrice {
  date: string;
  base_price: string;
  multiplier: string;
  price: string;
}

export interface Property {
  id: number;
  name: string;
  description: string | null;
  property_type: PropertyType;
  address: string;
  city: string;
  country: string;
  latitude: number;
  longitude: number;
  bedrooms: number;
  bathrooms: number;
  max_guests: number;
  base_price_per_night: string;
  currency: string;
  created_at: string;
  updated_at: string;
  images: PropertyImage[];
  primary_image: PropertyImage | null;
  amenities: string[];
  distance_km?: number;
  pricing?: PricingInfo;
}

export interface PricingRule {
  id: number;
  start_date: string;
  end_date: string;
  price_multiplier: string;
}

export interface PropertyDetail extends Property {
  pricing_rules: PricingRule[];
}

export interface CalendarDay {
  date: string;
  available: boolean;
  price: string;
  base_price: string;
  multiplier: string;
  currency: string;
}

export interface BlockedPeriod {
  check_in: string;
  check_out: string;
  status: string;
}

export interface AvailabilityResponse {
  property_id: number;
  property_name: string;
  start_date: string;
  end_date: string;
  calendar: CalendarDay[];
  blocked_periods: BlockedPeriod[];
}

export interface PriceCalculation {
  property_id: number;
  check_in: string;
  check_out: string;
  num_nights: number;
  base_price_per_night: string;
  currency: string;
  daily_prices: DailyPrice[];
  total_price: string;
  average_per_night: string;
}

// Booking Types
export type BookingStatus = 'pending' | 'confirmed' | 'cancelled' | 'completed';

export interface Booking {
  id: number;
  property_id: number;
  check_in: string;
  check_out: string;
  num_nights: number;
  guest_name: string;
  guest_email: string;
  total_price: string;
  status: BookingStatus;
  created_at: string;
}

export interface BookingWithProperty extends Booking {
  property: {
    id: number;
    name: string;
    city: string;
    country: string;
  };
}

export interface CreateBookingRequest {
  property_id: number;
  check_in: string;
  check_out: string;
  guest_name: string;
  guest_email: string;
}

// API Response Types
export interface APIResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface APIError {
  success: false;
  error: {
    code: string;
    message: string;
    details: Record<string, any>;
  };
}

export interface Pagination {
  page: number;
  page_size: number;
  total_pages: number;
  total_items: number;
  has_next: boolean;
  has_previous: boolean;
}

export interface PaginatedResponse<T> {
  items: T;
  pagination: Pagination;
}

export interface PropertiesListResponse {
  properties: Property[];
  pagination: Pagination;
}

export interface SearchByLocationResponse {
  properties: Property[];
  search_center: {
    latitude: number;
    longitude: number;
    radius_km: number;
  };
  pagination: Pagination;
}

// Map View Types
export interface MapCluster {
  type: 'cluster';
  count: number;
  center: {
    latitude: number;
    longitude: number;
  };
  bounds: {
    north: number;
    south: number;
    east: number;
    west: number;
  };
  price_range: {
    min: number;
    max: number;
    avg: number;
  };
  property_types: Record<PropertyType, number>;
  property_ids: number[];
}

export interface MapMarker {
  type: 'marker';
  id: number;
  name: string;
  position: {
    latitude: number;
    longitude: number;
  };
  property_type: PropertyType;
  price: string;
  currency: string;
  bedrooms: number;
  bathrooms: number;
  city: string;
  country: string;
  image?: string;
}

export interface MapViewResponse {
  clusters: MapCluster[];
  markers: MapMarker[];
  total_properties: number;
  zoom_level: number;
  bounds_applied: boolean;
}

export interface MapViewFilters extends Omit<PropertyFilters, 'page' | 'page_size'> {
  zoom: number;
  north?: number;
  south?: number;
  east?: number;
  west?: number;
}

// Filter Types
export interface PropertyFilters {
  property_type?: PropertyType;
  city?: string;
  country?: string;
  min_price?: number;
  max_price?: number;
  bedrooms?: number;
  min_bedrooms?: number;
  bathrooms?: number;
  min_bathrooms?: number;
  max_guests?: number;
  amenities?: string[];
  latitude?: number;
  longitude?: number;
  radius_km?: number;
  check_in?: string;
  check_out?: string;
  page?: number;
  page_size?: number;
}


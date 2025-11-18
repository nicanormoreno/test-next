'use server';

import {
  Booking,
  BookingWithProperty,
  CreateBookingRequest,
  PaginatedResponse,
} from '@/types/api';
import { APIClient, buildQueryString } from '@/lib/api-client';

interface BookingListResponse {
  bookings: BookingWithProperty[];
  pagination: {
    page: number;
    page_size: number;
    total_pages: number;
    total_items: number;
    has_next: boolean;
    has_previous: boolean;
  };
}

/**
 * Create a new booking
 */
export async function createBooking(
  bookingData: CreateBookingRequest
): Promise<{ booking: Booking; pricing_breakdown: any }> {
  return APIClient.post('/bookings/', bookingData);
}

/**
 * Get all bookings with optional filters
 */
export async function getBookings(filters: {
  property_id?: number;
  status?: string;
  guest_email?: string;
  page?: number;
  page_size?: number;
} = {}): Promise<BookingListResponse> {
  const queryString = buildQueryString(filters);
  return APIClient.get<BookingListResponse>(`/bookings/${queryString}`);
}

/**
 * Get a single booking by ID
 */
export async function getBookingById(id: number): Promise<Booking> {
  return APIClient.get<Booking>(`/bookings/${id}/`);
}

/**
 * Cancel a booking
 */
export async function cancelBooking(id: number): Promise<Booking> {
  return APIClient.post<Booking>(`/bookings/${id}/cancel/`);
}

/**
 * Update a booking
 */
export async function updateBooking(
  id: number,
  data: Partial<CreateBookingRequest>
): Promise<Booking> {
  return APIClient.patch<Booking>(`/bookings/${id}/`, data);
}


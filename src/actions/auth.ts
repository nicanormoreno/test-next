'use server';

import { User, LoginResponse } from '@/types/api';
import { APIClient } from '@/lib/api-client';

/**
 * Register a new user
 */
export async function registerUser(data: {
  email: string;
  password: string;
  first_name: string;
  last_name: string;
}): Promise<User> {
  return APIClient.post<User>('/users/', data);
}

/**
 * Login user
 */
export async function loginUser(data: {
  email: string;
  password: string;
}): Promise<LoginResponse> {
  const response = await APIClient.post<LoginResponse>('/auth/login/', data);
  // Store tokens on client side
  return response;
}

/**
 * Refresh access token
 */
export async function refreshAccessToken(refreshToken: string): Promise<{ access_token: string }> {
  return APIClient.post<{ access_token: string }>('/auth/refresh/', {
    refresh_token: refreshToken,
  });
}

/**
 * Get user profile
 */
export async function getUserProfile(userId: number): Promise<User> {
  return APIClient.get<User>(`/users/${userId}/`, { requiresAuth: true });
}

/**
 * Update user profile
 */
export async function updateUserProfile(
  userId: number,
  data: Partial<Pick<User, 'first_name' | 'last_name' | 'email'>>
): Promise<User> {
  return APIClient.patch<User>(`/users/${userId}/`, data, { requiresAuth: true });
}


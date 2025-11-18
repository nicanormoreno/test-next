import { APIResponse, APIError } from '@/types/api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export class APIClientError extends Error {
  constructor(
    public code: string,
    message: string,
    public details?: Record<string, any>,
    public status?: number
  ) {
    super(message);
    this.name = 'APIClientError';
  }
}

interface RequestOptions extends RequestInit {
  requiresAuth?: boolean;
}

/**
 * API Client utility for making requests to the Django backend
 * Handles authentication, error handling, and response parsing
 */
export class APIClient {
  private static accessToken: string | null = null;

  /**
   * Set the access token for authenticated requests
   */
  static setAccessToken(token: string | null) {
    this.accessToken = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('access_token', token);
      } else {
        localStorage.removeItem('access_token');
      }
    }
  }

  /**
   * Get the current access token
   */
  static getAccessToken(): string | null {
    if (this.accessToken) return this.accessToken;
    if (typeof window !== 'undefined') {
      return localStorage.getItem('access_token');
    }
    return null;
  }

  /**
   * Make an API request
   */
  static async request<T>(
    endpoint: string,
    options: RequestOptions = {}
  ): Promise<T> {
    const { requiresAuth = false, headers = {}, ...fetchOptions } = options;

    const url = `${API_BASE_URL}${endpoint}`;

    const requestHeaders: HeadersInit = {
      'Content-Type': 'application/json',
      ...headers,
    };

    // Add auth header if required
    if (requiresAuth) {
      const token = this.getAccessToken();
      if (token) {
        requestHeaders['Authorization'] = `Bearer ${token}`;
      }
    }

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        headers: requestHeaders,
      });

      // Parse response
      const data: APIResponse<T> | APIError = await response.json();

      // Check if response is an error
      if (!data.success) {
        const error = data as APIError;
        
        // Handle rate limiting with a more specific message
        if (response.status === 429) {
          throw new APIClientError(
            'RATE_LIMIT_EXCEEDED',
            'Too many requests. Please wait a moment and try again.',
            error.error.details,
            response.status
          );
        }
        
        throw new APIClientError(
          error.error.code,
          error.error.message,
          error.error.details,
          response.status
        );
      }

      // Return the data
      return (data as APIResponse<T>).data;
    } catch (error) {
      // Re-throw APIClientError
      if (error instanceof APIClientError) {
        throw error;
      }

      // Handle network errors
      if (error instanceof TypeError) {
        throw new APIClientError(
          'NETWORK_ERROR',
          'Failed to connect to the server. Please check your internet connection.',
          { originalError: error.message }
        );
      }

      // Handle other errors
      throw new APIClientError(
        'UNKNOWN_ERROR',
        'An unexpected error occurred',
        { originalError: String(error) }
      );
    }
  }

  /**
   * GET request
   */
  static async get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  /**
   * POST request
   */
  static async post<T>(
    endpoint: string,
    body?: any,
    options?: RequestOptions
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  /**
   * PATCH request
   */
  static async patch<T>(
    endpoint: string,
    body?: any,
    options?: RequestOptions
  ): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  /**
   * DELETE request
   */
  static async delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

/**
 * Build query string from object
 */
export function buildQueryString(params: Record<string, any>): string {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      if (Array.isArray(value)) {
        searchParams.append(key, value.join(','));
      } else {
        searchParams.append(key, String(value));
      }
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
}


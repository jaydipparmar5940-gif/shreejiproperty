/**
 * API Service for Shreeji Property
 * Handles all communication with the backend server
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  errors?: string[];
}

class ApiService {
  private baseUrl: string;

  constructor() {
    this.baseUrl = API_BASE_URL;
    // Log API URL in development for debugging
    if (import.meta.env.DEV) {
      console.log('🔗 API Base URL:', this.baseUrl);
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      // Check if response is ok before parsing JSON
      if (!response.ok) {
        // Try to parse error response
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          // If JSON parsing fails, return status-based error
          let errorMessage = 'Request failed';
          if (response.status === 401) {
            errorMessage = 'Unauthorized. Please check your credentials.';
          } else if (response.status === 403) {
            errorMessage = 'Access denied. You do not have permission.';
          } else if (response.status === 404) {
            errorMessage = 'Service not found. Please contact support.';
          } else if (response.status === 429) {
            errorMessage = 'Too many requests. Please try again later.';
          } else if (response.status >= 500) {
            errorMessage = 'Server error. Please try again later.';
          }
          
          return {
            success: false,
            message: errorMessage,
          };
        }
        
        return {
          success: false,
          message: errorData.message || 'Request failed',
          errors: errorData.errors,
        };
      }

      const data = await response.json();

      return {
        success: true,
        data,
      };
    } catch (error: any) {
      // Don't log here - let the calling component handle logging
      // Provide specific error messages based on error type
      let errorMessage = 'Network error. Please check your connection.';
      
      if (error instanceof TypeError && error.message.includes('fetch')) {
        errorMessage = 'Unable to reach the server. Please check your internet connection.';
      } else if (error.name === 'NetworkError') {
        errorMessage = 'Network error. Please check your connection and try again.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      return {
        success: false,
        message: errorMessage,
      };
    }
  }

  // OTP Services
  async sendOTP(phone: string) {
    return this.request<{ expiresIn: number; otp?: string }>('/listings/send-otp', {
      method: 'POST',
      body: JSON.stringify({ phone }),
    });
  }

  async verifyOTP(phone: string, otp: string) {
    return this.request<{ verificationToken: string }>('/listings/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ phone, otp }),
    });
  }

  // Document Upload
  async uploadDocument(
    file: File,
    docType: string,
    listingId?: string,
    verificationToken?: string
  ) {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('docType', docType);
    if (listingId) formData.append('listingId', listingId);
    if (verificationToken) formData.append('verificationToken', verificationToken);

    try {
      const response = await fetch(`${this.baseUrl}/listings/upload-document`, {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();
      return {
        success: response.ok,
        data: data.document,
        message: data.message,
        errors: data.errors,
      };
    } catch (error) {
      // Don't log here - let the calling component handle logging
      return {
        success: false,
        message: 'Upload failed. Please try again.',
      };
    }
  }

  // Property Listing
  async createListing(listingData: PropertyListingData) {
    return this.request<{ id: string; listingId: string }>('/listings', {
      method: 'POST',
      body: JSON.stringify(listingData),
    });
  }

  async getListings(params: ListingQueryParams = {}) {
    const queryString = new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString();

    return this.request<{
      listings: PropertyListing[];
      pagination: PaginationInfo;
    }>(`/listings?${queryString}`);
  }

  async getListing(id: string) {
    return this.request<{ listing: PropertyListing }>(`/listings/${id}`);
  }

  async getNearbyListings(lat: number, lng: number, maxDistance = 10) {
    return this.request<{ listings: PropertyListing[] }>(
      `/listings/nearby/${lat}/${lng}?maxDistance=${maxDistance}`
    );
  }

  async submitInquiry(listingId: string, inquiryData: InquiryData) {
    return this.request<{ message: string }>(`/listings/${listingId}/inquiry`, {
      method: 'POST',
      body: JSON.stringify(inquiryData),
    });
  }

  // Authentication Methods
  async adminLogin(email: string, password: string) {
    return this.request<{ token: string; refreshToken: string; admin: any }>('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  }

  async adminRegister(name: string, email: string, password: string, phone?: string) {
    return this.request<{ admin: any }>('/admin/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, phone }),
    });
  }

  async getAdminProfile() {
    const token = localStorage.getItem('adminToken');
    return this.request<{ admin: any }>('/admin/me', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async getDashboardStats() {
    const token = localStorage.getItem('adminToken');
    return this.request<{ stats: any }>('/admin/dashboard', {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  // Admin Property Management
  async adminGetListings(params: ListingQueryParams = {}) {
    const token = localStorage.getItem('adminToken');
    const queryString = new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString();

    return this.request<{
      listings: PropertyListing[];
      pagination: PaginationInfo;
    }>(`/listings?${queryString}`, {
      method: 'GET',
      headers: token ? {
        Authorization: `Bearer ${token}`,
      } : {},
    });
  }

  async adminGetListing(id: string) {
    const token = localStorage.getItem('adminToken');
    return this.request<{ listing: PropertyListing }>(`/listings/${id}`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async adminUpdateListing(id: string, updates: Partial<PropertyListingData>) {
    const token = localStorage.getItem('adminToken');
    return this.request<{ listing: PropertyListing }>(`/listings/${id}`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(updates),
    });
  }

  async adminDeleteListing(id: string) {
    const token = localStorage.getItem('adminToken');
    return this.request<{ message: string }>(`/admin/listings/${id}`, {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  }

  async adminVerifyListing(id: string, status: string, notes?: string) {
    const token = localStorage.getItem('adminToken');
    return this.request<{ listing: PropertyListing }>(`/admin/listings/${id}/verify`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status, notes }),
    });
  }

  async adminFeatureListing(id: string, featured: boolean, priority?: number) {
    const token = localStorage.getItem('adminToken');
    return this.request<{ listing: PropertyListing }>(`/admin/listings/${id}/feature`, {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ featured, priority }),
    });
  }
}

// Types
export interface PropertyListingData {
  propertyType: string;
  location: {
    village?: string;
    area?: string;
    taluka?: string;
    district?: string;
    surveyNumber?: string;
  };
  geoLocation?: {
    lat: number;
    lng: number;
    address?: string;
  };
  area: {
    value: number;
    unit: string;
  };
  pricing?: {
    amount: number;
    unit: string;
    isNegotiable?: boolean;
  };
  description?: string;
  features?: string[];
  ownership?: {
    type: string;
  };
  availability?: {
    status: string;
  };
  contact: {
    name: string;
    phone: string;
    email?: string;
  };
  documents?: DocumentInfo[];
  verificationToken?: string;
}

export interface DocumentInfo {
  type: string;
  originalName: string;
  storedName: string;
  url: string;
  mimeType: string;
  size: number;
  hash: string;
}

export interface PropertyListing {
  _id: string;
  listingId: string;
  propertyType: string;
  title?: string;
  description?: string;
  location: {
    village?: string;
    area?: string;
    taluka?: string;
    district?: string;
    state?: string;
    surveyNumber?: string;
  };
  geoLocation?: {
    type: string;
    coordinates: [number, number];
    address?: string;
  };
  area: {
    value: number;
    unit: string;
    normalizedSqm?: number;
  };
  pricing?: {
    amount: number;
    unit: string;
    isNegotiable?: boolean;
  };
  features?: string[];
  status: string;
  verification: {
    status: string;
  };
  analytics?: {
    views: number;
    inquiries: number;
  };
  featured?: {
    isFeatured: boolean;
    priority: number;
  };
  createdAt: string;
  updatedAt: string;
  formattedPrice?: string;
  listingAge?: string;
}

export interface ListingQueryParams {
  page?: number;
  limit?: number;
  propertyType?: string;
  district?: string;
  taluka?: string;
  minArea?: number;
  maxArea?: number;
  minPrice?: number;
  maxPrice?: number;
  features?: string;
  search?: string;
  sort?: string;
  featured?: boolean;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface InquiryData {
  name: string;
  phone: string;
  email?: string;
  message?: string;
}

// Export singleton instance
const apiService = new ApiService();
export default apiService;


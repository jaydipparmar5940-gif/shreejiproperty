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

      const data = await response.json();

      if (!response.ok) {
        return {
          success: false,
          message: data.message || 'Request failed',
          errors: data.errors,
        };
      }

      return {
        success: true,
        data,
      };
    } catch (error) {
      console.error('API Error:', error);
      return {
        success: false,
        message: 'Network error. Please check your connection.',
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
      console.error('Upload Error:', error);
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


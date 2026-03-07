/**
 * API Service for Shreeji Property
 * Handles all communication with the backend server
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api';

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
    if (import.meta.env.DEV) {
      console.log('🔗 API Base URL:', this.baseUrl);
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const fullUrl = `${this.baseUrl}${endpoint}`;
      if (import.meta.env.DEV) {
        console.log(`🚀 [API Request] ${options.method || 'GET'} ${fullUrl}`);
      }

      const response = await fetch(fullUrl, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      if (!response.ok) {
        let errorData;
        try {
          errorData = await response.json();
        } catch {
          let errorMessage = 'Request failed';
          if (response.status === 401) errorMessage = 'Unauthorized. Please check your credentials.';
          else if (response.status === 403) errorMessage = 'Access denied. You do not have permission.';
          else if (response.status === 404) errorMessage = 'Service not found. Please contact support.';
          else if (response.status === 429) errorMessage = 'Too many requests. Please try again later.';
          else if (response.status >= 500) errorMessage = 'Server error. Please try again later.';
          return { success: false, message: errorMessage };
        }
        return { success: false, message: errorData.message || 'Request failed', errors: errorData.errors };
      }

      const data = await response.json();
      return { success: true, data };
    } catch (error: any) {
      if (import.meta.env.DEV) {
        console.error('🔥 [API Error]', error);
      }
      let errorMessage = 'Network error. Please check your connection.';
      if (error instanceof TypeError && (error.message.toLowerCase().includes('fetch') || error.message.toLowerCase().includes('failed to fetch'))) {
        errorMessage = 'Unable to reach the server. Please check your internet connection.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      return { success: false, message: errorMessage };
    }
  }

  private getAuthHeaders() {
    const token = localStorage.getItem('adminToken');
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // ── OTP ─────────────────────────────────────────────────────────────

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

  // ── Document Upload ──────────────────────────────────────────────────
  async uploadDocument(file: File, docType: string, listingId?: string, verificationToken?: string) {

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
      return { success: response.ok, data: data.document, message: data.message, errors: data.errors };
    } catch {
      return { success: false, message: 'Upload failed. Please try again.' };
    }
  }

  // ── Public Listings ──────────────────────────────────────────────────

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
    return this.request<{ listings: PropertyListing[]; pagination: PaginationInfo }>(`/listings?${queryString}`);

  }

  async getListing(id: string) {
    return this.request<{ listing: PropertyListing }>(`/listings/${id}`);
  }

  async getNearbyListings(lat: number, lng: number, maxDistance = 10) {
    return this.request<{ listings: PropertyListing[] }>(`/listings/nearby/${lat}/${lng}?maxDistance=${maxDistance}`);

  }

  async submitInquiry(listingId: string, inquiryData: InquiryData) {
    return this.request<{ message: string }>(`/listings/${listingId}/inquiry`, {
      method: 'POST',
      body: JSON.stringify(inquiryData),
    });
  }

  // ── Admin Auth ───────────────────────────────────────────────────────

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
    return this.request<{ admin: any }>('/admin/me', {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
  }

  async getDashboardStats() {
    return this.request<{ stats: any }>('/admin/dashboard', {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
  }

  // ── Admin: Listings (ALL statuses) ───────────────────────────────────
  async adminGetListings(params: AdminListingQueryParams = {}) {
    const queryString = new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString();
    return this.request<{ listings: PropertyListing[]; pagination: PaginationInfo }>(
      `/admin/listings?${queryString}`,
      { method: 'GET', headers: this.getAuthHeaders() }
    );
  }

  async adminGetListing(id: string) {
    return this.request<{ listing: PropertyListing }>(`/listings/${id}`, {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
  }

  async adminUpdateListing(id: string, updates: Partial<PropertyListingData>) {
    return this.request<{ listing: PropertyListing }>(`/admin/listings/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(updates),
    });
  }

  async adminDeleteListing(id: string) {
    return this.request<{ message: string }>(`/admin/listings/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
  }

  async adminVerifyListing(id: string, status: string, notes?: string) {
    return this.request<{ listing: PropertyListing }>(`/admin/listings/${id}/verify`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ status, notes }),
    });
  }

  async adminFeatureListing(id: string, featured: boolean, priority?: number) {
    return this.request<{ listing: PropertyListing }>(`/admin/listings/${id}/feature`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ featured, priority }),
    });
  }

  // ── Admin: Users ─────────────────────────────────────────────────────
  async adminGetUsers(params: { page?: number; limit?: number; search?: string } = {}) {
    const queryString = new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString();
    return this.request<{ users: any[]; pagination: PaginationInfo }>(
      `/admin/users?${queryString}`,
      { method: 'GET', headers: this.getAuthHeaders() }
    );
  }

  async adminToggleUserStatus(id: string) {
    return this.request<{ user: any }>(`/admin/users/${id}/toggle-status`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
    });
  }

  async adminDeleteUser(id: string) {
    return this.request<{ message: string }>(`/admin/users/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
    });
  }

  // ── Admin: Agents ─────────────────────────────────────────────────────
  async adminGetAgents(params: { page?: number; limit?: number; search?: string; status?: string } = {}) {
    const queryString = new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString();
    return this.request<{ agents: any[]; pagination: PaginationInfo }>(
      `/admin/agents?${queryString}`,
      { method: 'GET', headers: this.getAuthHeaders() }
    );
  }

  async adminVerifyAgent(id: string, status: string, rejectionReason?: string) {
    return this.request<{ agent: any }>(`/admin/agents/${id}/verify`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ status, rejectionReason }),
    });
  }

  async adminToggleAgentStatus(id: string) {
    return this.request<{ agent: any }>(`/admin/agents/${id}/toggle-status`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
    });
  }

  // ── Admin: Inquiries ──────────────────────────────────────────────────
  async adminGetInquiries(params: { page?: number; limit?: number; status?: string; priority?: string } = {}) {
    const queryString = new URLSearchParams(
      Object.entries(params).filter(([_, v]) => v !== undefined) as [string, string][]
    ).toString();
    return this.request<{ inquiries: any[]; pagination: PaginationInfo }>(
      `/admin/inquiries?${queryString}`,
      { method: 'GET', headers: this.getAuthHeaders() }
    );
  }

  async adminUpdateInquiry(id: string, updates: { status?: string; priority?: string; internalNotes?: string; followUp?: any }) {
    return this.request<{ inquiry: any }>(`/admin/inquiries/${id}`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify(updates),
    });
  }

  // ── Admin: Sub-Admins ─────────────────────────────────────────────────
  async adminGetAdmins() {
    return this.request<{ admins: any[] }>('/admin/admins', {
      method: 'GET',
      headers: this.getAuthHeaders(),
    });
  }

  async adminCreateAdmin(data: { name: string; email: string; password: string; phone?: string; role?: string }) {
    return this.request<{ admin: any }>('/admin/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...this.getAuthHeaders() },
      body: JSON.stringify(data),
    });
  }

  async adminToggleAdminStatus(id: string, isActive: boolean) {
    return this.request<{ admin: any }>(`/admin/admins/${id}/toggle-status`, {
      method: 'PUT',
      headers: this.getAuthHeaders(),
      body: JSON.stringify({ isActive }),
    });
  }

  async adminDeleteAdmin(id: string) {
    return this.request<{ message: string }>(`/admin/admins/${id}`, {
      method: 'DELETE',
      headers: this.getAuthHeaders(),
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
  geoLocation?: { lat: number; lng: number; address?: string };
  area: { value: number; unit: string };
  pricing?: { amount: number; unit: string; isNegotiable?: boolean };
  description?: string;
  features?: string[];
  ownership?: { type: string };
  availability?: { status: string };
  contact: { name: string; phone: string; email?: string };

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
  geoLocation?: { type: string; coordinates: [number, number]; address?: string };
  area: { value: number; unit: string; normalizedSqm?: number };
  pricing?: { amount: number; unit: string; isNegotiable?: boolean };
  features?: string[];
  status: string;
  verification: { status: string };
  analytics?: { views: number; inquiries: number };
  featured?: { isFeatured: boolean; priority: number };
  contact?: { name: string; phone: string; email?: string };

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

export interface AdminListingQueryParams {
  page?: number;
  limit?: number;
  status?: string;
  propertyType?: string;
  search?: string;
  sort?: string;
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

const apiService = new ApiService();
export default apiService;


import apiService, { PropertyListing, PropertyListingData } from "@/services/api";

export const adminStore = {
  async list(): Promise<PropertyListing[]> {
    const response = await apiService.adminGetListings({ sort: '-updatedAt' });
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch listings');
    }
    return response.data?.listings || [];
  },

  async get(id: string): Promise<PropertyListing | null> {
    const response = await apiService.adminGetListing(id);
    if (!response.success) {
      throw new Error(response.message || 'Failed to fetch listing');
    }
    return response.data?.listing || null;
  },

  async create(input: PropertyListingData): Promise<PropertyListing> {
    const response = await apiService.createListing(input);
    if (!response.success) {
      throw new Error(response.message || 'Failed to create listing');
    }
    // Fetch the created listing
    if (response.data?.id) {
      const getResponse = await apiService.adminGetListing(response.data.id);
      if (getResponse.success && getResponse.data?.listing) {
        return getResponse.data.listing;
      }
    }
    throw new Error('Failed to retrieve created listing');
  },

  async update(id: string, updates: Partial<PropertyListingData>): Promise<PropertyListing> {
    const response = await apiService.adminUpdateListing(id, updates);
    if (!response.success) {
      throw new Error(response.message || 'Failed to update listing');
    }
    return response.data?.listing!;
  },

  async remove(id: string): Promise<boolean> {
    const response = await apiService.adminDeleteListing(id);
    if (!response.success) {
      throw new Error(response.message || 'Failed to delete listing');
    }
    return true;
  },
};

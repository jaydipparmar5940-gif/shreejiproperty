export type PropertyType = "Agricultural" | "Commercial" | "Industrial" | "Residential";

export type PropertyStatus = "Available" | "New" | "Sold" | "Pending";

export interface Property {
  id: string;
  title: string;
  location: string;
  area: string; // e.g., "5 Acres"
  price: string; // e.g., "₹75 Lakhs"
  type: PropertyType;
  status: PropertyStatus;
  description?: string;
  createdAt: number;
  updatedAt: number;
}

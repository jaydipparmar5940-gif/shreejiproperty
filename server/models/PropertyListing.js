import mongoose from 'mongoose';

/**
 * World-Class Scalable Property Listing Schema
 * Designed for high performance, flexibility, and comprehensive data management
 */

// Sub-schemas for better organization
const GeoLocationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['Point'],
    default: 'Point',
  },
  coordinates: {
    type: [Number], // [longitude, latitude]
    required: true,
    index: '2dsphere',
  },
  address: {
    type: String,
    trim: true,
  },
  accuracy: {
    type: Number, // GPS accuracy in meters
  },
  capturedAt: {
    type: Date,
    default: Date.now,
  },
}, { _id: false });

const DocumentSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['7_12', '8a', 'property_card', 'map', 'photo', 'other', 'id_proof', 'agreement'],
    required: true,
  },
  originalName: {
    type: String,
    required: true,
  },
  storedName: {
    type: String,
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
  secureUrl: {
    type: String, // Encrypted/signed URL for sensitive docs
  },
  mimeType: {
    type: String,
    required: true,
  },
  size: {
    type: Number, // in bytes
    required: true,
  },
  hash: {
    type: String, // SHA-256 hash for integrity verification
    required: true,
  },
  isVerified: {
    type: Boolean,
    default: false,
  },
  verifiedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
  },
  verifiedAt: Date,
  encryptionKey: String, // For document-level encryption
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
}, { _id: true });

const ContactInfoSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    maxlength: 100,
  },
  phone: {
    type: String,
    required: true,
    match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian mobile number'],
  },
  phoneVerified: {
    type: Boolean,
    default: false,
  },
  phoneVerifiedAt: Date,
  verificationOTP: String,
  otpExpiry: Date,
  otpAttempts: {
    type: Number,
    default: 0,
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
  },
  emailVerified: {
    type: Boolean,
    default: false,
  },
  alternatePhone: String,
  preferredContactTime: {
    type: String,
    enum: ['morning', 'afternoon', 'evening', 'anytime'],
    default: 'anytime',
  },
  whatsappEnabled: {
    type: Boolean,
    default: true,
  },
}, { _id: false });

const PricingSchema = new mongoose.Schema({
  amount: {
    type: Number,
    min: 0,
  },
  unit: {
    type: String,
    enum: ['lakh', 'crore', 'thousand'],
    default: 'lakh',
  },
  pricePerUnit: Number, // Price per sq.ft or vigha
  isNegotiable: {
    type: Boolean,
    default: false,
  },
  priceType: {
    type: String,
    enum: ['fixed', 'range', 'on_request'],
    default: 'fixed',
  },
  minPrice: Number,
  maxPrice: Number,
  currency: {
    type: String,
    default: 'INR',
  },
}, { _id: false });

const AreaSchema = new mongoose.Schema({
  value: {
    type: Number,
    required: true,
    min: 0,
  },
  unit: {
    type: String,
    enum: ['vigha', 'bigha', 'acre', 'sqft', 'sqm', 'hectare', 'gunta'],
    default: 'vigha',
  },
  // Normalized area in sq.m for comparison queries
  normalizedSqm: {
    type: Number,
    index: true,
  },
}, { _id: false });

const LocationDetailsSchema = new mongoose.Schema({
  village: {
    type: String,
    trim: true,
    index: true,
  },
  area: {
    type: String,
    trim: true,
    index: true,
  },
  taluka: {
    type: String,
    trim: true,
    index: true,
  },
  district: {
    type: String,
    trim: true,
    default: 'Anand',
    index: true,
  },
  state: {
    type: String,
    default: 'Gujarat',
  },
  pincode: {
    type: String,
    match: [/^\d{6}$/, 'Please provide a valid 6-digit pincode'],
  },
  surveyNumber: String,
  plotNumber: String,
  landmark: String,
  roadAccess: {
    type: String,
    enum: ['main_road', 'internal_road', 'approach_road', 'no_road'],
  },
  roadWidth: Number, // in feet
}, { _id: false });

// Main Property Listing Schema
const PropertyListingSchema = new mongoose.Schema({
  // Unique listing ID for public reference
  listingId: {
    type: String,
    unique: true,
    index: true,
  },
  
  // Basic Information
  propertyType: {
    type: String,
    enum: ['agricultural', 'commercial', 'industrial', 'residential', 'mixed'],
    required: true,
    index: true,
  },
  
  title: {
    type: String,
    trim: true,
    maxlength: 200,
  },
  
  description: {
    type: String,
    trim: true,
    maxlength: 5000,
  },
  
  // Location
  location: LocationDetailsSchema,
  geoLocation: GeoLocationSchema,
  
  // Area & Pricing
  area: AreaSchema,
  pricing: PricingSchema,
  
  // Features & Amenities
  features: [{
    type: String,
    enum: [
      'road_access', 'water_supply', 'electricity', 'boundary_wall',
      'clear_title', 'na_approved', 'irrigation', 'fencing',
      'bore_well', 'canal_water', 'govt_scheme', 'loan_available',
      'corner_plot', 'two_side_open', 'gated_community'
    ],
  }],
  
  // Ownership Details
  ownership: {
    type: {
      type: String,
      enum: ['single', 'joint', 'inherited', 'partnership', 'company'],
      default: 'single',
    },
    ownerCount: {
      type: Number,
      default: 1,
    },
    disputeStatus: {
      type: String,
      enum: ['clear', 'pending', 'resolved', 'unknown'],
      default: 'unknown',
    },
  },
  
  // Availability
  availability: {
    status: {
      type: String,
      enum: ['immediate', '1month', '3months', '6months', 'custom'],
      default: 'immediate',
    },
    availableFrom: Date,
    possessionType: {
      type: String,
      enum: ['ready', 'under_development', 'future'],
      default: 'ready',
    },
  },
  
  // Documents
  documents: [DocumentSchema],
  
  // Contact Information
  contact: ContactInfoSchema,
  
  // Listing Status & Workflow
  status: {
    type: String,
    enum: ['draft', 'pending_review', 'active', 'sold', 'expired', 'rejected', 'archived'],
    default: 'pending_review',
    index: true,
  },
  
  // Verification Status
  verification: {
    status: {
      type: String,
      enum: ['unverified', 'documents_pending', 'under_review', 'verified', 'rejected'],
      default: 'unverified',
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    verifiedAt: Date,
    verificationNotes: String,
    rejectionReason: String,
    siteVisitRequired: {
      type: Boolean,
      default: false,
    },
    siteVisitDate: Date,
    siteVisitNotes: String,
  },
  
  // Analytics & Engagement
  analytics: {
    views: {
      type: Number,
      default: 0,
    },
    uniqueViews: {
      type: Number,
      default: 0,
    },
    inquiries: {
      type: Number,
      default: 0,
    },
    favorites: {
      type: Number,
      default: 0,
    },
    shares: {
      type: Number,
      default: 0,
    },
    lastViewedAt: Date,
  },
  
  // SEO & Marketing
  seo: {
    slug: {
      type: String,
      unique: true,
      sparse: true,
    },
    metaTitle: String,
    metaDescription: String,
    keywords: [String],
  },
  
  // Featured & Promoted
  featured: {
    isFeatured: {
      type: Boolean,
      default: false,
      index: true,
    },
    featuredUntil: Date,
    featuredBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    priority: {
      type: Number,
      default: 0,
    },
  },
  
  // Source tracking
  source: {
    channel: {
      type: String,
      enum: ['website', 'mobile_app', 'admin', 'import', 'api', 'referral'],
      default: 'website',
    },
    referrer: String,
    campaign: String,
    ipAddress: String,
    userAgent: String,
  },
  
  // Internal notes (admin only)
  internalNotes: [{
    note: String,
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    addedAt: {
      type: Date,
      default: Date.now,
    },
  }],
  
  // Soft delete
  isDeleted: {
    type: Boolean,
    default: false,
    index: true,
  },
  deletedAt: Date,
  deletedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
  },
  
}, {
  timestamps: true, // createdAt, updatedAt
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Indexes for optimal query performance
PropertyListingSchema.index({ 'location.district': 1, 'location.taluka': 1, 'location.area': 1 });
PropertyListingSchema.index({ propertyType: 1, status: 1 });
PropertyListingSchema.index({ 'pricing.amount': 1, 'pricing.unit': 1 });
PropertyListingSchema.index({ 'area.normalizedSqm': 1 });
PropertyListingSchema.index({ createdAt: -1 });
PropertyListingSchema.index({ 'contact.phone': 1 });
PropertyListingSchema.index({ 'featured.isFeatured': 1, 'featured.priority': -1 });

// Text index for full-text search
PropertyListingSchema.index({
  title: 'text',
  description: 'text',
  'location.village': 'text',
  'location.area': 'text',
  'location.landmark': 'text',
});

// Pre-save middleware
PropertyListingSchema.pre('save', async function(next) {
  // Generate unique listing ID if not exists
  if (!this.listingId) {
    const prefix = this.propertyType.charAt(0).toUpperCase();
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    this.listingId = `SP-${prefix}-${timestamp}${random}`;
  }
  
  // Normalize area to sq.m for comparison queries
  if (this.area && this.area.value) {
    const conversionFactors = {
      vigha: 1618.74, // 1 vigha = 1618.74 sq.m (Gujarat)
      bigha: 2508.38, // 1 bigha = 2508.38 sq.m (varies by region)
      acre: 4046.86,
      sqft: 0.0929,
      sqm: 1,
      hectare: 10000,
      gunta: 101.17,
    };
    this.area.normalizedSqm = this.area.value * (conversionFactors[this.area.unit] || 1);
  }
  
  // Generate SEO slug if not exists
  if (!this.seo?.slug && this.title) {
    const baseSlug = this.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    this.seo = this.seo || {};
    this.seo.slug = `${baseSlug}-${this.listingId.toLowerCase()}`;
  }
  
  next();
});

// Virtual for formatted price
PropertyListingSchema.virtual('formattedPrice').get(function() {
  if (!this.pricing?.amount) return 'Price on Request';
  const amount = this.pricing.amount;
  const unit = this.pricing.unit === 'crore' ? 'Cr' : 'L';
  return `₹${amount} ${unit}`;
});

// Virtual for age of listing
PropertyListingSchema.virtual('listingAge').get(function() {
  const now = new Date();
  const created = this.createdAt;
  const days = Math.floor((now - created) / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  if (days < 30) return `${Math.floor(days / 7)} weeks ago`;
  return `${Math.floor(days / 30)} months ago`;
});

// Static methods
PropertyListingSchema.statics.findNearby = function(coordinates, maxDistanceKm = 10) {
  return this.find({
    geoLocation: {
      $near: {
        $geometry: {
          type: 'Point',
          coordinates: coordinates, // [lng, lat]
        },
        $maxDistance: maxDistanceKm * 1000, // Convert to meters
      },
    },
    status: 'active',
    isDeleted: false,
  });
};

PropertyListingSchema.statics.searchProperties = function(query, filters = {}) {
  const searchQuery = {
    status: 'active',
    isDeleted: false,
  };
  
  if (query) {
    searchQuery.$text = { $search: query };
  }
  
  if (filters.propertyType) {
    searchQuery.propertyType = filters.propertyType;
  }
  
  if (filters.district) {
    searchQuery['location.district'] = filters.district;
  }
  
  if (filters.minArea) {
    searchQuery['area.normalizedSqm'] = { $gte: filters.minArea };
  }
  
  if (filters.maxPrice) {
    searchQuery['pricing.amount'] = { $lte: filters.maxPrice };
  }
  
  return this.find(searchQuery);
};

// Instance methods
PropertyListingSchema.methods.incrementView = async function(isUnique = false) {
  this.analytics.views += 1;
  if (isUnique) {
    this.analytics.uniqueViews += 1;
  }
  this.analytics.lastViewedAt = new Date();
  return this.save();
};

PropertyListingSchema.methods.softDelete = async function(adminId) {
  this.isDeleted = true;
  this.deletedAt = new Date();
  this.deletedBy = adminId;
  this.status = 'archived';
  return this.save();
};

const PropertyListing = mongoose.model('PropertyListing', PropertyListingSchema);

export default PropertyListing;


import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

/**
 * Agent Schema - For property dealers/agents who list properties
 */
const AgentSchema = new mongoose.Schema({
  // Basic Info
  firstName: {
    type: String,
    required: [true, 'First name is required'],
    trim: true,
    maxlength: 50,
  },
  lastName: {
    type: String,
    required: [true, 'Last name is required'],
    trim: true,
    maxlength: 50,
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian mobile number'],
  },
  alternatePhone: {
    type: String,
    match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian mobile number'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: 8,
    select: false,
  },
  
  // Agent Profile
  agentId: {
    type: String,
    unique: true,
  },
  businessName: {
    type: String,
    trim: true,
    maxlength: 100,
  },
  avatar: String,
  coverImage: String,
  bio: {
    type: String,
    maxlength: 1000,
  },
  
  // Business Details
  businessAddress: {
    street: String,
    city: String,
    state: { type: String, default: 'Gujarat' },
    pincode: String,
  },
  officeLocation: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point',
    },
    coordinates: [Number], // [longitude, latitude]
  },
  
  // Specializations
  specializations: [{
    type: String,
    enum: ['agricultural', 'commercial', 'industrial', 'residential'],
  }],
  serviceAreas: [{
    type: String, // District/Taluka names
  }],
  
  // Experience & Credentials
  experience: {
    years: {
      type: Number,
      min: 0,
      max: 50,
    },
    totalDeals: {
      type: Number,
      default: 0,
    },
    totalValue: {
      type: Number, // In lakhs
      default: 0,
    },
  },
  
  // Documents & Verification
  documents: {
    aadhaar: {
      number: String,
      verified: { type: Boolean, default: false },
      document: String, // URL
    },
    pan: {
      number: String,
      verified: { type: Boolean, default: false },
      document: String,
    },
    reraRegistration: {
      number: String,
      verified: { type: Boolean, default: false },
      document: String,
      expiryDate: Date,
    },
    gst: {
      number: String,
      verified: { type: Boolean, default: false },
      document: String,
    },
    shopActLicense: {
      number: String,
      document: String,
    },
  },
  
  // Verification Status
  verification: {
    status: {
      type: String,
      enum: ['pending', 'under_review', 'verified', 'rejected', 'suspended'],
      default: 'pending',
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
    verifiedAt: Date,
    rejectionReason: String,
    badge: {
      type: String,
      enum: ['none', 'verified', 'premium', 'top_rated'],
      default: 'none',
    },
  },
  
  // Contact Verification
  isPhoneVerified: {
    type: Boolean,
    default: false,
  },
  isEmailVerified: {
    type: Boolean,
    default: false,
  },
  phoneOTP: String,
  phoneOTPExpiry: Date,
  emailVerificationToken: String,
  emailVerificationExpiry: Date,
  
  // Social Links
  socialLinks: {
    website: String,
    facebook: String,
    instagram: String,
    linkedin: String,
    youtube: String,
  },
  
  // Working Hours
  workingHours: {
    monday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    tuesday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    wednesday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    thursday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    friday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    saturday: { open: String, close: String, isOpen: { type: Boolean, default: true } },
    sunday: { open: String, close: String, isOpen: { type: Boolean, default: false } },
  },
  
  // Performance & Ratings
  ratings: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    count: {
      type: Number,
      default: 0,
    },
    reviews: [{
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
      rating: {
        type: Number,
        min: 1,
        max: 5,
      },
      comment: String,
      createdAt: {
        type: Date,
        default: Date.now,
      },
    }],
  },
  
  // Stats
  stats: {
    totalListings: { type: Number, default: 0 },
    activeListings: { type: Number, default: 0 },
    soldListings: { type: Number, default: 0 },
    totalInquiries: { type: Number, default: 0 },
    responseRate: { type: Number, default: 0 }, // Percentage
    avgResponseTime: { type: Number, default: 0 }, // In hours
  },
  
  // Subscription/Plan
  subscription: {
    plan: {
      type: String,
      enum: ['free', 'basic', 'premium', 'enterprise'],
      default: 'free',
    },
    startDate: Date,
    endDate: Date,
    listingLimit: {
      type: Number,
      default: 5,
    },
    featuredListings: {
      type: Number,
      default: 0,
    },
  },
  
  // Security
  isActive: {
    type: Boolean,
    default: true,
  },
  lastLogin: Date,
  loginAttempts: {
    type: Number,
    default: 0,
  },
  lockUntil: Date,
  passwordChangedAt: Date,
  passwordResetToken: String,
  passwordResetExpiry: Date,
  
  // Referral
  referralCode: {
    type: String,
    unique: true,
    sparse: true,
  },
  referredBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agent',
  },
  
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
});

// Indexes
AgentSchema.index({ email: 1 });
AgentSchema.index({ phone: 1 });
AgentSchema.index({ agentId: 1 });
AgentSchema.index({ 'verification.status': 1 });
AgentSchema.index({ serviceAreas: 1 });
AgentSchema.index({ specializations: 1 });
AgentSchema.index({ 'ratings.average': -1 });

// Generate agent ID before saving
AgentSchema.pre('save', async function(next) {
  if (!this.agentId) {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = crypto.randomBytes(2).toString('hex').toUpperCase();
    this.agentId = `AGT-${timestamp}${random}`;
  }
  next();
});

// Hash password before saving
AgentSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  this.passwordChangedAt = new Date();
  next();
});

// Generate referral code
AgentSchema.pre('save', function(next) {
  if (!this.referralCode) {
    this.referralCode = `AGT${this.phone.slice(-4)}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  }
  next();
});

// Compare password
AgentSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Check if account is locked
AgentSchema.methods.isLocked = function() {
  return this.lockUntil && this.lockUntil > Date.now();
};

// Increment login attempts
AgentSchema.methods.incrementLoginAttempts = async function() {
  if (this.lockUntil && this.lockUntil < Date.now()) {
    return this.updateOne({
      $set: { loginAttempts: 1 },
      $unset: { lockUntil: 1 },
    });
  }
  
  const updates = { $inc: { loginAttempts: 1 } };
  
  if (this.loginAttempts + 1 >= 5) {
    updates.$set = { lockUntil: Date.now() + 30 * 60 * 1000 }; // 30 minutes
  }
  
  return this.updateOne(updates);
};

// Reset login attempts
AgentSchema.methods.resetLoginAttempts = async function() {
  return this.updateOne({
    $set: { loginAttempts: 0, lastLogin: new Date() },
    $unset: { lockUntil: 1 },
  });
};

// Generate password reset token
AgentSchema.methods.generatePasswordResetToken = function() {
  const resetToken = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  this.passwordResetExpiry = Date.now() + 30 * 60 * 1000;
  return resetToken;
};

// Virtual for full name
AgentSchema.virtual('fullName').get(function() {
  return `${this.firstName} ${this.lastName}`.trim();
});

// Virtual for display name
AgentSchema.virtual('displayName').get(function() {
  return this.businessName || this.fullName;
});

// Virtual for listings
AgentSchema.virtual('listings', {
  ref: 'PropertyListing',
  localField: '_id',
  foreignField: 'agent',
});

const Agent = mongoose.model('Agent', AgentSchema);

export default Agent;


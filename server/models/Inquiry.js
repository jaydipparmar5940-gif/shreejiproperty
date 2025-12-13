import mongoose from 'mongoose';

/**
 * Inquiry Schema - Track property inquiries from potential buyers
 */
const InquirySchema = new mongoose.Schema({
  listing: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PropertyListing',
    required: true,
    index: true,
  },
  listingId: {
    type: String,
    required: true,
  },
  
  // Inquirer Details
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: 100,
  },
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian mobile number'],
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email'],
  },
  message: {
    type: String,
    maxlength: 1000,
  },
  
  // Inquiry Type
  inquiryType: {
    type: String,
    enum: ['general', 'site_visit', 'price_negotiation', 'documentation', 'callback'],
    default: 'general',
  },
  
  // Preferred Contact Time
  preferredTime: {
    type: String,
    enum: ['morning', 'afternoon', 'evening', 'anytime'],
    default: 'anytime',
  },
  
  // Budget Range (if specified)
  budget: {
    min: Number,
    max: Number,
    unit: {
      type: String,
      enum: ['lakh', 'crore'],
    },
  },
  
  // Status Tracking
  status: {
    type: String,
    enum: ['new', 'contacted', 'in_progress', 'converted', 'not_interested', 'spam'],
    default: 'new',
    index: true,
  },
  
  // Follow-up Tracking
  followUps: [{
    date: {
      type: Date,
      default: Date.now,
    },
    note: String,
    action: {
      type: String,
      enum: ['called', 'messaged', 'emailed', 'site_visit_scheduled', 'site_visit_done', 'other'],
    },
    nextFollowUp: Date,
    addedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Admin',
    },
  }],
  
  // Assignment
  assignedTo: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin',
  },
  assignedAt: Date,
  
  // Conversion Tracking
  isConverted: {
    type: Boolean,
    default: false,
  },
  convertedAt: Date,
  conversionNotes: String,
  
  // Source Tracking
  source: {
    channel: {
      type: String,
      enum: ['website', 'mobile_app', 'whatsapp', 'phone', 'referral', 'walk_in'],
      default: 'website',
    },
    referrer: String,
    campaign: String,
    ipAddress: String,
    userAgent: String,
  },
  
  // Priority
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium',
  },
  
  // Tags for categorization
  tags: [String],
  
  // Internal Notes
  internalNotes: String,
  
}, {
  timestamps: true,
});

// Indexes
InquirySchema.index({ createdAt: -1 });
InquirySchema.index({ phone: 1 });
InquirySchema.index({ status: 1, createdAt: -1 });
InquirySchema.index({ assignedTo: 1, status: 1 });

// Virtual for days since inquiry
InquirySchema.virtual('daysSinceInquiry').get(function() {
  const now = new Date();
  const created = this.createdAt;
  return Math.floor((now - created) / (1000 * 60 * 60 * 24));
});

// Pre-save middleware
InquirySchema.pre('save', function(next) {
  // Auto-set priority based on inquiry type
  if (this.isNew) {
    if (this.inquiryType === 'site_visit' || this.inquiryType === 'price_negotiation') {
      this.priority = 'high';
    }
  }
  next();
});

// Static methods
InquirySchema.statics.getStats = async function(startDate, endDate) {
  const match = {};
  if (startDate || endDate) {
    match.createdAt = {};
    if (startDate) match.createdAt.$gte = new Date(startDate);
    if (endDate) match.createdAt.$lte = new Date(endDate);
  }
  
  return this.aggregate([
    { $match: match },
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);
};

InquirySchema.statics.findPendingFollowUps = function() {
  return this.find({
    status: { $in: ['new', 'contacted', 'in_progress'] },
    $or: [
      { 'followUps.nextFollowUp': { $lte: new Date() } },
      { followUps: { $size: 0 }, createdAt: { $lte: new Date(Date.now() - 24 * 60 * 60 * 1000) } },
    ],
  }).populate('listing', 'listingId propertyType location');
};

const Inquiry = mongoose.model('Inquiry', InquirySchema);

export default Inquiry;


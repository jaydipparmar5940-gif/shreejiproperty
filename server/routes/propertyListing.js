import express from 'express';
import multer from 'multer';
import PropertyListing from '../models/PropertyListing.js';
import otpService from '../services/otpService.js';
import documentService from '../services/documentService.js';
import { validateCreateListing, validateSendOTP, validateVerifyOTP, validateListingQuery } from '../middleware/validate.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
    files: 10, // Max 10 files at once
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp', 'application/msword'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'), false);
    }
  },
});

/**
 * @route   POST /api/listings/send-otp
 * @desc    Send OTP for phone verification
 * @access  Public
 */
router.post('/send-otp', validateSendOTP, async (req, res) => {
  try {
    const { phone } = req.body;

    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({ success: false, message: 'Invalid phone number' });
    }

    const result = await otpService.sendOTP(phone);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    console.error('Send OTP Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   POST /api/listings/verify-otp
 * @desc    Verify OTP
 * @access  Public
 */
router.post('/verify-otp', async (req, res) => {
  try {
    const { phone, otp } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({ success: false, message: 'Phone and OTP required' });
    }

    const result = await otpService.verifyOTP(phone, otp);
    
    if (result.success) {
      res.json(result);
    } else {
      res.status(400).json(result);
    }
  } catch (error) {
    console.error('Verify OTP Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   POST /api/listings/upload-document
 * @desc    Upload a single document
 * @access  Public (with verification token)
 */
router.post('/upload-document', upload.single('file'), async (req, res) => {
  try {
    const { docType, listingId, verificationToken } = req.body;
    
    // Validate verification token
    if (verificationToken) {
      const tokenValidation = otpService.validateVerificationToken(verificationToken);
      if (!tokenValidation.valid) {
        return res.status(401).json({ success: false, message: 'Please verify your phone first' });
      }
    }

    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No file uploaded' });
    }

    const result = await documentService.processDocument(req.file, docType, listingId);
    
    if (result.success) {
      res.json({ success: true, document: result.document });
    } else {
      res.status(400).json({ success: false, errors: result.errors });
    }
  } catch (error) {
    console.error('Upload Document Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   POST /api/listings
 * @desc    Create new property listing
 * @access  Public (with verification)
 */
router.post('/', async (req, res) => {
  try {
    const {
      propertyType,
      location,
      geoLocation,
      area,
      pricing,
      description,
      features,
      ownership,
      availability,
      contact,
      documents,
      verificationToken,
    } = req.body;

    // Validate verification token
    let phoneVerified = false;
    if (verificationToken) {
      const tokenValidation = otpService.validateVerificationToken(verificationToken);
      if (tokenValidation.valid && tokenValidation.phone === contact.phone) {
        phoneVerified = true;
      }
    }

    // Create listing
    const listing = new PropertyListing({
      propertyType,
      location: {
        village: location.village || location.location,
        area: location.area || location.location,
        taluka: location.taluka,
        district: location.district || 'Anand',
        state: 'Gujarat',
        surveyNumber: location.surveyNumber,
      },
      geoLocation: geoLocation ? {
        type: 'Point',
        coordinates: [geoLocation.lng, geoLocation.lat],
        address: geoLocation.address,
      } : undefined,
      area: {
        value: parseFloat(area.value),
        unit: area.unit,
      },
      pricing: pricing ? {
        amount: parseFloat(pricing.amount),
        unit: pricing.unit,
        isNegotiable: pricing.isNegotiable,
      } : undefined,
      description,
      features,
      ownership: {
        type: ownership?.type || 'single',
      },
      availability: {
        status: availability?.status || 'immediate',
      },
      contact: {
        name: contact.name,
        phone: contact.phone,
        phoneVerified,
        email: contact.email,
        whatsappEnabled: true,
      },
      documents: documents || [],
      status: 'pending_review',
      verification: {
        status: documents?.length > 0 ? 'under_review' : 'documents_pending',
      },
      source: {
        channel: 'website',
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      },
    });

    await listing.save();

    res.status(201).json({
      success: true,
      message: 'Property listing created successfully',
      listing: {
        id: listing._id,
        listingId: listing.listingId,
        status: listing.status,
      },
    });

  } catch (error) {
    console.error('Create Listing Error:', error);
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   GET /api/listings
 * @desc    Get all active listings with filters
 * @access  Public
 */
router.get('/', async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      propertyType,
      district,
      taluka,
      minArea,
      maxArea,
      minPrice,
      maxPrice,
      features,
      search,
      sort = 'newest',
      featured,
    } = req.query;

    // Build query
    const query = {
      status: 'active',
      isDeleted: false,
    };

    if (propertyType) query.propertyType = propertyType;
    if (district) query['location.district'] = district;
    if (taluka) query['location.taluka'] = taluka;
    
    if (minArea || maxArea) {
      query['area.normalizedSqm'] = {};
      if (minArea) query['area.normalizedSqm'].$gte = parseFloat(minArea);
      if (maxArea) query['area.normalizedSqm'].$lte = parseFloat(maxArea);
    }
    
    if (minPrice || maxPrice) {
      query['pricing.amount'] = {};
      if (minPrice) query['pricing.amount'].$gte = parseFloat(minPrice);
      if (maxPrice) query['pricing.amount'].$lte = parseFloat(maxPrice);
    }
    
    if (features) {
      query.features = { $all: features.split(',') };
    }
    
    if (featured === 'true') {
      query['featured.isFeatured'] = true;
    }

    if (search) {
      query.$text = { $search: search };
    }

    // Build sort
    let sortOption = {};
    switch (sort) {
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'oldest':
        sortOption = { createdAt: 1 };
        break;
      case 'price_low':
        sortOption = { 'pricing.amount': 1 };
        break;
      case 'price_high':
        sortOption = { 'pricing.amount': -1 };
        break;
      case 'area_low':
        sortOption = { 'area.normalizedSqm': 1 };
        break;
      case 'area_high':
        sortOption = { 'area.normalizedSqm': -1 };
        break;
      default:
        sortOption = { 'featured.priority': -1, createdAt: -1 };
    }

    // Execute query with pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [listings, total] = await Promise.all([
      PropertyListing.find(query)
        .sort(sortOption)
        .skip(skip)
        .limit(parseInt(limit))
        .select('-documents.encryptionKey -internalNotes -contact.verificationOTP'),
      PropertyListing.countDocuments(query),
    ]);

    res.json({
      success: true,
      listings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit)),
      },
    });

  } catch (error) {
    console.error('Get Listings Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   GET /api/listings/:id
 * @desc    Get single listing by ID
 * @access  Public
 */
router.get('/:id', async (req, res) => {
  try {
    const listing = await PropertyListing.findOne({
      $or: [
        { _id: req.params.id },
        { listingId: req.params.id },
        { 'seo.slug': req.params.id },
      ],
      isDeleted: false,
    }).select('-documents.encryptionKey -internalNotes -contact.verificationOTP');

    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    // Increment view count
    await listing.incrementView(true);

    res.json({ success: true, listing });

  } catch (error) {
    console.error('Get Listing Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   GET /api/listings/nearby/:lat/:lng
 * @desc    Get listings near a location
 * @access  Public
 */
router.get('/nearby/:lat/:lng', async (req, res) => {
  try {
    const { lat, lng } = req.params;
    const { maxDistance = 10, limit = 10 } = req.query;

    const listings = await PropertyListing.findNearby(
      [parseFloat(lng), parseFloat(lat)],
      parseFloat(maxDistance)
    )
      .limit(parseInt(limit))
      .select('listingId propertyType location area pricing geoLocation');

    res.json({ success: true, listings });

  } catch (error) {
    console.error('Get Nearby Listings Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   POST /api/listings/:id/inquiry
 * @desc    Submit inquiry for a listing
 * @access  Public
 */
router.post('/:id/inquiry', async (req, res) => {
  try {
    const { name, phone, email, message } = req.body;

    const listing = await PropertyListing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    // Increment inquiry count
    listing.analytics.inquiries += 1;
    await listing.save();

    // TODO: Send notification to property owner
    // TODO: Store inquiry in database

    res.json({ success: true, message: 'Inquiry submitted successfully' });

  } catch (error) {
    console.error('Submit Inquiry Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;


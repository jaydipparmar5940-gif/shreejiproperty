import express from 'express';
import Inquiry from '../models/Inquiry.js';
import PropertyListing from '../models/PropertyListing.js';
import { validateInquiry } from '../middleware/validate.js';

const router = express.Router();

/**
 * @route   POST /api/inquiries
 * @desc    Create a new inquiry
 * @access  Public
 */
router.post('/', validateInquiry, async (req, res) => {
  try {
    const { listingId, name, phone, email, message, inquiryType, preferredTime, budget } = req.body;

    // Find the listing
    const listing = await PropertyListing.findOne({
      $or: [
        { _id: listingId },
        { listingId: listingId },
      ],
      status: 'active',
      isDeleted: false,
    });

    if (!listing) {
      return res.status(404).json({
        success: false,
        message: 'Property listing not found',
      });
    }

    // Check for duplicate recent inquiry (within 24 hours)
    const recentInquiry = await Inquiry.findOne({
      listing: listing._id,
      phone,
      createdAt: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    });

    if (recentInquiry) {
      return res.status(400).json({
        success: false,
        message: 'You have already submitted an inquiry for this property. Our team will contact you soon.',
      });
    }

    // Create inquiry
    const inquiry = new Inquiry({
      listing: listing._id,
      listingId: listing.listingId,
      name,
      phone,
      email,
      message,
      inquiryType: inquiryType || 'general',
      preferredTime: preferredTime || 'anytime',
      budget,
      source: {
        channel: 'website',
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      },
    });

    await inquiry.save();

    // Increment inquiry count on listing
    listing.analytics.inquiries += 1;
    await listing.save();

    // TODO: Send notification to admin
    // TODO: Send confirmation to user

    res.status(201).json({
      success: true,
      message: 'Inquiry submitted successfully. Our team will contact you shortly.',
      inquiry: {
        id: inquiry._id,
        listingId: inquiry.listingId,
        status: inquiry.status,
      },
    });

  } catch (error) {
    console.error('Create Inquiry Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   GET /api/inquiries/check/:listingId/:phone
 * @desc    Check if user already submitted inquiry
 * @access  Public
 */
router.get('/check/:listingId/:phone', async (req, res) => {
  try {
    const { listingId, phone } = req.params;

    const listing = await PropertyListing.findOne({
      $or: [
        { _id: listingId },
        { listingId: listingId },
      ],
    });

    if (!listing) {
      return res.json({ success: true, hasInquiry: false });
    }

    const inquiry = await Inquiry.findOne({
      listing: listing._id,
      phone,
    });

    res.json({
      success: true,
      hasInquiry: !!inquiry,
      inquiry: inquiry ? {
        status: inquiry.status,
        createdAt: inquiry.createdAt,
      } : null,
    });

  } catch (error) {
    console.error('Check Inquiry Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;


import express from 'express';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
import PropertyListing from '../models/PropertyListing.js';
import Inquiry from '../models/Inquiry.js';
import User from '../models/User.js';
import Agent from '../models/Agent.js';
import { verifyToken, checkRole, checkPermission, generateToken, generateRefreshToken } from '../middleware/auth.js';
import { validateAdminLogin, validateAdminCreate, validateMongoId } from '../middleware/validate.js';

const router = express.Router();

/**
 * @route   POST /api/admin/login
 */
router.post('/login', validateAdminLogin, async (req, res) => {
  try {
    const { email, password } = req.body;
    const admin = await Admin.findOne({ email }).select('+password');
    
    if (!admin) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (admin.isLocked()) {
      return res.status(423).json({ success: false, message: 'Account is temporarily locked. Please try again later.' });
    }

    if (!admin.isActive) {
      return res.status(401).json({ success: false, message: 'Account is deactivated. Contact administrator.' });
    }

    const isMatch = await admin.comparePassword(password);
    
    if (!isMatch) {
      await admin.incrementLoginAttempts();
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    await admin.resetLoginAttempts();

    const token = generateToken(admin._id);
    const refreshToken = generateRefreshToken(admin._id);

    res.json({
      success: true,
      message: 'Login successful',
      token,
      refreshToken,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
        permissions: admin.permissions,
      },
    });

  } catch (error) {
    console.error('Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   POST /api/admin/register
 */
router.post('/register', validateAdminCreate, async (req, res) => {
  try {
    const { name, email, password, phone, role, permissions } = req.body;

    const existingAdmin = await Admin.findOne({ email });
    if (existingAdmin) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const adminCount = await Admin.countDocuments();
    const hasAdmins = adminCount > 0;

    if (hasAdmins) {
      const authHeader = req.headers.authorization;
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required. Please login as super admin to create new admin accounts.',
        });
      }

      try {
        const token = authHeader.split(' ')[1];
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'shreeji-jwt-secret');
        const admin = await Admin.findById(decoded.id);
        
        if (!admin || admin.role !== 'super_admin' || !admin.isActive) {
          return res.status(403).json({ success: false, message: 'Only super admins can create new admin accounts.' });
        }

        const newAdmin = new Admin({
          name, email, password, phone,
          role: role || 'admin',
          permissions: permissions || ['manage_listings', 'view_analytics'],
          createdBy: admin._id,
        });

        await newAdmin.save();

        return res.status(201).json({
          success: true,
          message: 'Admin created successfully',
          admin: { id: newAdmin._id, name: newAdmin.name, email: newAdmin.email, role: newAdmin.role },
        });
      } catch (authError) {
        return res.status(401).json({ success: false, message: 'Invalid authentication token. Please login as super admin.' });
      }
    }

    const newAdmin = new Admin({
      name, email, password, phone,
      role: 'super_admin',
      permissions: [
        'manage_listings', 'verify_listings', 'manage_users',
        'manage_admins', 'view_analytics', 'manage_settings',
        'delete_listings', 'feature_listings',
      ],
    });

    await newAdmin.save();

    res.status(201).json({
      success: true,
      message: 'Super admin account created successfully',
      admin: { id: newAdmin._id, name: newAdmin.name, email: newAdmin.email, role: newAdmin.role },
    });

  } catch (error) {
    console.error('Register Error:', error);
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   GET /api/admin/me
 */
router.get('/me', verifyToken, async (req, res) => {
  res.json({
    success: true,
    admin: {
      id: req.admin._id,
      name: req.admin.name,
      email: req.admin.email,
      phone: req.admin.phone,
      role: req.admin.role,
      permissions: req.admin.permissions,
      lastLogin: req.admin.lastLogin,
    },
  });
});

/**
 * @route   GET /api/admin/dashboard
 */
router.get('/dashboard', verifyToken, checkPermission('view_analytics'), async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    const [
      totalListings,
      activeListings,
      pendingListings,
      soldListings,
      todayListings,
      monthlyListings,
      listingsByType,
      totalInquiries,
      todayInquiries,
      pendingInquiries,
      totalUsers,
      totalAgents,
      recentListings,
      recentInquiries,
    ] = await Promise.all([
      PropertyListing.countDocuments({ isDeleted: false }),
      PropertyListing.countDocuments({ status: 'active', isDeleted: false }),
      PropertyListing.countDocuments({ status: 'pending_review', isDeleted: false }),
      PropertyListing.countDocuments({ status: 'sold', isDeleted: false }),
      PropertyListing.countDocuments({ createdAt: { $gte: today }, isDeleted: false }),
      PropertyListing.countDocuments({ createdAt: { $gte: thisMonth }, isDeleted: false }),
      PropertyListing.aggregate([
        { $match: { isDeleted: false } },
        { $group: { _id: '$propertyType', count: { $sum: 1 } } },
      ]),
      Inquiry.countDocuments(),
      Inquiry.countDocuments({ createdAt: { $gte: today } }),
      Inquiry.countDocuments({ status: 'new' }),
      User.countDocuments({ isActive: true }),
      Agent.countDocuments({ isActive: true }),
      PropertyListing.find({ isDeleted: false })
        .sort({ createdAt: -1 })
        .limit(5)
        .select('listingId propertyType location status createdAt'),
      Inquiry.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate('listing', 'listingId propertyType')
        .select('name phone status createdAt'),
    ]);

    res.json({
      success: true,
      stats: {
        listings: {
          total: totalListings,
          active: activeListings,
          pending: pendingListings,
          sold: soldListings,
          today: todayListings,
          thisMonth: monthlyListings,
          byType: listingsByType.reduce((acc, curr) => {
            acc[curr._id] = curr.count;
            return acc;
          }, {}),
        },
        inquiries: {
          total: totalInquiries,
          today: todayInquiries,
          pending: pendingInquiries,
        },
        users: { total: totalUsers },
        agents: { total: totalAgents },
        recentListings,
        recentInquiries,
      },
    });

  } catch (error) {
    console.error('Dashboard Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   GET /api/admin/listings
 * @desc    Get ALL listings (any status) for admin panel
 */
router.get('/listings', verifyToken, checkPermission('manage_listings'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status, propertyType, search, sort = '-createdAt' } = req.query;

    const query = { isDeleted: false };
    if (status && status !== 'all') query.status = status;
    if (propertyType) query.propertyType = propertyType;
    if (search) {
      query.$or = [
        { listingId: { $regex: search, $options: 'i' } },
        { 'location.district': { $regex: search, $options: 'i' } },
        { 'location.taluka': { $regex: search, $options: 'i' } },
        { 'location.village': { $regex: search, $options: 'i' } },
        { 'contact.name': { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [listings, total] = await Promise.all([
      PropertyListing.find(query)
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit))
        .select('-documents.encryptionKey -internalNotes'),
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
    console.error('Admin Get Listings Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   PUT /api/admin/listings/:id
 * @desc    Admin update listing details
 */
router.put('/listings/:id', verifyToken, checkPermission('manage_listings'), validateMongoId, async (req, res) => {
  try {
    const listing = await PropertyListing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    const allowedFields = ['status', 'propertyType', 'location', 'area', 'pricing', 'description', 'features', 'ownership', 'availability'];
    allowedFields.forEach(field => {
      if (req.body[field] !== undefined) {
        listing[field] = req.body[field];
      }
    });

    await listing.save();

    res.json({
      success: true,
      message: 'Listing updated successfully',
      listing,
    });

  } catch (error) {
    console.error('Admin Update Listing Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   PUT /api/admin/listings/:id/verify
 */
router.put('/listings/:id/verify', verifyToken, checkPermission('verify_listings'), validateMongoId, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const listing = await PropertyListing.findById(req.params.id);
    
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    listing.verification = {
      status: status || 'verified',
      verifiedBy: req.admin._id,
      verifiedAt: new Date(),
      verificationNotes: notes,
    };

    if (status === 'verified') {
      listing.status = 'active';
    } else if (status === 'rejected') {
      listing.status = 'rejected';
      listing.verification.rejectionReason = notes;
    }

    await listing.save();

    res.json({
      success: true,
      message: `Listing ${status || 'verified'} successfully`,
      listing: {
        id: listing._id,
        listingId: listing.listingId,
        status: listing.status,
        verification: listing.verification,
      },
    });

  } catch (error) {
    console.error('Verify Listing Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   PUT /api/admin/listings/:id/feature
 */
router.put('/listings/:id/feature', verifyToken, checkPermission('feature_listings'), validateMongoId, async (req, res) => {
  try {
    const { featured, priority, duration } = req.body;
    const listing = await PropertyListing.findById(req.params.id);
    
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }

    listing.featured = {
      isFeatured: featured !== false,
      priority: priority || 0,
      featuredBy: req.admin._id,
      featuredUntil: duration ? new Date(Date.now() + duration * 24 * 60 * 60 * 1000) : null,
    };

    await listing.save();

    res.json({
      success: true,
      message: featured ? 'Listing featured successfully' : 'Listing unfeatured',
      listing: { id: listing._id, listingId: listing.listingId, featured: listing.featured },
    });

  } catch (error) {
    console.error('Feature Listing Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   DELETE /api/admin/listings/:id
 */
router.delete('/listings/:id', verifyToken, checkPermission('delete_listings'), validateMongoId, async (req, res) => {
  try {
    const listing = await PropertyListing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'Listing not found' });
    }
    await listing.softDelete(req.admin._id);
    res.json({ success: true, message: 'Listing deleted successfully' });
  } catch (error) {
    console.error('Delete Listing Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   GET /api/admin/users
 * @desc    Get all registered users
 */
router.get('/users', verifyToken, checkPermission('manage_users'), async (req, res) => {
  try {
    const { page = 1, limit = 20, search, isActive } = req.query;

    const query = {};
    if (isActive !== undefined) query.isActive = isActive === 'true';
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [users, total] = await Promise.all([
      User.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select('-password -passwordResetToken -emailVerificationToken -phoneOTP'),
      User.countDocuments(query),
    ]);

    res.json({
      success: true,
      users,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
    });

  } catch (error) {
    console.error('Get Users Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   PUT /api/admin/users/:id/toggle-status
 */
router.put('/users/:id/toggle-status', verifyToken, checkPermission('manage_users'), validateMongoId, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    user.isActive = !user.isActive;
    await user.save();

    res.json({
      success: true,
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user: { id: user._id, isActive: user.isActive },
    });
  } catch (error) {
    console.error('Toggle User Status Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   DELETE /api/admin/users/:id
 */
router.delete('/users/:id', verifyToken, checkRole('super_admin'), validateMongoId, async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete User Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   GET /api/admin/agents
 * @desc    Get all registered agents
 */
router.get('/agents', verifyToken, checkPermission('manage_users'), async (req, res) => {
  try {
    const { page = 1, limit = 20, search, status } = req.query;

    const query = {};
    if (status && status !== 'all') query['verification.status'] = status;
    if (search) {
      query.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
        { businessName: { $regex: search, $options: 'i' } },
      ];
    }

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [agents, total] = await Promise.all([
      Agent.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit))
        .select('-password -passwordResetToken -emailVerificationToken -phoneOTP'),
      Agent.countDocuments(query),
    ]);

    res.json({
      success: true,
      agents,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
    });

  } catch (error) {
    console.error('Get Agents Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   PUT /api/admin/agents/:id/verify
 */
router.put('/agents/:id/verify', verifyToken, checkPermission('manage_users'), validateMongoId, async (req, res) => {
  try {
    const { status, rejectionReason } = req.body;
    const agent = await Agent.findById(req.params.id);
    if (!agent) return res.status(404).json({ success: false, message: 'Agent not found' });

    agent.verification.status = status || 'verified';
    agent.verification.verifiedBy = req.admin._id;
    agent.verification.verifiedAt = new Date();
    if (rejectionReason) agent.verification.rejectionReason = rejectionReason;
    if (status === 'verified') agent.verification.badge = 'verified';

    await agent.save();

    res.json({
      success: true,
      message: `Agent ${status || 'verified'} successfully`,
      agent: { id: agent._id, verification: agent.verification },
    });
  } catch (error) {
    console.error('Verify Agent Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   PUT /api/admin/agents/:id/toggle-status
 */
router.put('/agents/:id/toggle-status', verifyToken, checkPermission('manage_users'), validateMongoId, async (req, res) => {
  try {
    const agent = await Agent.findById(req.params.id);
    if (!agent) return res.status(404).json({ success: false, message: 'Agent not found' });

    agent.isActive = !agent.isActive;
    await agent.save();

    res.json({
      success: true,
      message: `Agent ${agent.isActive ? 'activated' : 'deactivated'} successfully`,
      agent: { id: agent._id, isActive: agent.isActive },
    });
  } catch (error) {
    console.error('Toggle Agent Status Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   GET /api/admin/inquiries
 */
router.get('/inquiries', verifyToken, checkPermission('manage_listings'), async (req, res) => {
  try {
    const { page = 1, limit = 20, status, priority, assignedTo } = req.query;

    const query = {};
    if (status && status !== 'all') query.status = status;
    if (priority) query.priority = priority;
    if (assignedTo) query.assignedTo = assignedTo;

    const skip = (parseInt(page) - 1) * parseInt(limit);

    const [inquiries, total] = await Promise.all([
      Inquiry.find(query)
        .populate('listing', 'listingId propertyType location')
        .populate('assignedTo', 'name')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit)),
      Inquiry.countDocuments(query),
    ]);

    res.json({
      success: true,
      inquiries,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
    });

  } catch (error) {
    console.error('Get Inquiries Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   PUT /api/admin/inquiries/:id
 */
router.put('/inquiries/:id', verifyToken, checkPermission('manage_listings'), validateMongoId, async (req, res) => {
  try {
    const { status, followUp, assignedTo, priority, internalNotes } = req.body;
    const inquiry = await Inquiry.findById(req.params.id);
    
    if (!inquiry) return res.status(404).json({ success: false, message: 'Inquiry not found' });

    if (status) inquiry.status = status;
    if (priority) inquiry.priority = priority;
    if (internalNotes) inquiry.internalNotes = internalNotes;
    if (assignedTo) { inquiry.assignedTo = assignedTo; inquiry.assignedAt = new Date(); }

    if (followUp) {
      inquiry.followUps.push({
        note: followUp.note,
        action: followUp.action,
        nextFollowUp: followUp.nextFollowUp,
        addedBy: req.admin._id,
      });
    }

    await inquiry.save();
    res.json({ success: true, message: 'Inquiry updated successfully', inquiry });

  } catch (error) {
    console.error('Update Inquiry Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   GET /api/admin/admins
 */
router.get('/admins', verifyToken, checkRole('super_admin'), async (req, res) => {
  try {
    const admins = await Admin.find({})
      .select('-password')
      .populate('createdBy', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      admins: admins.map(admin => ({
        id: admin._id,
        name: admin.name,
        email: admin.email,
        phone: admin.phone,
        role: admin.role,
        permissions: admin.permissions,
        isActive: admin.isActive,
        lastLogin: admin.lastLogin,
        createdAt: admin.createdAt,
        createdBy: admin.createdBy ? { name: admin.createdBy.name, email: admin.createdBy.email } : null,
      })),
    });
  } catch (error) {
    console.error('Get Admins Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   PUT /api/admin/admins/:id/toggle-status
 */
router.put('/admins/:id/toggle-status', verifyToken, checkRole('super_admin'), validateMongoId, async (req, res) => {
  try {
    const { isActive } = req.body;
    const admin = await Admin.findById(req.params.id);
    
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found' });

    if (admin._id.toString() === req.admin._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot deactivate your own account' });
    }

    admin.isActive = isActive !== undefined ? isActive : !admin.isActive;
    await admin.save();

    res.json({
      success: true,
      message: `Admin ${admin.isActive ? 'activated' : 'deactivated'} successfully`,
      admin: { id: admin._id, name: admin.name, email: admin.email, isActive: admin.isActive },
    });
  } catch (error) {
    console.error('Toggle Admin Status Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   DELETE /api/admin/admins/:id
 */
router.delete('/admins/:id', verifyToken, checkRole('super_admin'), validateMongoId, async (req, res) => {
  try {
    const admin = await Admin.findById(req.params.id);
    if (!admin) return res.status(404).json({ success: false, message: 'Admin not found' });

    if (admin._id.toString() === req.admin._id.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot delete your own account' });
    }

    if (admin.role === 'super_admin') {
      return res.status(400).json({ success: false, message: 'Cannot delete super admin account' });
    }

    await Admin.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Admin deleted successfully' });
  } catch (error) {
    console.error('Delete Admin Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;

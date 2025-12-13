import express from 'express';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import User from '../models/User.js';
import Agent from '../models/Agent.js';
import otpService from '../services/otpService.js';

const router = express.Router();

// Generate JWT Token
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'shreeji-jwt-secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Generate Refresh Token
const generateRefreshToken = (id, role) => {
  return jwt.sign(
    { id, role, type: 'refresh' },
    process.env.JWT_REFRESH_SECRET || 'shreeji-refresh-secret',
    { expiresIn: '30d' }
  );
};

/**
 * ====================
 * USER AUTHENTICATION
 * ====================
 */

/**
 * @route   POST /api/auth/user/register
 * @desc    Register new user
 * @access  Public
 */
router.post('/user/register', async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password } = req.body;

    // Validate required fields
    if (!firstName || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    // Check if user exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: existingUser.email === email 
          ? 'Email already registered' 
          : 'Phone number already registered',
      });
    }

    // Create user
    const user = new User({
      firstName,
      lastName,
      email,
      phone,
      password,
    });

    await user.save();

    // Generate tokens
    const token = generateToken(user._id, 'user');
    const refreshToken = generateRefreshToken(user._id, 'user');

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      refreshToken,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        isPhoneVerified: user.isPhoneVerified,
        isEmailVerified: user.isEmailVerified,
      },
    });

  } catch (error) {
    console.error('User Register Error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email or phone already exists',
      });
    }
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }
    
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   POST /api/auth/user/login
 * @desc    User login (email or phone)
 * @access  Public
 */
router.post('/user/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email/phone and password',
      });
    }

    // Find user by email or phone
    const isEmail = identifier.includes('@');
    const query = isEmail ? { email: identifier } : { phone: identifier };
    
    const user = await User.findOne(query).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Check if account is locked
    if (user.isLocked()) {
      return res.status(423).json({
        success: false,
        message: 'Account temporarily locked. Please try again later.',
      });
    }

    // Check if active
    if (!user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated',
      });
    }

    // Verify password
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      await user.incrementLoginAttempts();
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Reset login attempts
    await user.resetLoginAttempts();

    // Generate tokens
    const token = generateToken(user._id, 'user');
    const refreshToken = generateRefreshToken(user._id, 'user');

    res.json({
      success: true,
      message: 'Login successful',
      token,
      refreshToken,
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        avatar: user.avatar,
        isPhoneVerified: user.isPhoneVerified,
        isEmailVerified: user.isEmailVerified,
        preferences: user.preferences,
      },
    });

  } catch (error) {
    console.error('User Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * ====================
 * AGENT AUTHENTICATION
 * ====================
 */

/**
 * @route   POST /api/auth/agent/register
 * @desc    Register new agent
 * @access  Public
 */
router.post('/agent/register', async (req, res) => {
  try {
    const { 
      firstName, 
      lastName, 
      email, 
      phone, 
      password,
      businessName,
      specializations,
      serviceAreas,
      experience,
    } = req.body;

    // Validate required fields
    if (!firstName || !lastName || !email || !phone || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    // Check if agent exists
    const existingAgent = await Agent.findOne({
      $or: [{ email }, { phone }],
    });

    if (existingAgent) {
      return res.status(400).json({
        success: false,
        message: existingAgent.email === email 
          ? 'Email already registered' 
          : 'Phone number already registered',
      });
    }

    // Create agent
    const agent = new Agent({
      firstName,
      lastName,
      email,
      phone,
      password,
      businessName,
      specializations: specializations || ['agricultural', 'commercial'],
      serviceAreas: serviceAreas || ['Anand'],
      experience: experience || { years: 0 },
    });

    await agent.save();

    // Generate tokens
    const token = generateToken(agent._id, 'agent');
    const refreshToken = generateRefreshToken(agent._id, 'agent');

    res.status(201).json({
      success: true,
      message: 'Agent registration successful. Verification pending.',
      token,
      refreshToken,
      agent: {
        id: agent._id,
        agentId: agent.agentId,
        firstName: agent.firstName,
        lastName: agent.lastName,
        email: agent.email,
        phone: agent.phone,
        businessName: agent.businessName,
        verification: agent.verification,
        isPhoneVerified: agent.isPhoneVerified,
      },
    });

  } catch (error) {
    console.error('Agent Register Error:', error);
    
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Email or phone already exists',
      });
    }
    
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map(e => e.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }
    
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   POST /api/auth/agent/login
 * @desc    Agent login
 * @access  Public
 */
router.post('/agent/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email/phone and password',
      });
    }

    // Find agent by email or phone
    const isEmail = identifier.includes('@');
    const query = isEmail ? { email: identifier } : { phone: identifier };
    
    const agent = await Agent.findOne(query).select('+password');

    if (!agent) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Check if account is locked
    if (agent.isLocked()) {
      return res.status(423).json({
        success: false,
        message: 'Account temporarily locked. Please try again later.',
      });
    }

    // Check if active
    if (!agent.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Account is deactivated. Contact support.',
      });
    }

    // Check if suspended
    if (agent.verification.status === 'suspended') {
      return res.status(401).json({
        success: false,
        message: 'Account suspended. Contact support.',
      });
    }

    // Verify password
    const isMatch = await agent.comparePassword(password);

    if (!isMatch) {
      await agent.incrementLoginAttempts();
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials',
      });
    }

    // Reset login attempts
    await agent.resetLoginAttempts();

    // Generate tokens
    const token = generateToken(agent._id, 'agent');
    const refreshToken = generateRefreshToken(agent._id, 'agent');

    res.json({
      success: true,
      message: 'Login successful',
      token,
      refreshToken,
      agent: {
        id: agent._id,
        agentId: agent.agentId,
        firstName: agent.firstName,
        lastName: agent.lastName,
        businessName: agent.businessName,
        email: agent.email,
        phone: agent.phone,
        avatar: agent.avatar,
        verification: agent.verification,
        subscription: agent.subscription,
        stats: agent.stats,
        isPhoneVerified: agent.isPhoneVerified,
      },
    });

  } catch (error) {
    console.error('Agent Login Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * ====================
 * COMMON AUTH ROUTES
 * ====================
 */

/**
 * @route   POST /api/auth/send-otp
 * @desc    Send OTP for phone verification
 * @access  Public
 */
router.post('/send-otp', async (req, res) => {
  try {
    const { phone, type = 'user' } = req.body;

    if (!phone || !/^[6-9]\d{9}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid phone number',
      });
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
 * @route   POST /api/auth/verify-otp
 * @desc    Verify OTP and update phone verification status
 * @access  Public
 */
router.post('/verify-otp', async (req, res) => {
  try {
    const { phone, otp, type = 'user', userId } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Phone and OTP required',
      });
    }

    const result = await otpService.verifyOTP(phone, otp);

    if (result.success && userId) {
      // Update verification status
      const Model = type === 'agent' ? Agent : User;
      await Model.findByIdAndUpdate(userId, {
        isPhoneVerified: true,
        $unset: { phoneOTP: 1, phoneOTPExpiry: 1 },
      });
    }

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
 * @route   POST /api/auth/verify-phone-otp
 * @desc    Login directly with phone OTP (creates account if doesn't exist)
 * @access  Public
 */
router.post('/verify-phone-otp', async (req, res) => {
  try {
    const { phone, otp, userType = 'user' } = req.body;

    if (!phone || !otp) {
      return res.status(400).json({
        success: false,
        message: 'Phone and OTP required',
      });
    }

    // Verify OTP
    const result = await otpService.verifyOTP(phone, otp);

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Find or create user/agent
    const Model = userType === 'agent' ? Agent : User;
    let account = await Model.findOne({ phone });

    if (!account) {
      // Create new account with phone login
      account = new Model({
        firstName: 'User',
        lastName: phone.slice(-4),
        phone,
        email: `${phone}@phone.shreeji.com`, // Placeholder email
        password: crypto.randomBytes(16).toString('hex'), // Random password
        isPhoneVerified: true,
      });
      await account.save();
    } else {
      // Update phone verification status
      account.isPhoneVerified = true;
      await account.save();
    }

    // Generate tokens
    const token = generateToken(account._id, userType);
    const refreshToken = generateRefreshToken(account._id, userType);

    const responseData = userType === 'agent' ? {
      id: account._id,
      agentId: account.agentId,
      firstName: account.firstName,
      lastName: account.lastName,
      phone: account.phone,
      isPhoneVerified: account.isPhoneVerified,
    } : {
      id: account._id,
      firstName: account.firstName,
      lastName: account.lastName,
      phone: account.phone,
      isPhoneVerified: account.isPhoneVerified,
    };

    res.json({
      success: true,
      message: 'Phone login successful',
      token,
      refreshToken,
      [userType]: responseData,
    });

  } catch (error) {
    console.error('Verify Phone OTP Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   POST /api/auth/verify-reset-otp
 * @desc    Verify OTP for password reset
 * @access  Public
 */
router.post('/verify-reset-otp', async (req, res) => {
  try {
    const { method, email, phone, otp } = req.body;

    if (!otp || (!email && !phone)) {
      return res.status(400).json({
        success: false,
        message: 'OTP and email/phone required',
      });
    }

    // Verify OTP
    const identifier = method === 'email' ? email : phone;
    const result = await otpService.verifyOTP(identifier, otp);

    if (!result.success) {
      return res.status(400).json(result);
    }

    // Generate reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const hashedToken = crypto.createHash('sha256').update(resetToken).digest('hex');

    // Find account and store reset token
    const query = method === 'email' ? { email } : { phone };
    const user = await User.findOne(query);
    const agent = await Agent.findOne(query);
    const account = user || agent;

    if (account) {
      account.passwordResetToken = hashedToken;
      account.passwordResetExpiry = Date.now() + 15 * 60 * 1000; // 15 minutes
      await account.save({ validateBeforeSave: false });
    }

    res.json({
      success: true,
      message: 'OTP verified',
      resetToken,
    });

  } catch (error) {
    console.error('Verify Reset OTP Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   POST /api/auth/forgot-password
 * @desc    Request password reset (send OTP via email or phone)
 * @access  Public
 */
router.post('/forgot-password', async (req, res) => {
  try {
    const { method, email, phone, type = 'user' } = req.body;

    const identifier = method === 'email' ? email : phone;

    if (!identifier) {
      return res.status(400).json({
        success: false,
        message: 'Please provide email or phone',
      });
    }

    // Check if account exists
    const query = method === 'email' ? { email } : { phone };
    const user = await User.findOne(query);
    const agent = await Agent.findOne(query);
    const account = user || agent;

    if (!account) {
      // Don't reveal if account exists, but still return success
      return res.json({
        success: true,
        message: 'If an account exists, you will receive reset instructions',
      });
    }

    // Send OTP
    const result = await otpService.sendOTP(identifier);

    if (result.success) {
      res.json({
        success: true,
        message: method === 'email' 
          ? 'OTP sent to your email' 
          : 'OTP sent to your phone',
      });
    } else {
      res.status(400).json(result);
    }

  } catch (error) {
    console.error('Forgot Password Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   POST /api/auth/reset-password
 * @desc    Reset password using token
 * @access  Public
 */
router.post('/reset-password', async (req, res) => {
  try {
    const { resetToken, token, newPassword, password } = req.body;
    const resetTokenValue = resetToken || token;
    const passwordValue = newPassword || password;

    if (!resetTokenValue || !passwordValue) {
      return res.status(400).json({
        success: false,
        message: 'Token and new password required',
      });
    }

    if (passwordValue.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters',
      });
    }

    // Hash the token to compare
    const hashedToken = crypto.createHash('sha256').update(resetTokenValue).digest('hex');

    // Try to find in both User and Agent models
    let account = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpiry: { $gt: Date.now() },
    });

    if (!account) {
      account = await Agent.findOne({
        passwordResetToken: hashedToken,
        passwordResetExpiry: { $gt: Date.now() },
      });
    }

    if (!account) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset token',
      });
    }

    // Update password
    account.password = passwordValue;
    account.passwordResetToken = undefined;
    account.passwordResetExpiry = undefined;
    await account.save();

    res.json({
      success: true,
      message: 'Password reset successful',
    });

  } catch (error) {
    console.error('Reset Password Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Refresh access token
 * @access  Public
 */
router.post('/refresh-token', async (req, res) => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      return res.status(400).json({
        success: false,
        message: 'Refresh token required',
      });
    }

    // Verify refresh token
    const decoded = jwt.verify(
      refreshToken,
      process.env.JWT_REFRESH_SECRET || 'shreeji-refresh-secret'
    );

    if (decoded.type !== 'refresh') {
      return res.status(401).json({
        success: false,
        message: 'Invalid refresh token',
      });
    }

    // Generate new access token
    const newToken = generateToken(decoded.id, decoded.role);

    res.json({
      success: true,
      token: newToken,
    });

  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired refresh token',
      });
    }
    console.error('Refresh Token Error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

export default router;


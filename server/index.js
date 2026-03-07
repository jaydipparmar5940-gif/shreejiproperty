import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

import connectDB from './config/database.js';
import propertyListingRoutes from './routes/propertyListing.js';
import adminRoutes from './routes/admin.js';
import inquiryRoutes from './routes/inquiry.js';
import authRoutes from './routes/auth.js';
import documentService from './services/documentService.js';
import logger from './utils/logger.js';

// ES Module dirname workaround
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 8080;

// Create necessary directories
const dirs = ['uploads', 'uploads/documents', 'uploads/photos', 'uploads/encrypted', 'uploads/temp', 'logs'];
dirs.forEach(dir => {
  const dirPath = path.join(__dirname, dir);
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
});

// Connect to MongoDB
connectDB();

// Initialize document service
documentService.init();

// Trust proxy for rate limiting behind reverse proxy
app.set('trust proxy', 1);

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: false, // Disable for development
}));

// CORS configuration
const corsOptions = {
  origin: function (origin, callback) {
    const allowedOrigins = [
      'http://localhost:8080',
      'http://localhost:8081',
      'http://localhost:5173',
      'http://localhost:5174',
      'http://localhost:3000',
      'http://127.0.0.1:8080',
      'http://127.0.0.1:8081',
      'http://127.0.0.1:5173',
      'http://127.0.0.1:5174',
      'http://127.0.0.1:3000',
      'https://shreejiproperty.com',
      'https://www.shreejiproperty.com',
      'https://shreejiproperty.vercel.app',
      process.env.FRONTEND_URL,
    ].filter(Boolean);
    
    if (process.env.NODE_ENV !== 'production' && origin) {
      console.log('📦 CORS Request from:', origin);
    }

    // Allow requests with no origin (mobile apps, curl, etc)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.warn('🚫 CORS Blocked origin:', origin);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  exposedHeaders: ['X-Total-Count', 'X-Page', 'X-Limit'],
};
app.use(cors(corsOptions));

// Rate limiting - General
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 200, // Limit each IP to 200 requests per windowMs
  message: { success: false, message: 'Too many requests, please try again later' },
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => req.path === '/health',
});
app.use('/api/', generalLimiter);

// Rate limiting - Auth (stricter)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // 10 login attempts per 15 minutes
  message: { success: false, message: 'Too many login attempts, please try again later' },
});
app.use('/api/admin/login', authLimiter);

// Rate limiting - OTP (strictest)
const otpLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 3, // 3 OTP requests per minute
  message: { success: false, message: 'Too many OTP requests, please wait' },
});
app.use('/api/listings/send-otp', otpLimiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression
app.use(compression());

// Logging
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', { stream: logger.stream }));
}

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
    version: '1.0.0',
  });
});

// API Info endpoint
app.get('/api', (req, res) => {
  res.json({
    name: 'Shreeji Property API',
    version: '1.0.0',
    description: 'World-class property listing and management API',
    endpoints: {
      listings: '/api/listings',
      admin: '/api/admin',
      inquiries: '/api/inquiries',
      health: '/health',
    },
    documentation: '/api/docs',
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/listings', propertyListingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/inquiries', inquiryRoutes);

// Serve uploaded files (with security for sensitive docs)
app.use('/uploads', (req, res, next) => {
  // Don't serve encrypted files directly
  if (req.path.includes('/encrypted/')) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  next();
}, express.static(path.join(__dirname, 'uploads')));

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    success: false, 
    message: 'Route not found',
    path: req.path,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  // Log error
  logger.error(err.stack || err.message);

  // CORS error
  if (err.message === 'Not allowed by CORS') {
    return res.status(403).json({
      success: false,
      message: 'CORS not allowed for this origin',
    });
  }

  // Multer errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({
      success: false,
      message: 'File size too large. Maximum 10MB allowed.',
    });
  }

  if (err.code === 'LIMIT_FILE_COUNT') {
    return res.status(400).json({
      success: false,
      message: 'Too many files. Maximum 10 files allowed.',
    });
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message);
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: messages,
    });
  }

  // Mongoose duplicate key error
  if (err.code === 11000) {
    return res.status(400).json({
      success: false,
      message: 'Duplicate entry found',
    });
  }

  // Default error
  res.status(err.status || 500).json({
    success: false,
    message: process.env.NODE_ENV === 'production' 
      ? 'Internal server error' 
      : err.message,
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received. Shutting down gracefully...');
  process.exit(0);
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection:', reason);
});

// Start server
app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════╗
║                                                               ║
║   🏠 SHREEJI PROPERTY API SERVER                              ║
║                                                               ║
║   ┌─────────────────────────────────────────────────────────┐ ║
║   │  Port:        ${PORT}                                      │ ║
║   │  Mode:        ${(process.env.NODE_ENV || 'development').padEnd(20)}          │ ║
║   │  MongoDB:     ${process.env.MONGODB_URI ? 'Connected' : 'localhost:27017'}                    │ ║
║   └─────────────────────────────────────────────────────────┘ ║
║                                                               ║
║   📍 API ENDPOINTS:                                           ║
║   ├── GET    /health              - Health check              ║
║   ├── GET    /api                 - API info                  ║
║   │                                                           ║
║   ├── LISTINGS                                                ║
║   │   ├── POST   /api/listings/send-otp                       ║
║   │   ├── POST   /api/listings/verify-otp                     ║
║   │   ├── POST   /api/listings/upload-document                ║
║   │   ├── POST   /api/listings                                ║
║   │   ├── GET    /api/listings                                ║
║   │   ├── GET    /api/listings/:id                            ║
║   │   └── GET    /api/listings/nearby/:lat/:lng               ║
║   │                                                           ║
║   ├── ADMIN                                                   ║
║   │   ├── POST   /api/admin/login                             ║
║   │   ├── POST   /api/admin/register                          ║
║   │   ├── GET    /api/admin/me                                ║
║   │   ├── GET    /api/admin/dashboard                         ║
║   │   ├── PUT    /api/admin/listings/:id/verify               ║
║   │   ├── PUT    /api/admin/listings/:id/feature              ║
║   │   └── DELETE /api/admin/listings/:id                      ║
║   │                                                           ║
║   └── INQUIRIES                                               ║
║       ├── POST   /api/inquiries                               ║
║       └── GET    /api/inquiries/check/:listingId/:phone       ║
║                                                               ║
║   📝 Run 'npm run seed' to create initial admin & data        ║
║                                                               ║
╚═══════════════════════════════════════════════════════════════╝
  `);
});

export default app;


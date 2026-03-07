import { body, param, query, validationResult } from 'express-validator';

/**
 * Validation Error Handler
 */
export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map(e => ({
        field: e.path,
        message: e.msg,
      })),
    });
  }
  
  next();
};

/**
 * Property Listing Validators
 */
export const validateCreateListing = [
  body('propertyType')
    .isIn(['agricultural', 'commercial', 'industrial', 'residential', 'mixed'])
    .withMessage('Invalid property type'),
  
  body('location.village')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Village name too long'),
  
  body('area.value')
    .isFloat({ min: 0.01 })
    .withMessage('Area must be greater than 0'),
  
  body('area.unit')
    .isIn(['vigha', 'bigha', 'acre', 'sqft', 'sqm', 'hectare', 'gunta'])
    .withMessage('Invalid area unit'),
  
  body('pricing.amount')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Price must be a positive number'),
  
  body('contact.name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be 2-100 characters'),
  
  body('contact.phone')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Invalid Indian mobile number'),
  
  body('contact.email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
  
  body('description')
    .optional()
    .trim()
    .isLength({ max: 5000 })
    .withMessage('Description too long'),
  
  body('geoLocation.lat')
    .optional()
    .isFloat({ min: -90, max: 90 })
    .withMessage('Invalid latitude'),
  
  body('geoLocation.lng')
    .optional()
    .isFloat({ min: -180, max: 180 })
    .withMessage('Invalid longitude'),
  
  handleValidationErrors,
];

/**
 * OTP Validators
 */
export const validateSendOTP = [
  body('phone')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Invalid Indian mobile number'),
  
  handleValidationErrors,
];

export const validateVerifyOTP = [
  body('phone')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Invalid Indian mobile number'),
  
  body('otp')
    .isLength({ min: 6, max: 6 })
    .isNumeric()
    .withMessage('OTP must be 6 digits'),
  
  handleValidationErrors,
];

/**
 * Inquiry Validators
 */
export const validateInquiry = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be 2-100 characters'),
  
  body('phone')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Invalid Indian mobile number'),
  
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
  
  body('message')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Message too long'),
  
  handleValidationErrors,
];

/**
 * Admin Validators
 */
export const validateAdminLogin = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
  
  body('password')
    .isLength({ min: 1 })
    .withMessage('Password is required'),
  
  handleValidationErrors,
];

export const validateAdminCreate = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage('Name must be 2-100 characters'),
  
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
  
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
    .withMessage('Password must contain uppercase, lowercase, and number'),
  
  body('role')
    .optional()
    .isIn(['admin', 'moderator', 'viewer'])
    .withMessage('Invalid role'),
  
  handleValidationErrors,
];

/**
 * Query Validators
 */
export const validateListingQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be 1-100'),
  
  query('propertyType')
    .optional()
    .isIn(['agricultural', 'commercial', 'industrial', 'residential', 'mixed'])
    .withMessage('Invalid property type'),
  
  query('sort')
    .optional()
    .isIn(['newest', 'oldest', 'price_low', 'price_high', 'area_low', 'area_high'])
    .withMessage('Invalid sort option'),
  
  handleValidationErrors,
];

/**
 * ID Validators
 */
export const validateMongoId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid ID format'),
  
  handleValidationErrors,
];

export default {
  handleValidationErrors,
  validateCreateListing,
  validateSendOTP,
  validateVerifyOTP,
  validateInquiry,
  validateAdminLogin,
  validateAdminCreate,
  validateListingQuery,
  validateMongoId,
};


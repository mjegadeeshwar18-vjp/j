const { body, validationResult } = require('express-validator');

// Handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      status: 'error',
      message: 'Validation Error',
      errors: errors.array()
    });
  }
  next();
};

// Validation rules
const validateContact = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ max: 50 })
    .withMessage('Name cannot exceed 50 characters'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('subject')
    .trim()
    .notEmpty()
    .withMessage('Subject is required')
    .isLength({ max: 100 })
    .withMessage('Subject cannot exceed 100 characters'),
  body('message')
    .trim()
    .notEmpty()
    .withMessage('Message is required')
    .isLength({ max: 1000 })
    .withMessage('Message cannot exceed 1000 characters'),
  handleValidationErrors
];

const validateBooking = [
  body('packageId')
    .isMongoId()
    .withMessage('Valid package ID is required'),
  body('user.name')
    .trim()
    .notEmpty()
    .withMessage('Name is required'),
  body('user.email')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('user.phone')
    .matches(/^[6-9]\d{9}$/)
    .withMessage('Valid Indian phone number is required'),
  body('travelDetails.startDate')
    .isISO8601()
    .withMessage('Valid start date is required')
    .toDate(),
  body('travelDetails.groupSize.adults')
    .isInt({ min: 1 })
    .withMessage('At least 1 adult is required'),
  handleValidationErrors
];

const validateRegistration = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required'),
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  handleValidationErrors
];

const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Valid email is required')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors
];

const validateDestination = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Destination name is required'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required'),
  body('category')
    .isIn(['wildlife', 'hills', 'beaches', 'forests', 'heritage'])
    .withMessage('Valid category is required'),
  body('price')
    .isNumeric()
    .withMessage('Valid price is required'),
  handleValidationErrors
];

module.exports = {
  validateContact,
  validateBooking,
  validateRegistration,
  validateLogin,
  validateDestination
};
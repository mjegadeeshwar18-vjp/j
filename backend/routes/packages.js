const express = require('express');
const router = express.Router();
const Package = require('../models/Package');
const { auth, authorize } = require('../middleware/auth');

// @route   GET /api/packages
// @desc    Get all packages
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      type,
      minPrice,
      maxPrice,
      minDuration,
      maxDuration,
      difficulty,
      featured,
      page = 1,
      limit = 12,
      sort = '-rating.average'
    } = req.query;

    const filter = { isActive: true };

    if (type) filter.type = type;
    if (minPrice || maxPrice) {
      filter['price.basePrice'] = {};
      if (minPrice) filter['price.basePrice'].$gte = Number(minPrice);
      if (maxPrice) filter['price.basePrice'].$lte = Number(maxPrice);
    }
    if (minDuration || maxDuration) {
      filter['duration.days'] = {};
      if (minDuration) filter['duration.days'].$gte = Number(minDuration);
      if (maxDuration) filter['duration.days'].$lte = Number(maxDuration);
    }
    if (difficulty) filter.difficulty = difficulty;
    if (featured) filter.featured = featured === 'true';

    const packages = await Package.find(filter)
      .populate('destinations.destination', 'name images location')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Package.countDocuments(filter);

    res.json({
      status: 'success',
      results: packages.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: packages
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error'
    });
  }
});

// @route   GET /api/packages/:id
// @desc    Get single package
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const package = await Package.findById(req.params.id)
      .populate('destinations.destination')
      .populate('reviews.user', 'name profile.avatar');

    if (!package || !package.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Package not found'
      });
    }

    res.json({
      status: 'success',
      data: package
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error'
    });
  }
});

// @route   GET /api/packages/featured/list
// @desc    Get featured packages
// @access  Public
router.get('/featured/list', async (req, res) => {
  try {
    const { limit = 6 } = req.query;
    const packages = await Package.getFeatured(Number(limit));

    res.json({
      status: 'success',
      results: packages.length,
      data: packages
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error'
    });
  }
});

// @route   POST /api/packages
// @desc    Create new package
// @access  Private (Admin only)
router.post('/', [auth, authorize('admin', 'manager')], async (req, res) => {
  try {
    const package = await Package.create({
      ...req.body,
      createdBy: req.user.id
    });

    res.status(201).json({
      status: 'success',
      message: 'Package created successfully',
      data: package
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

module.exports = router;
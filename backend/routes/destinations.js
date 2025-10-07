const express = require('express');
const router = express.Router();
const Destination = require('../models/Destination');
const { auth, authorize } = require('../middleware/auth');
const { validateDestination } = require('../middleware/validation');
const upload = require('../middleware/upload');

// @route   GET /api/destinations
// @desc    Get all destinations with filters
// @access  Public
router.get('/', async (req, res) => {
  try {
    const {
      category,
      minPrice,
      maxPrice,
      minRating,
      featured,
      district,
      page = 1,
      limit = 12,
      sort = '-rating'
    } = req.query;

    // Build filter object
    const filter = { isActive: true };

    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (minRating) filter.rating = { $gte: Number(minRating) };
    if (featured) filter.featured = featured === 'true';
    if (district) filter['location.district'] = new RegExp(district, 'i');

    // Execute query with pagination
    const destinations = await Destination.find(filter)
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .select('-__v');

    // Get total count for pagination
    const total = await Destination.countDocuments(filter);

    res.json({
      status: 'success',
      results: destinations.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: destinations
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @route   GET /api/destinations/:id
// @desc    Get single destination
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const destination = await Destination.findById(req.params.id);

    if (!destination || !destination.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Destination not found'
      });
    }

    res.json({
      status: 'success',
      data: destination
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error'
    });
  }
});

// @route   GET /api/destinations/category/:category
// @desc    Get destinations by category
// @access  Public
router.get('/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const { limit = 6 } = req.query;

    const destinations = await Destination.getByCategory(category)
      .limit(Number(limit));

    res.json({
      status: 'success',
      results: destinations.length,
      data: destinations
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error'
    });
  }
});

// @route   GET /api/destinations/featured/list
// @desc    Get featured destinations
// @access  Public
router.get('/featured/list', async (req, res) => {
  try {
    const { limit = 6 } = req.query;

    const destinations = await Destination.find({ 
      featured: true, 
      isActive: true 
    })
    .sort({ rating: -1 })
    .limit(Number(limit));

    res.json({
      status: 'success',
      results: destinations.length,
      data: destinations
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error'
    });
  }
});

// @route   POST /api/destinations
// @desc    Create new destination
// @access  Private (Admin only)
router.post('/', [
  auth,
  authorize('admin', 'manager'),
  upload.array('images', 10),
  validateDestination
], async (req, res) => {
  try {
    const destinationData = req.body;

    // Handle image uploads if any
    if (req.files && req.files.length > 0) {
      destinationData.images = req.files.map(file => ({
        url: file.path,
        cloudinaryId: file.filename,
        alt: destinationData.name
      }));
    }

    const destination = await Destination.create(destinationData);

    res.status(201).json({
      status: 'success',
      message: 'Destination created successfully',
      data: destination
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   PUT /api/destinations/:id
// @desc    Update destination
// @access  Private (Admin only)
router.put('/:id', [
  auth,
  authorize('admin', 'manager'),
  upload.array('images', 10)
], async (req, res) => {
  try {
    const destination = await Destination.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!destination) {
      return res.status(404).json({
        status: 'error',
        message: 'Destination not found'
      });
    }

    res.json({
      status: 'success',
      message: 'Destination updated successfully',
      data: destination
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   DELETE /api/destinations/:id
// @desc    Delete destination (soft delete)
// @access  Private (Admin only)
router.delete('/:id', [auth, authorize('admin')], async (req, res) => {
  try {
    const destination = await Destination.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!destination) {
      return res.status(404).json({
        status: 'error',
        message: 'Destination not found'
      });
    }

    res.json({
      status: 'success',
      message: 'Destination deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error'
    });
  }
});

// @route   POST /api/destinations/:id/review
// @desc    Add review to destination
// @access  Private
router.post('/:id/review', auth, async (req, res) => {
  try {
    const { rating } = req.body;

    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({
        status: 'error',
        message: 'Rating must be between 1 and 5'
      });
    }

    const destination = await Destination.findById(req.params.id);

    if (!destination) {
      return res.status(404).json({
        status: 'error',
        message: 'Destination not found'
      });
    }

    await destination.addReview(rating);

    res.json({
      status: 'success',
      message: 'Review added successfully',
      data: {
        rating: destination.rating,
        reviewCount: destination.reviewCount
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error'
    });
  }
});

module.exports = router;
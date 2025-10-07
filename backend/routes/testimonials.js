const express = require('express');
const router = express.Router();
const Testimonial = require('../models/Testimonial');
const { auth, authorize } = require('../middleware/auth');

// @route   GET /api/testimonials
// @desc    Get approved testimonials
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { featured, limit = 10, page = 1 } = req.query;

    const filter = { 
      approved: true, 
      isActive: true 
    };

    if (featured === 'true') {
      filter.featured = true;
    }

    const testimonials = await Testimonial.find(filter)
      .populate('experience.packageId', 'name type')
      .sort({ featured: -1, createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    res.json({
      status: 'success',
      results: testimonials.length,
      data: testimonials
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error'
    });
  }
});

// @route   POST /api/testimonials
// @desc    Submit testimonial
// @access  Public
router.post('/', async (req, res) => {
  try {
    const testimonial = await Testimonial.create(req.body);

    res.status(201).json({
      status: 'success',
      message: 'Testimonial submitted successfully. It will be reviewed before publishing.',
      data: testimonial
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

module.exports = router;
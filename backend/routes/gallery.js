const express = require('express');
const router = express.Router();
const Gallery = require('../models/Gallery');
const { auth, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// @route   GET /api/gallery
// @desc    Get gallery images
// @access  Public
router.get('/', async (req, res) => {
  try {
    const { 
      category, 
      featured, 
      page = 1, 
      limit = 20,
      sort = '-createdAt'
    } = req.query;

    const filter = { isActive: true };

    if (category) filter.category = category;
    if (featured === 'true') filter.featured = true;

    const images = await Gallery.find(filter)
      .populate('location.destination', 'name')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Gallery.countDocuments(filter);

    res.json({
      status: 'success',
      results: images.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: images
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error'
    });
  }
});

// @route   POST /api/gallery
// @desc    Upload gallery image
// @access  Private (Admin)
router.post('/', [
  auth, 
  authorize('admin', 'manager'),
  upload.single('image')
], async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'No image file provided'
      });
    }

    const galleryData = {
      ...req.body,
      image: {
        url: req.file.path,
        cloudinaryId: req.file.filename,
        alt: req.body.title || 'Nature image'
      }
    };

    const galleryImage = await Gallery.create(galleryData);

    res.status(201).json({
      status: 'success',
      message: 'Image uploaded successfully',
      data: galleryImage
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

module.exports = router;
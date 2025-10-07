const mongoose = require('mongoose');

const gallerySchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true
  },
  description: {
    type: String,
    maxlength: [300, 'Description cannot exceed 300 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: ['wildlife', 'forests', 'landscapes', 'flowers', 'adventure', 'culture']
  },
  image: {
    url: {
      type: String,
      required: [true, 'Image URL is required']
    },
    alt: String,
    cloudinaryId: String,
    publicId: String,
    width: Number,
    height: Number,
    size: Number // in bytes
  },
  location: {
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination'
    },
    name: String,
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  photographer: {
    name: String,
    credit: String,
    website: String
  },
  tags: [String],
  featured: {
    type: Boolean,
    default: false
  },
  likes: {
    count: {
      type: Number,
      default: 0
    },
    users: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
  views: {
    type: Number,
    default: 0
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

// Indexes
gallerySchema.index({ category: 1, featured: -1 });
gallerySchema.index({ tags: 1 });
gallerySchema.index({ 'likes.count': -1 });

module.exports = mongoose.model('Gallery', gallerySchema);
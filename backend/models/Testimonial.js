const mongoose = require('mongoose');

const testimonialSchema = new mongoose.Schema({
  user: {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true
    },
    email: {
      type: String,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email']
    },
    location: {
      city: String,
      state: String,
      country: {
        type: String,
        default: 'India'
      }
    },
    occupation: String
  },
  rating: {
    type: Number,
    required: [true, 'Rating is required'],
    min: [1, 'Rating must be between 1 and 5'],
    max: [5, 'Rating must be between 1 and 5']
  },
  comment: {
    type: String,
    required: [true, 'Comment is required'],
    maxlength: [500, 'Comment cannot exceed 500 characters']
  },
  experience: {
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package'
    },
    destination: String,
    visitDate: Date,
    groupSize: Number,
    tripType: String
  },
  photos: [{
    url: String,
    caption: String,
    cloudinaryId: String
  }],
  verified: {
    type: Boolean,
    default: false
  },
  featured: {
    type: Boolean,
    default: false
  },
  approved: {
    type: Boolean,
    default: false
  },
  moderationNotes: String,
  likes: {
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
testimonialSchema.index({ rating: -1, approved: 1 });
testimonialSchema.index({ featured: -1, createdAt: -1 });
testimonialSchema.index({ verified: 1, approved: 1 });

module.exports = mongoose.model('Testimonial', testimonialSchema);
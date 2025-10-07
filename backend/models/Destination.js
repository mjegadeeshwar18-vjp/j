const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Destination name is required'],
    trim: true,
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: {
      values: ['wildlife', 'hills', 'beaches', 'forests', 'heritage'],
      message: 'Category must be: wildlife, hills, beaches, forests, or heritage'
    }
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price cannot be negative']
  },
  currency: {
    type: String,
    default: 'INR',
    enum: ['INR', 'USD', 'EUR']
  },
  rating: {
    type: Number,
    default: 0,
    min: [0, 'Rating cannot be less than 0'],
    max: [5, 'Rating cannot exceed 5']
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  highlights: [{
    type: String,
    trim: true,
    maxlength: [100, 'Highlight cannot exceed 100 characters']
  }],
  location: {
    district: {
      type: String,
      required: [true, 'District is required']
    },
    state: {
      type: String,
      default: 'Tamil Nadu'
    },
    coordinates: {
      latitude: {
        type: Number,
        min: [-90, 'Latitude must be between -90 and 90'],
        max: [90, 'Latitude must be between -90 and 90']
      },
      longitude: {
        type: Number,
        min: [-180, 'Longitude must be between -180 and 180'],
        max: [180, 'Longitude must be between -180 and 180']
      }
    }
  },
  images: [{
    url: {
      type: String,
      required: true
    },
    caption: String,
    alt: String,
    cloudinaryId: String
  }],
  features: [{
    name: String,
    description: String,
    icon: String
  }],
  bestTimeToVisit: {
    months: [String],
    weather: String,
    temperature: {
      min: Number,
      max: Number,
      unit: {
        type: String,
        default: 'Celsius'
      }
    }
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Moderate', 'Challenging', 'Expert'],
    default: 'Easy'
  },
  duration: {
    recommended: Number, // in hours
    minimum: Number,
    maximum: Number
  },
  accessibility: {
    wheelchairAccessible: {
      type: Boolean,
      default: false
    },
    publicTransport: {
      type: Boolean,
      default: true
    },
    parkingAvailable: {
      type: Boolean,
      default: true
    }
  },
  conservation: {
    status: String,
    protectedArea: Boolean,
    conservationEfforts: [String],
    wildlifeProtection: Boolean
  },
  isActive: {
    type: Boolean,
    default: true
  },
  featured: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
destinationSchema.index({ category: 1, isActive: 1 });
destinationSchema.index({ rating: -1 });
destinationSchema.index({ price: 1 });
destinationSchema.index({ featured: -1, createdAt: -1 });
destinationSchema.index({ 'location.coordinates.latitude': 1, 'location.coordinates.longitude': 1 });

// Virtual for formatted price
destinationSchema.virtual('formattedPrice').get(function() {
  return `₹${this.price.toLocaleString('en-IN')}`;
});

// Pre-save middleware
destinationSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Static method to get destinations by category
destinationSchema.statics.getByCategory = function(category) {
  return this.find({ category, isActive: true }).sort({ rating: -1 });
};

// Instance method to add review
destinationSchema.methods.addReview = function(rating) {
  const totalRating = (this.rating * this.reviewCount) + rating;
  this.reviewCount += 1;
  this.rating = totalRating / this.reviewCount;
  return this.save();
};

module.exports = mongoose.model('Destination', destinationSchema);
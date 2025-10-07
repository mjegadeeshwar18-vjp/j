const mongoose = require('mongoose');

const packageSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Package name is required'],
    trim: true,
    maxlength: [100, 'Package name cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Package description is required'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  type: {
    type: String,
    required: [true, 'Package type is required'],
    enum: {
      values: ['wildlife-safari', 'hill-station', 'marine-biodiversity', 'forest-trek', 'cultural-heritage', 'adventure', 'photography', 'custom'],
      message: 'Invalid package type'
    }
  },
  duration: {
    days: {
      type: Number,
      required: [true, 'Duration in days is required'],
      min: [1, 'Duration must be at least 1 day']
    },
    nights: {
      type: Number,
      required: [true, 'Duration in nights is required'],
      min: [0, 'Nights cannot be negative']
    }
  },
  price: {
    basePrice: {
      type: Number,
      required: [true, 'Base price is required'],
      min: [0, 'Price cannot be negative']
    },
    currency: {
      type: String,
      default: 'INR',
      enum: ['INR', 'USD', 'EUR']
    },
    priceIncludes: [String],
    priceExcludes: [String]
  },
  groupSize: {
    minimum: {
      type: Number,
      default: 2,
      min: [1, 'Minimum group size must be at least 1']
    },
    maximum: {
      type: Number,
      default: 12,
      min: [1, 'Maximum group size must be at least 1']
    }
  },
  destinations: [{
    destination: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Destination',
      required: true
    },
    dayNumber: Number,
    activities: [String],
    accommodation: String,
    meals: [String]
  }],
  itinerary: [{
    day: {
      type: Number,
      required: true
    },
    title: String,
    description: String,
    activities: [String],
    meals: {
      breakfast: Boolean,
      lunch: Boolean,
      dinner: Boolean
    },
    accommodation: String,
    travelTime: Number // in hours
  }],
  includes: [{
    category: {
      type: String,
      enum: ['accommodation', 'meals', 'transport', 'guide', 'permits', 'activities', 'equipment']
    },
    description: String,
    included: {
      type: Boolean,
      default: true
    }
  }],
  difficulty: {
    type: String,
    enum: ['Easy', 'Moderate', 'Challenging', 'Expert'],
    default: 'Easy'
  },
  bestSeason: {
    months: [String],
    weather: String,
    specialEvents: [String]
  },
  equipment: {
    provided: [String],
    recommended: [String],
    required: [String]
  },
  images: [{
    url: String,
    caption: String,
    alt: String,
    cloudinaryId: String
  }],
  sustainability: {
    ecoFriendly: {
      type: Boolean,
      default: true
    },
    carbonNeutral: Boolean,
    localCommunitySupport: Boolean,
    conservationContribution: {
      percentage: Number,
      description: String
    }
  },
  reviews: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    rating: {
      type: Number,
      min: 1,
      max: 5
    },
    comment: String,
    date: {
      type: Date,
      default: Date.now
    }
  }],
  rating: {
    average: {
      type: Number,
      default: 0,
      min: [0, 'Rating cannot be less than 0'],
      max: [5, 'Rating cannot exceed 5']
    },
    count: {
      type: Number,
      default: 0
    }
  },
  availability: {
    available: {
      type: Boolean,
      default: true
    },
    seasonalAvailability: {
      startMonth: Number,
      endMonth: Number
    },
    blackoutDates: [Date]
  },
  featured: {
    type: Boolean,
    default: false
  },
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes
packageSchema.index({ type: 1, isActive: 1 });
packageSchema.index({ 'price.basePrice': 1 });
packageSchema.index({ 'rating.average': -1 });
packageSchema.index({ featured: -1, createdAt: -1 });

// Virtual for formatted price
packageSchema.virtual('formattedPrice').get(function() {
  return `₹${this.price.basePrice.toLocaleString('en-IN')}`;
});

// Virtual for total duration
packageSchema.virtual('totalDuration').get(function() {
  return `${this.duration.days} days / ${this.duration.nights} nights`;
});

// Pre-save middleware to calculate average rating
packageSchema.pre('save', function(next) {
  if (this.reviews && this.reviews.length > 0) {
    const totalRating = this.reviews.reduce((sum, review) => sum + review.rating, 0);
    this.rating.average = totalRating / this.reviews.length;
    this.rating.count = this.reviews.length;
  }
  next();
});

// Static method to get packages by type
packageSchema.statics.getByType = function(type) {
  return this.find({ type, isActive: true })
    .populate('destinations.destination')
    .sort({ 'rating.average': -1 });
};

// Static method to get featured packages
packageSchema.statics.getFeatured = function(limit = 6) {
  return this.find({ featured: true, isActive: true })
    .populate('destinations.destination')
    .limit(limit)
    .sort({ 'rating.average': -1 });
};

// Instance method to check availability for date
packageSchema.methods.isAvailableOn = function(date) {
  if (!this.availability.available) return false;

  // Check blackout dates
  const isBlackoutDate = this.availability.blackoutDates.some(blackoutDate => 
    blackoutDate.toDateString() === date.toDateString()
  );

  if (isBlackoutDate) return false;

  // Check seasonal availability
  if (this.availability.seasonalAvailability) {
    const month = date.getMonth() + 1; // JavaScript months are 0-indexed
    const { startMonth, endMonth } = this.availability.seasonalAvailability;

    if (startMonth <= endMonth) {
      return month >= startMonth && month <= endMonth;
    } else {
      // Handle year-end wrap around (e.g., Nov-Feb)
      return month >= startMonth || month <= endMonth;
    }
  }

  return true;
};

module.exports = mongoose.model('Package', packageSchema);
const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  bookingId: {
    type: String,
    unique: true,
    required: true
  },
  user: {
    name: {
      type: String,
      required: [true, 'User name is required'],
      trim: true
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please provide a valid email']
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      match: [/^[6-9]\d{9}$/, 'Please provide a valid Indian phone number']
    },
    address: {
      street: String,
      city: String,
      state: {
        type: String,
        default: 'Tamil Nadu'
      },
      pincode: String,
      country: {
        type: String,
        default: 'India'
      }
    }
  },
  package: {
    packageId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Package',
      required: [true, 'Package is required']
    },
    packageName: String,
    packageType: String,
    duration: {
      days: Number,
      nights: Number
    }
  },
  customization: {
    isCustom: {
      type: Boolean,
      default: false
    },
    customDestinations: [String],
    specialRequests: String,
    dietaryRequirements: [String],
    accessibilityNeeds: String
  },
  travelDetails: {
    startDate: {
      type: Date,
      required: [true, 'Start date is required']
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required']
    },
    groupSize: {
      adults: {
        type: Number,
        required: [true, 'Number of adults is required'],
        min: [1, 'At least 1 adult is required']
      },
      children: {
        type: Number,
        default: 0,
        min: [0, 'Children count cannot be negative']
      },
      infants: {
        type: Number,
        default: 0,
        min: [0, 'Infants count cannot be negative']
      }
    },
    totalGuests: {
      type: Number,
      required: true
    }
  },
  pricing: {
    basePrice: {
      type: Number,
      required: true
    },
    additionalCharges: [{
      description: String,
      amount: Number
    }],
    discounts: [{
      type: String, // early-bird, group, seasonal
      description: String,
      amount: Number,
      percentage: Number
    }],
    taxes: {
      gst: {
        percentage: {
          type: Number,
          default: 18
        },
        amount: Number
      },
      serviceFee: {
        amount: Number,
        description: String
      }
    },
    totalAmount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'INR'
    }
  },
  payment: {
    status: {
      type: String,
      enum: ['pending', 'partial', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    method: {
      type: String,
      enum: ['online', 'bank-transfer', 'cash', 'upi'],
      default: 'online'
    },
    transactions: [{
      transactionId: String,
      amount: Number,
      date: {
        type: Date,
        default: Date.now
      },
      gateway: String, // razorpay, stripe, etc.
      status: {
        type: String,
        enum: ['success', 'pending', 'failed']
      }
    }],
    paidAmount: {
      type: Number,
      default: 0
    },
    pendingAmount: {
      type: Number,
      required: true
    }
  },
  status: {
    type: String,
    enum: ['inquiry', 'confirmed', 'cancelled', 'completed', 'no-show'],
    default: 'inquiry'
  },
  confirmation: {
    isConfirmed: {
      type: Boolean,
      default: false
    },
    confirmationNumber: String,
    confirmationDate: Date,
    confirmedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  },
  communication: {
    preferredMethod: {
      type: String,
      enum: ['email', 'phone', 'whatsapp'],
      default: 'email'
    },
    notes: [String],
    lastContactDate: Date
  },
  guide: {
    assigned: {
      type: Boolean,
      default: false
    },
    guideId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    guideName: String,
    guidePhone: String,
    specialization: [String]
  },
  accommodation: {
    type: String,
    enum: ['eco-lodge', 'forest-camp', 'resort', 'homestay', 'tent'],
    preferences: [String],
    roomType: String
  },
  transport: {
    pickupLocation: String,
    dropoffLocation: String,
    vehicleType: String,
    driverRequired: {
      type: Boolean,
      default: true
    }
  },
  emergency: {
    contactName: String,
    contactPhone: String,
    relationship: String,
    medicalConditions: [String],
    allergies: [String]
  },
  feedback: {
    rating: {
      type: Number,
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5']
    },
    comment: String,
    photos: [String],
    date: Date
  },
  cancellation: {
    isCancelled: {
      type: Boolean,
      default: false
    },
    cancellationDate: Date,
    reason: String,
    refundAmount: Number,
    refundStatus: {
      type: String,
      enum: ['pending', 'processed', 'completed']
    }
  },
  source: {
    type: String,
    enum: ['website', 'phone', 'email', 'walk-in', 'referral'],
    default: 'website'
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Indexes for better query performance
bookingSchema.index({ bookingId: 1 }, { unique: true });
bookingSchema.index({ 'user.email': 1 });
bookingSchema.index({ 'travelDetails.startDate': 1 });
bookingSchema.index({ status: 1, createdAt: -1 });
bookingSchema.index({ 'payment.status': 1 });

// Pre-save middleware to generate booking ID
bookingSchema.pre('save', async function(next) {
  if (!this.bookingId) {
    const date = new Date();
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');

    // Get count of bookings today
    const todayStart = new Date(date.setHours(0, 0, 0, 0));
    const todayEnd = new Date(date.setHours(23, 59, 59, 999));

    const todayBookingsCount = await this.constructor.countDocuments({
      createdAt: { $gte: todayStart, $lte: todayEnd }
    });

    const sequence = (todayBookingsCount + 1).toString().padStart(3, '0');
    this.bookingId = `ETN${year}${month}${day}${sequence}`;
  }

  // Calculate total guests
  this.travelDetails.totalGuests = 
    this.travelDetails.groupSize.adults + 
    this.travelDetails.groupSize.children + 
    this.travelDetails.groupSize.infants;

  // Calculate pending amount
  this.payment.pendingAmount = this.pricing.totalAmount - this.payment.paidAmount;

  next();
});

// Virtual for formatted dates
bookingSchema.virtual('formattedDates').get(function() {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return {
    start: this.travelDetails.startDate.toLocaleDateString('en-IN', options),
    end: this.travelDetails.endDate.toLocaleDateString('en-IN', options)
  };
});

// Virtual for booking duration in days
bookingSchema.virtual('tripDuration').get(function() {
  const timeDiff = this.travelDetails.endDate - this.travelDetails.startDate;
  return Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
});

// Static method to get bookings by status
bookingSchema.statics.getByStatus = function(status) {
  return this.find({ status, isActive: true })
    .populate('package.packageId')
    .sort({ createdAt: -1 });
};

// Static method to get upcoming bookings
bookingSchema.statics.getUpcoming = function(days = 30) {
  const today = new Date();
  const futureDate = new Date(today.getTime() + (days * 24 * 60 * 60 * 1000));

  return this.find({
    'travelDetails.startDate': { $gte: today, $lte: futureDate },
    status: { $in: ['confirmed', 'inquiry'] },
    isActive: true
  }).populate('package.packageId').sort({ 'travelDetails.startDate': 1 });
};

// Instance method to calculate refund amount
bookingSchema.methods.calculateRefund = function() {
  const today = new Date();
  const startDate = this.travelDetails.startDate;
  const daysUntilTrip = Math.ceil((startDate - today) / (1000 * 60 * 60 * 24));

  let refundPercentage;
  if (daysUntilTrip >= 30) {
    refundPercentage = 90; // 90% refund
  } else if (daysUntilTrip >= 15) {
    refundPercentage = 75; // 75% refund
  } else if (daysUntilTrip >= 7) {
    refundPercentage = 50; // 50% refund
  } else {
    refundPercentage = 0; // No refund
  }

  return (this.payment.paidAmount * refundPercentage) / 100;
};

module.exports = mongoose.model('Booking', bookingSchema);
const express = require('express');
const router = express.Router();
const Booking = require('../models/Booking');
const Package = require('../models/Package');
const { auth, authorize } = require('../middleware/auth');
const { validateBooking } = require('../middleware/validation');
const { sendEmail } = require('../utils/email');

// @route   POST /api/bookings
// @desc    Create new booking
// @access  Public
router.post('/', validateBooking, async (req, res) => {
  try {
    const {
      packageId,
      user,
      travelDetails,
      customization,
      emergency
    } = req.body;

    // Verify package exists and is available
    const selectedPackage = await Package.findById(packageId);
    if (!selectedPackage || !selectedPackage.isActive) {
      return res.status(404).json({
        status: 'error',
        message: 'Package not found or unavailable'
      });
    }

    // Check availability for the selected date
    const startDate = new Date(travelDetails.startDate);
    if (!selectedPackage.isAvailableOn(startDate)) {
      return res.status(400).json({
        status: 'error',
        message: 'Package is not available for the selected date'
      });
    }

    // Calculate pricing
    const basePrice = selectedPackage.price.basePrice;
    const totalGuests = travelDetails.groupSize.adults + 
                       travelDetails.groupSize.children + 
                       travelDetails.groupSize.infants;

    const subtotal = basePrice * travelDetails.groupSize.adults + 
                    (basePrice * 0.7 * travelDetails.groupSize.children); // 30% discount for children

    const gstAmount = subtotal * 0.18; // 18% GST
    const totalAmount = subtotal + gstAmount;

    // Create booking
    const booking = await Booking.create({
      package: {
        packageId,
        packageName: selectedPackage.name,
        packageType: selectedPackage.type,
        duration: selectedPackage.duration
      },
      user,
      travelDetails,
      customization,
      emergency,
      pricing: {
        basePrice: subtotal,
        taxes: {
          gst: {
            percentage: 18,
            amount: gstAmount
          }
        },
        totalAmount
      },
      payment: {
        pendingAmount: totalAmount
      }
    });

    // Send confirmation email
    await sendEmail({
      to: user.email,
      subject: `Booking Inquiry Received - ${booking.bookingId}`,
      template: 'booking-inquiry',
      data: {
        bookingId: booking.bookingId,
        packageName: selectedPackage.name,
        userName: user.name,
        startDate: travelDetails.startDate,
        totalAmount: booking.formattedPrice
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Booking inquiry submitted successfully',
      data: {
        bookingId: booking.bookingId,
        package: booking.package,
        totalAmount: booking.pricing.totalAmount,
        status: booking.status
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/bookings/:bookingId
// @desc    Get booking by booking ID
// @access  Public (with booking ID)
router.get('/:bookingId', async (req, res) => {
  try {
    const booking = await Booking.findOne({ 
      bookingId: req.params.bookingId,
      isActive: true 
    }).populate('package.packageId');

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found'
      });
    }

    res.json({
      status: 'success',
      data: booking
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error'
    });
  }
});

// @route   GET /api/bookings
// @desc    Get all bookings (Admin only)
// @access  Private (Admin/Manager)
router.get('/', [auth, authorize('admin', 'manager')], async (req, res) => {
  try {
    const {
      status,
      startDate,
      endDate,
      page = 1,
      limit = 20
    } = req.query;

    const filter = { isActive: true };

    if (status) filter.status = status;
    if (startDate && endDate) {
      filter['travelDetails.startDate'] = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const bookings = await Booking.find(filter)
      .populate('package.packageId', 'name type')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Booking.countDocuments(filter);

    res.json({
      status: 'success',
      results: bookings.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: bookings
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error'
    });
  }
});

// @route   PUT /api/bookings/:bookingId/status
// @desc    Update booking status
// @access  Private (Admin/Manager)
router.put('/:bookingId/status', [auth, authorize('admin', 'manager')], async (req, res) => {
  try {
    const { status } = req.body;

    const booking = await Booking.findOneAndUpdate(
      { bookingId: req.params.bookingId },
      { status },
      { new: true, runValidators: true }
    );

    if (!booking) {
      return res.status(404).json({
        status: 'error',
        message: 'Booking not found'
      });
    }

    res.json({
      status: 'success',
      message: 'Booking status updated successfully',
      data: booking
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

module.exports = router;
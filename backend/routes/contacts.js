const express = require('express');
const router = express.Router();
const Contact = require('../models/Contact');
const { auth, authorize } = require('../middleware/auth');
const { validateContact } = require('../middleware/validation');
const { sendEmail } = require('../utils/email');

// @route   POST /api/contacts
// @desc    Submit contact form
// @access  Public
router.post('/', validateContact, async (req, res) => {
  try {
    const contactData = {
      ...req.body,
      ipAddress: req.ip,
      userAgent: req.get('User-Agent')
    };

    const contact = await Contact.create(contactData);

    // Send confirmation email to user
    await sendEmail({
      to: contact.email,
      subject: 'Thank you for contacting ExploreTN',
      template: 'contact-confirmation',
      data: {
        name: contact.name,
        subject: contact.subject
      }
    });

    // Send notification to admin
    await sendEmail({
      to: process.env.ADMIN_EMAIL,
      subject: `New Contact Inquiry - ${contact.subject}`,
      template: 'admin-contact-notification',
      data: contact
    });

    res.status(201).json({
      status: 'success',
      message: 'Thank you for your inquiry. We will get back to you within 24 hours.',
      data: {
        id: contact._id,
        status: contact.status
      }
    });
  } catch (error) {
    res.status(400).json({
      status: 'error',
      message: error.message
    });
  }
});

// @route   GET /api/contacts
// @desc    Get all contacts
// @access  Private (Admin/Manager)
router.get('/', [auth, authorize('admin', 'manager')], async (req, res) => {
  try {
    const {
      status,
      interestArea,
      priority,
      page = 1,
      limit = 20
    } = req.query;

    const filter = { isActive: true };

    if (status) filter.status = status;
    if (interestArea) filter.interestArea = interestArea;
    if (priority) filter.priority = priority;

    const contacts = await Contact.find(filter)
      .populate('assignedTo', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Contact.countDocuments(filter);

    res.json({
      status: 'success',
      results: contacts.length,
      total,
      page: Number(page),
      pages: Math.ceil(total / limit),
      data: contacts
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: 'Server Error'
    });
  }
});

module.exports = router;
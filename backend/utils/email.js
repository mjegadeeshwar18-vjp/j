const nodemailer = require('nodemailer');
const fs = require('fs').promises;
const path = require('path');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false, // true for 465, false for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

// Load email template
const loadTemplate = async (templateName, data) => {
  try {
    const templatePath = path.join(__dirname, '../templates', `${templateName}.html`);
    let template = await fs.readFile(templatePath, 'utf8');

    // Replace placeholders with actual data
    Object.keys(data).forEach(key => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      template = template.replace(regex, data[key]);
    });

    return template;
  } catch (error) {
    console.error('Error loading email template:', error);
    return null;
  }
};

// Send email
const sendEmail = async (options) => {
  try {
    const transporter = createTransporter();

    let html = options.html;

    // Load template if specified
    if (options.template && options.data) {
      html = await loadTemplate(options.template, options.data);
    }

    const mailOptions = {
      from: process.env.EMAIL_FROM || 'ExploreTN <noreply@exploreTN.com>',
      to: options.to,
      subject: options.subject,
      text: options.text,
      html: html || `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #2E6F40;">🌿 ExploreTN Nature Tourism</h2>
          <p>${options.text}</p>
          <br>
          <p style="color: #666;">Best regards,<br>The ExploreTN Team</p>
          <hr>
          <p style="font-size: 12px; color: #999;">
            This email was sent from ExploreTN Nature Tourism Platform.
          </p>
        </div>
      `
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: %s', info.messageId);

    return {
      success: true,
      messageId: info.messageId
    };
  } catch (error) {
    console.error('Error sending email:', error);
    return {
      success: false,
      error: error.message
    };
  }
};

// Send bulk email
const sendBulkEmail = async (emails) => {
  const results = [];

  for (const email of emails) {
    const result = await sendEmail(email);
    results.push(result);

    // Add delay between emails to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }

  return results;
};

module.exports = {
  sendEmail,
  sendBulkEmail
};
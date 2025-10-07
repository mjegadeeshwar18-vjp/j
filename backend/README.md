# 🌿 ExploreTN Nature Tourism Backend

Complete Node.js backend API for ExploreTN - Tamil Nadu Nature Tourism website with MongoDB integration.

## 🌲 Features

- **RESTful API** for tourism data management
- **MongoDB** integration with Mongoose ODM
- **JWT Authentication** and role-based authorization
- **File Upload** with Cloudinary integration
- **Email Service** for notifications and confirmations
- **Input Validation** and security middleware
- **Rate Limiting** and CORS protection
- **Comprehensive Logging** with Morgan
- **Database Seeding** for initial data

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or MongoDB Atlas)
- Cloudinary account (for image uploads)
- Email service (Gmail/SMTP)

### Installation

1. **Clone and Install**
```bash
git clone <your-repo>
cd exploreTN-backend
npm install
```

2. **Environment Setup**
```bash
cp .env.example .env
# Edit .env with your configuration
```

3. **Database Setup**
```bash
# Seed initial data
npm run seed
```

4. **Start Server**
```bash
# Development mode
npm run dev

# Production mode
npm start
```

## 📋 Environment Variables

Create a `.env` file with the following variables:

```env
# Server
NODE_ENV=development
PORT=5000

# Database
MONGODB_URI=mongodb://localhost:27017/exploreTN

# JWT
JWT_SECRET=your-jwt-secret-key
JWT_EXPIRE=7d

# Email (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-password
EMAIL_FROM=noreply@exploreTN.com

# Cloudinary (for image uploads)
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret

# Security
BCRYPT_SALT_ROUNDS=12
```

## 🗂️ Project Structure

```
exploreTN-backend/
├── config/
│   └── database.js          # Database configuration
├── middleware/
│   ├── auth.js              # Authentication middleware
│   ├── validation.js        # Input validation
│   └── upload.js            # File upload middleware
├── models/
│   ├── Booking.js           # Booking model
│   ├── Contact.js           # Contact form model
│   ├── Destination.js       # Tourist destinations
│   ├── Gallery.js           # Image gallery
│   ├── Package.js           # Tour packages
│   ├── Testimonial.js       # Customer testimonials
│   └── User.js              # User accounts
├── routes/
│   ├── bookings.js          # Booking endpoints
│   ├── contacts.js          # Contact form endpoints
│   ├── destinations.js      # Destination endpoints
│   ├── gallery.js           # Gallery endpoints
│   ├── packages.js          # Package endpoints
│   ├── testimonials.js      # Testimonial endpoints
│   └── users.js             # User auth endpoints
├── utils/
│   ├── email.js             # Email service
│   └── seeder.js            # Database seeder
├── .env                     # Environment variables
├── .env.example             # Environment template
├── package.json             # Dependencies
├── server.js                # Main server file
└── API_DOCS.md             # API documentation
```

## 🛡️ API Endpoints

### Authentication
- `POST /api/users/register` - User registration
- `POST /api/users/login` - User login
- `GET /api/users/profile` - Get user profile

### Destinations
- `GET /api/destinations` - List all destinations
- `GET /api/destinations/:id` - Get single destination
- `POST /api/destinations` - Create destination (Admin)
- `PUT /api/destinations/:id` - Update destination (Admin)

### Packages
- `GET /api/packages` - List all packages
- `GET /api/packages/:id` - Get single package
- `GET /api/packages/featured/list` - Featured packages

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/:bookingId` - Get booking details
- `GET /api/bookings` - List bookings (Admin)

### Contacts
- `POST /api/contacts` - Submit contact form
- `GET /api/contacts` - List contacts (Admin)

### Gallery
- `GET /api/gallery` - Get gallery images
- `POST /api/gallery` - Upload image (Admin)

### Testimonials
- `GET /api/testimonials` - Get approved testimonials
- `POST /api/testimonials` - Submit testimonial

## 🔐 Authentication & Authorization

### JWT Authentication
Include JWT token in headers:
```
Authorization: Bearer <your-jwt-token>
```

### User Roles
- **user**: Regular customer
- **guide**: Tour guide
- **manager**: Operations manager
- **admin**: Full system access

## 📊 Database Schema

### Key Models:
- **Destinations**: Tourist spots with pricing, ratings, and features
- **Packages**: Tour packages with itineraries and pricing
- **Bookings**: Customer reservations with payment tracking
- **Users**: Authentication and profiles
- **Gallery**: Image management for destinations
- **Testimonials**: Customer reviews and ratings

## 🧪 Testing

```bash
# Run tests
npm test

# Test specific route
curl http://localhost:5000/api/health
```

## 📧 Email Templates

Email templates support for:
- Booking confirmations
- Contact form responses
- User registration
- Password reset

## 🔒 Security Features

- **Helmet.js**: Security headers
- **Rate Limiting**: Prevent abuse
- **CORS**: Cross-origin protection
- **Input Validation**: Sanitize user input
- **JWT Authentication**: Secure user sessions
- **Password Hashing**: bcrypt encryption

## 🚀 Deployment

### Production Setup
1. Set `NODE_ENV=production`
2. Use MongoDB Atlas for database
3. Configure production email service
4. Set up Cloudinary for images
5. Use PM2 for process management

```bash
# Install PM2
npm install -g pm2

# Start with PM2
pm2 start server.js --name "exploreTN-api"
```

## 📚 API Documentation

Detailed API documentation is available in `API_DOCS.md`

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit your changes
4. Push to the branch
5. Create Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🆘 Support

For support, email: support@exploreTN.com

---

**🌿 ExploreTN - Connecting you with Tamil Nadu's natural heritage through sustainable tourism.**

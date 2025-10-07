# ExploreTN Nature Tourism API Documentation

## Base URL
```
http://localhost:5000/api
```

## Authentication
Most endpoints require authentication using JWT tokens:
```
Authorization: Bearer <your-jwt-token>
```

## Endpoints

### Destinations

#### GET /destinations
Get all destinations with filtering options
- **Query Parameters:**
  - `category`: Filter by category (wildlife, hills, beaches, forests)
  - `minPrice`: Minimum price
  - `maxPrice`: Maximum price
  - `minRating`: Minimum rating
  - `featured`: Get only featured destinations
  - `page`: Page number (default: 1)
  - `limit`: Items per page (default: 12)

#### GET /destinations/:id
Get single destination by ID

#### GET /destinations/category/:category
Get destinations by category

#### POST /destinations
Create new destination (Admin only)

### Packages

#### GET /packages
Get all packages with filtering
- **Query Parameters:**
  - `type`: Package type
  - `minPrice`, `maxPrice`: Price range
  - `difficulty`: Difficulty level

#### GET /packages/:id
Get single package

#### GET /packages/featured/list
Get featured packages

### Bookings

#### POST /bookings
Create new booking
- **Body:**
```json
{
  "packageId": "package_id",
  "user": {
    "name": "User Name",
    "email": "user@email.com",
    "phone": "9876543210"
  },
  "travelDetails": {
    "startDate": "2024-01-15",
    "endDate": "2024-01-20",
    "groupSize": {
      "adults": 2,
      "children": 0
    }
  }
}
```

#### GET /bookings/:bookingId
Get booking by booking ID

#### GET /bookings
Get all bookings (Admin only)

### Contacts

#### POST /contacts
Submit contact form
- **Body:**
```json
{
  "name": "Contact Name",
  "email": "contact@email.com",
  "subject": "Inquiry Subject",
  "message": "Contact message",
  "interestArea": "wildlife"
}
```

### Users

#### POST /users/register
Register new user

#### POST /users/login
User login

#### GET /users/profile
Get user profile (requires auth)

### Gallery

#### GET /gallery
Get gallery images
- **Query Parameters:**
  - `category`: Image category
  - `featured`: Featured images only

### Testimonials

#### GET /testimonials
Get approved testimonials

#### POST /testimonials
Submit new testimonial

## Error Responses

All errors follow this format:
```json
{
  "status": "error",
  "message": "Error description"
}
```

## Success Responses

All successful responses follow this format:
```json
{
  "status": "success",
  "data": "response data",
  "message": "optional success message"
}
```
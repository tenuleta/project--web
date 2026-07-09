# AgriLink - Smart Agricultural Resource & Equipment Exchange Platform

A full-stack web application that connects farmers, equipment owners, and buyers in a marketplace for renting farming equipment and purchasing agricultural resources.

## Technology Stack

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL (relational)
- **Authentication:** JWT (JSON Web Tokens) with refresh tokens
- **Password Hashing:** bcryptjs (12 salt rounds)
- **Logging:** Winston + Morgan
- **File Uploads:** Multer
- **Validation:** express-validator
- **Rate Limiting:** express-rate-limit

### Frontend
- **Framework:** React 18 (via Vite)
- **Routing:** React Router DOM v6
- **HTTP Client:** Axios (with interceptors for token refresh)
- **Icons:** React Icons
- **Notifications:** React Hot Toast

### Architecture
- **Pattern:** MVC (Model-View-Controller)
- **API Style:** RESTful

## Features

### Core Features
- User registration and login with role-based access (Admin, Farmer, Equipment Owner, Buyer)
- JWT authentication with refresh token mechanism
- Password hashing with bcrypt (no plain-text storage)
- Equipment listing and rental booking system
- Agricultural resource marketplace (seeds, fertilizers, tools)
- Order management for resource purchases
- Review and rating system
- Notification system
- Admin dashboard with statistics
- Admin approval workflow for listings
- User management (activate/deactivate)
- Search and filter functionality
- Image upload for listings
- Request logging with Winston and Morgan
- Rate limiting on API endpoints
- Input validation on all endpoints

### Extra Features (Beyond Course Scope)
- Refresh token mechanism for seamless session management
- Rate limiting to prevent API abuse
- Comprehensive input validation with express-validator
- File upload with Multer (image uploads for listings)
- Notification system for bookings, orders, and reviews
- Admin dashboard with analytics
- Role-based authorization middleware
- CORS configuration for secure cross-origin requests
- Responsive design for mobile and desktop

## Database Schema

The database uses MySQL with the following tables:
- **users** - User accounts with roles (admin, farmer, equipment_owner, buyer)
- **categories** - Equipment and resource categories
- **equipment_listings** - Equipment available for rent
- **resources** - Agricultural resources for sale
- **bookings** - Equipment rental bookings
- **orders** - Resource purchase orders
- **reviews** - User reviews and ratings
- **notifications** - User notifications

See `database/schema.sql` for the complete DDL.

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- MySQL (v8 or higher)
- npm

### 1. Database Setup
```sql
-- Run the schema file in MySQL
mysql -u root -p < database/schema.sql
```

### 2. Backend Setup
```bash
cd server
npm install
```

Create a `.env` file in the `server` directory:
```env
NODE_ENV=development
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=agrilink_db
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your_refresh_secret_key
JWT_REFRESH_EXPIRES_IN=30d
CLIENT_URL=http://localhost:5173
```

Start the backend:
```bash
npm run dev
```

### 3. Frontend Setup
```bash
cd client
npm install
npm run dev
```

The frontend will run on `http://localhost:5173` and the backend on `http://localhost:5000`.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/profile` - Get current user profile
- `PUT /api/auth/profile` - Update profile
- `PUT /api/auth/change-password` - Change password

### Equipment
- `GET /api/equipment` - List all equipment (with search/filter)
- `GET /api/equipment/:id` - Get equipment details
- `GET /api/equipment/my` - Get my equipment listings
- `POST /api/equipment` - Create equipment listing
- `PUT /api/equipment/:id` - Update listing
- `DELETE /api/equipment/:id` - Delete listing

### Resources
- `GET /api/resources` - List all resources (with search/filter)
- `GET /api/resources/:id` - Get resource details
- `GET /api/resources/my` - Get my resources
- `POST /api/resources` - Create resource listing
- `PUT /api/resources/:id` - Update resource
- `DELETE /api/resources/:id` - Delete resource

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/my` - Get my bookings
- `GET /api/bookings/owner` - Get bookings for my equipment
- `PATCH /api/bookings/:id/status` - Update booking status

### Orders
- `POST /api/orders` - Place order
- `GET /api/orders/my` - Get my orders
- `GET /api/orders/seller` - Get orders for my resources
- `PATCH /api/orders/:id/status` - Update order status

### Reviews
- `POST /api/reviews` - Create review
- `GET /api/reviews/:listing_type` - Get reviews for listing

### Notifications
- `GET /api/notifications` - Get my notifications
- `GET /api/notifications/unread-count` - Get unread count
- `PATCH /api/notifications/:id/read` - Mark as read
- `PATCH /api/notifications/read-all` - Mark all as read

### Admin (admin role required)
- `GET /api/admin/stats` - Dashboard statistics
- `GET /api/admin/users` - List all users
- `PATCH /api/admin/users/:id/toggle-status` - Toggle user status
- `GET /api/admin/pending-listings` - Get pending listings
- `PATCH /api/admin/listings/:id/approve` - Approve listing
- `PATCH /api/admin/listings/:id/reject` - Reject listing
- `GET /api/admin/categories` - List categories
- `POST /api/admin/categories` - Create category
- `DELETE /api/admin/categories/:id` - Delete category

## Security Measures
- Password hashing with bcrypt (12 salt rounds)
- JWT-based authentication with access and refresh tokens
- Role-based authorization middleware
- Input validation on all endpoints
- Rate limiting (100 requests per 15 minutes)
- CORS configuration
- File upload validation (type and size limits)
- SQL injection prevention (parameterized queries via mysql2)
- No plain-text passwords stored anywhere

## Project Structure
```
agri-link/
├── database/
│   └── schema.sql          # Database DDL and seed data
├── server/
│   ├── config/
│   │   └── db.js           # MySQL connection pool
│   ├── controllers/        # Business logic
│   ├── middleware/          # Auth, validation, upload, role-check
│   ├── models/             # (SQL queries in controllers)
│   ├── routes/             # API route definitions
│   ├── utils/
│   │   └── logger.js       # Winston logger configuration
│   ├── uploads/            # Uploaded files
│   ├── logs/               # Application logs
│   ├── .env                # Environment variables
│   ├── server.js           # Express app entry point
│   └── package.json
├── client/
│   ├── src/
│   │   ├── context/        # Auth context
│   │   ├── services/       # API service (Axios)
│   │   ├── components/     # Reusable components
│   │   ├── pages/          # Page components
│   │   ├── App.jsx         # Main app with routing
│   │   └── index.css       # Global styles
│   └── package.json
└── README.md
```

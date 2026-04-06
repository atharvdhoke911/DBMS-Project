## Hotel Website (Node.js + Express + MySQL)

A complete, responsive hotel website with a static HTML/CSS/JS frontend and a Node.js (Express) backend backed by MySQL. Includes booking with server-side availability checks and optional Stripe test-mode payment.

### Features
- Home, About, Rooms, Booking, Contact, Gallery, Restaurant, Events, Reviews, Offers pages
- REST API: rooms, bookings (with availability checks), reviews, events
- Simple admin routes protected by `ADMIN_PASSWORD`
- SQL migrations and seeds
- Optional Stripe test payment intent for bookings

### Prerequisites
- Node.js 18+
- MySQL 8+

### Setup
1. Clone or download this repository.
2. Copy `.env.example` to `.env` and fill values.
3. Install dependencies:
```
npm install
```
4. Create database and seed data:
```
npm run db:migrate
npm run db:seed
```
5. Run the app:
```
npm run dev
```
Visit `http://localhost:3000`.

### Project Workflow

The application follows a typical client-server architecture with the following workflow:

1. **Database Setup**: 
   - Initialize MySQL database using migration scripts
   - Seed initial data (rooms, amenities, events)

2. **Server Initialization**:
   - Load environment variables
   - Connect to MySQL database
   - Set up Express middleware (security, CORS, JSON parsing)
   - Register API routes
   - Serve static frontend files

3. **Client-Server Interaction**:
   - Frontend HTML pages make fetch requests to backend API endpoints
   - Backend validates requests, interacts with database, and returns JSON responses
   - For bookings, availability is checked before confirming
   - Optional Stripe payment integration for processing payments

4. **Admin Operations**:
   - Protected routes for administrative tasks
   - Authentication via API key in request headers

### Project Functionality

#### User-Facing Features
1. **Room Browsing and Booking**:
   - View all available rooms with details and images
   - Check room availability for specific dates
   - Make room reservations with guest information
   - Process payments via Stripe (test mode)

2. **Content Exploration**:
   - Browse hotel amenities and facilities
   - View upcoming events at the hotel
   - Explore image gallery of hotel spaces
   - Read and submit guest reviews

3. **Customer Engagement**:
   - Contact form for inquiries
   - Special offers and promotions
   - Newsletter subscription

#### Administrative Features
1. **Inventory Management**:
   - Add/update room information and availability
   - Manage room images and amenities

2. **Content Management**:
   - Create and publish special offers
   - Add and update hotel events
   - Moderate guest reviews

3. **Booking Administration**:
   - View and manage reservations
   - Process payments and refunds

### Code Structure

#### Frontend (`/public`)
- **HTML Pages**: Static pages for different sections of the website
  - `index.html`: Homepage with hotel introduction and featured content
  - `rooms.html`: Display of room types and availability
  - `booking.html`: Reservation form and availability checker
  - `about.html`: Hotel information and history
  - `contact.html`: Contact form and information
  - `gallery.html`: Photo gallery of hotel facilities
  - `reviews.html`: Guest testimonials and review submission
  
- **CSS and JavaScript**:
  - `styles.css`: Global styling for the website
  - `js/app.js`: Frontend JavaScript for interactive elements and API calls

#### Backend (`/src`)
- **Entry Points**:
  - `index.js`: Server startup and configuration
  - `app.js`: Express application setup, middleware configuration, and route registration

- **Database Connection (`/lib`)**:
  - `db.js`: MySQL connection pool setup and query utilities

- **API Routes (`/routes`)**:
  - `rooms.js`: Endpoints for room listing and details
  - `bookings.js`: Reservation creation and management with availability checks
  - `reviews.js`: Guest review submission and retrieval
  - `events.js`: Hotel events listing
  - `offers.js`: Special promotions and offers
  - `payments.js`: Stripe payment processing integration
  - `contacts.js`: Contact form submission handling
  - `admin.js`: Protected administrative endpoints
  - `publicData.js`: General public information endpoints

#### Database (`/db`)
- `migrations.sql`: Database schema creation scripts
- `seed.sql`: Initial data population scripts
- `ER of hotel_db.mwb`: Entity-Relationship diagram

#### Utility Scripts (`/scripts`)
- `run-sql.js`: Helper script for executing SQL files against the database

#### Images (`/images`)
- Hotel and room images used throughout the website

### Admin API quick test
Add a room (replace password):
```
curl -X POST http://localhost:3000/api/admin/rooms \
  -H "Content-Type: application/json" \
  -H "x-admin-password: YOUR_ADMIN_PASSWORD" \
  -d '{
    "name": "Panorama Suite",
    "description": "Top-floor suite with panoramic sea view.",
    "capacity": 4,
    "pricePerNight": 400,
    "images": [{"imageUrl":"/images/room3.svg","altText":"Panorama Suite"}],
    "amenities": ["Free WiFi","Ocean View","Breakfast Included"]
  }'
```

### Demo script
See `DEMO.md` for a copy/paste flow to create a booking and simulate Stripe test payment.

### API Overview
- `GET /api/rooms` – list rooms with images and amenities
- `GET /api/rooms/:id` – room details
- `POST /api/bookings` – create booking with availability check; body: `{ roomId, checkIn, checkOut, guests, customerName, customerEmail, paymentMethod }`
- `GET /api/reviews` – list reviews; `POST /api/reviews` – add
- `GET /api/events` – list events
- Admin (requires header `x-admin-password`):
  - `POST /api/admin/rooms`
  - `POST /api/admin/offers`
  - `POST /api/admin/events`


### Run SQL manually (optional)
Scripts will execute `db/migrations.sql` and `db/seed.sql`. To run manually, open them and execute in your MySQL client against the `DB_NAME` database.




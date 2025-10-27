## Statement of Work (SOW) — ODG Delivery Mobile App and API

### 1. Overview
Build a food delivery mobile application with two roles: Student and Rider. The system includes a React Native mobile client and a Node.js (Express) API backed by MySQL with JWT-based authentication.

### 2. Technology Stack
- Mobile: React Native (TypeScript), React Navigation
- Backend: Node.js (Express), TypeScript
- Database: MySQL (mysql2)
- Auth: JWT (email/phone + password), optional OTP/verification placeholder
- Notifications: Push notifications (to be integrated)

### 3. Environments
- Development: Local API and mobile app
- Production: Managed hosting for API and MySQL, mobile apps distributed via App Store / Play Store

### 4. Functional Requirements

#### 4.1 Onboarding & Role Selection
- A-1.1: App available on Apple App Store and Google Play Store.
- A-1.2: First launch shows role selection: Student or Rider. Choice drives onboarding and UI.
- A-2.1: Signup with name, email, phone, password. Optional social logins (Google/Apple) for future.
- A-2.2: Mandatory Terms and Privacy checkbox during signup.
- A-2.3: Email/SMS verification (placeholder endpoints provided; production integration TBD).

#### 4.2 Student Role
- C-1: Account Management
  - C-1.1: Profile with name, photo placeholder, email, phone, default addresses (CRUD).
  - C-1.2: My Orders with Active/Past/Cancelled and receipts. Tracking and details.
  - C-1.3: Favorites placeholder for vendors/meals.
- C-2: Vendor & Menu Discovery
  - Search, filters, sorting (basic list in MVP; advanced filters TBD).
- C-3: Vendor & Menu Screen
  - Gallery placeholder, categorized menu, availability, cart summary.
- C-4: Ordering & Payment
  - Checkout flow with order creation. Payment methods (Card/USSD/Bank Transfer) slated for next phase.
- C-5: Post-Order & Communication
  - Order tracking screens, rating system. In-app chat/call placeholder for next phase.

#### 4.3 Rider Role
- R-1: Rider Onboarding & Profile
  - R-1.1: Rider signup with SMS verification placeholder.
  - R-1.2: Upload ID documents (URL-based upload in MVP; file storage integration TBD).
  - R-1.3: Admin verification required before enabling rider features.
  - R-1.4: Push notification on verification (to be integrated).
- R-2 to R-4: Go Online/Offline, delivery management, navigation, earnings, performance (post-MVP scaffolding).

### 5. API Endpoints (MVP Implemented)
- Auth: `/auth/signup`, `/auth/login`, `/auth/select-role`, `/auth/me`, `/auth/request-verification`, `/auth/verify`
- Addresses: `GET/POST /addresses`, `PATCH /addresses/:id/default`, `DELETE /addresses/:id`
- Rider Documents: `GET/POST /rider-docs`
- Vendors & Menu: `GET /vendors`, `GET /vendors/:id/menu`
- Orders: `POST /orders`, `GET /orders`, `GET /orders/:id`, `POST /orders/:id/rate`

### 6. Data Model (MySQL)
- Users: students and riders, role, verification flag
- Rider Documents: type, URL, status
- Addresses: user addresses with default flag
- Vendors, Menu Items
- Orders, Order Items, Order Ratings

### 7. Non-Functional Requirements
- Security: JWT auth, password hashing (bcrypt)
- Performance: Pooled MySQL connections, indexed relations (indexes to be tuned)
- Observability: Health check endpoint; logging to be extended
- Reliability: Transactions for order creation; migrations/versioning to be added

### 8. Out of Scope (Phase 2+)
- Real payments (Card/USSD/Bank Transfer) integration
- Realtime order updates (WebSockets/push)
- In-app chat/call between student and rider
- Social logins
- Media storage for documents/profile pictures

### 9. Deliverables
- React Native app source code (Student + Rider flows)
- Express API with MySQL schema and seed guidance
- SOW document (this file)

### 10. Acceptance Criteria (MVP)
- Students can sign up, login, select role, browse vendors, add to cart, checkout, view orders, and rate orders.
- Riders can sign up, upload documents, and see gated verification state.
- Addresses can be added and set as default.
- All protected routes require valid JWT.



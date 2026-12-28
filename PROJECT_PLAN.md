# Project Plan: End-to-End Automation Testing of an E-Commerce and Order Management System

## 1. Project Overview & Objectives
I am building a functional **E-Commerce and Order Management System (OMS)** prototype along with a comprehensive **End-to-End Automation Testing Framework** (120+ automated test cases) to validate functionality, business rules, API contracts, database consistency, and concurrency under load.

### Technology Stack
- **Frontend UI**: HTML, CSS, Vanilla JavaScript (with `data-testid` attributes for reliable Selenium locators)
- **Backend & REST APIs**: Node.js + Express (JavaScript)
- **Database**: MySQL (InnoDB engine, transactions with `SELECT ... FOR UPDATE` row-level locking, constraints, stored procedures)
- **Authentication**: Google Authentication (OAuth 2.0) + Email/Password & OTP verification with role-based access (`customer` vs `seller`)
- **Payment Gateway**: Razorpay Test Mode API (Orders API, Checkout Modal, HMAC-SHA256 Signature Verification, Idempotent Webhooks)
- **Automation Testing**: Java, Selenium WebDriver, Cucumber (BDD), TestNG, REST Assured (API), MySQL JDBC (`mysql-connector-j` for DB), JSON (Test Data), Java `ExecutorService` / JMeter (Performance & Concurrency)

---

## 2. System Architecture & Role-Based Design

### Role-Based Authentication Flow
- Users can register and log in using **Email + Password**, **OTP**, or **Google Authentication**.
- Each user record in MySQL (`users` table) stores `id`, `username`, `email`, `password_hash`, and `role` (`customer` or `seller`).
- Login authenticates the user and routes them based on their role:
  - **`customer`** → Storefront (`shop.html`): browse/search products, manage wishlist & cart, apply coupons, checkout with Razorpay, track/cancel/return orders, and view logged-in `username` and `email`.
  - **`seller`** → Seller/Admin Dashboard (`seller-dashboard.html`): add/update/delete products, manage coupons, update order statuses, and view sales, orders, and inventory reports.

---

## 3. Implementation Phases

### Phase 1: Environment & Project Structure
Set up the local development environment (Node.js 18+, MySQL 8+, JDK 17+, Maven, Chrome) and API credentials (Google OAuth Client ID, Razorpay Test Mode keys) with the following repository layout:
```text
ecommerce-oms-e2e-automation/
├── sql/                  # MySQL schema, constraints, stored procedures, seed data
├── backend/              # Node.js + Express REST APIs, Auth, Razorpay, MySQL pool
├── frontend/             # HTML, CSS, JS pages (login, register, shop, cart, checkout, orders, seller)
└── automation-tests/     # Java + Selenium + Cucumber + REST Assured + MySQL JDBC suite
```

### Phase 2: Database Schema & Business Rules (MySQL)
Design and execute `sql/schema.sql` in MySQL:
- **Tables**: `users`, `products`, `addresses`, `cart_items`, `wishlist_items`, `coupons`, `orders`, `order_items`, `payments`, `returns`.
- **Database Constraints**:
  - `UNIQUE` on `users(email)`
  - `CHECK (stock >= 0)` on `products`
  - `UNIQUE` on `orders(idempotency_key)` (prevents duplicate orders on double-click)
  - `UNIQUE` on `payments(razorpay_payment_id)` (prevents duplicate payment callbacks)
- **Transactions & Row-Level Locking (InnoDB)**:
  - **Order Placement**: `START TRANSACTION` with `SELECT stock FROM products WHERE id = ? FOR UPDATE` to prevent overselling during simultaneous purchases, enforce max 10 units per product, apply coupon rules (10% discount, max ₹500), and calculate delivery charges (free above ₹2,000, ₹100 otherwise).
  - **Order Cancellation**: Transaction with `FOR UPDATE` on `orders` to restore inventory **exactly once**.
  - **Role & Ownership Enforcement**: Backend middleware + SQL `WHERE user_id = ?` checks ensure customers only access their own orders and only `seller` accounts can modify products or view admin reports.

### Phase 3: Backend REST APIs (`backend/`) & Frontend UI (`frontend/`)
Build the Express REST APIs and HTML/CSS/JS pages with stable `data-testid` attributes on all interactive elements:
1. **Authentication (`register.html`, `login.html`)**:
   - Registration with `username`, `email`, `password` (minimum 8 characters), and `role`.
   - Email/Password login, OTP verification, and Google OAuth integration.
2. **Storefront, Wishlist & Cart (`shop.html`, `cart.html`, `wishlist.html`)**:
   - Product search, category filtering, sorting, and pagination.
   - Wishlist add/remove and cart quantity management (1–10 units, capped at available stock).
   - Coupon validation (`SAVE10`, expired coupon rejection, single coupon per order).
3. **Checkout, Razorpay & Orders (`checkout.html`, `orders.html`)**:
   - Address selection and server-side order creation (`POST /api/checkout/create-order`).
   - Razorpay Checkout popup supporting simulated **Success**, **Failure**, and **Pending** states.
   - Signature verification (`POST /api/payments/verify`) and idempotent webhook handling (`POST /api/payments/webhook`).
   - Order tracking, cancellation, and 7-day return window enforcement.
4. **Seller Dashboard (`seller-dashboard.html`)**:
   - Product CRUD, order management, and sales/inventory reconciliation reports.

### Phase 4: Test Automation Framework (`automation-tests/`)
Build a Maven-based automation framework covering all **120+ required test cases**:
- **UI / E2E Tests (Selenium + Cucumber + Page Object Model)**:
  - *Authentication & Profile*: Verify registration with valid `username`/`email`, reject duplicate `email`, validate 7 vs 8-character password boundary, verify `username` and `email` display after login, and validate role-based redirection (`customer` vs `seller`).
  - *Storefront & Cart*: Partial/invalid keyword search, out-of-stock blocking, cart quantity boundaries (0, 1, 10, 11).
  - *Coupons & Checkout*: Discount calculation at min/max boundaries (₹500 cap), delivery charge boundary (₹2,000 vs ₹2,001), expired coupon, double-click on Place Order, browser refresh during checkout, Razorpay payment failure.
  - *Orders, Returns & Access Control*: Post-payment cancellation, return request after 7 days, unauthorized access to another customer's order or seller endpoints.
- **API Tests (REST Assured + JSON — 20+ tests)**:
  - Direct validation of all `/api/*` endpoints using JSON test fixtures (`testdata/*.json`), verifying HTTP status codes, JSON payloads, role-based access (`403` for unauthorized actions), and Razorpay webhook idempotency.
- **Database Tests (MySQL JDBC + SQL — 15+ tests)**:
  - Direct SQL verification against MySQL after UI/API flows: stock consistency on payment failure, single stock restoration on cancellation, no negative inventory, and sales report reconciliation (`orders` vs `payments`).
- **Integration Tests (10+ tests)**:
  - End-to-end flows spanning HTML/JS UI → Express REST API → Razorpay → MySQL DB → Seller Reports.
- **Performance & Concurrency Tests (5+ tests)**:
  - **Festive Sale Challenge**: Simulate **100 concurrent customers** attempting to purchase a product with **10 available units** using Java `ExecutorService` (and/or JMeter), verifying that exactly 10 orders succeed, 90 are rejected cleanly, and final MySQL `stock` equals `0`.

---

## 4. Test Coverage Targets & Deliverables
| Testing Category | Minimum Target | Primary Tooling |
|---|---|---|
| Functional Testing | 35 | Selenium + Cucumber |
| Negative Testing | 20 | Selenium + Cucumber + REST Assured |
| Boundary Value Testing | 15 | Cucumber Scenario Outlines + JSON |
| API Testing | 20 | REST Assured + Jackson (JSON) |
| Database Testing | 15 | MySQL JDBC + SQL |
| Integration Testing | 10 | End-to-End UI/API/DB Flows |
| Performance Testing | 5 | Java Concurrency / JMeter |
| **Total** | **120** | **Cucumber HTML / TestNG Reports** |

### Final Deliverables
1. Working E-Commerce & OMS prototype running locally with **MySQL**, **HTML/CSS/JS**, **Node.js/Express**, **Google Auth/OTP**, and **Razorpay Test Mode**.
2. Complete `automation-tests/` Maven project with 120+ passing automated tests.
3. Execution reports (Cucumber HTML & TestNG) and Festive Sale 100-user concurrency test results.

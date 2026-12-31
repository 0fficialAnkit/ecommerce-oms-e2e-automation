# LootDrop. — E-Commerce & Order Management System (OMS)

A full-stack **Gaming Gear E-Commerce & Order Management System** built with **HTML, CSS, Vanilla JavaScript, Node.js, Express, MySQL, and Razorpay Test Mode API**, designed for **End-to-End Automation Testing (Project 1 Capstone)**.

---

## Tech Stack
- **Frontend**: HTML5, CSS3 (Dark Minimalist UI), Vanilla JavaScript (`data-testid` attributes for Selenium)
- **Backend**: Node.js + Express REST APIs
- **Database**: MySQL (InnoDB transactions with `SELECT ... FOR UPDATE` row-level locking)
- **Authentication**: Email/Password (JWT + bcrypt), Email OTP, Google OAuth 2.0, Role-Based Routing (`customer` vs `seller`)
- **Payments**: Razorpay Test Mode API (with built-in local simulator fallback)

---

## Project Structure
```text
ecommerce-oms-e2e-automation/
├── sql/
│   └── schema.sql               # MySQL database schema & constraints
├── backend/
│   ├── .env                     # Local environment variables (gitignored)
│   ├── package.json
│   └── src/
│       ├── db.js                # MySQL connection pool
│       ├── seed.js              # Seeds demo users, 6 gaming products, and coupons
│       ├── server.js            # Express server + static frontend hosting
│       ├── middleware/auth.js   # JWT & role authorization middleware
│       └── routes/              # auth.js, products.js, cart.js, checkout.js, orders.js
├── frontend/
│   ├── css/styles.css           # Dark-mode theme & toast notifications
│   ├── js/api.js                # Shared API client, navbar, cart badge & account menu
│   ├── images/products/         # Product images (p0 for hero, p1–p6 for products)
│   ├── index.html
│   ├── login.html
│   ├── register.html
│   ├── shop.html                # Hero, featured strip, product modal, search, filters
│   ├── cart.html                # Cart management & wishlist
│   ├── checkout.html            # Address, coupons, Razorpay / simulator payment
│   ├── orders.html              # Order tracking, cancel & 7-day return
│   └── seller-dashboard.html    # Product CRUD, order management & sales reports
└── automation-tests/            # Java + Selenium + Cucumber automation workspace
```

---

## Setup on a New Device

### 1. Prerequisites
- **Node.js** v18+ (`node -v`)
- **MySQL** 8+ (`mysql --version`)
- **Java (JDK 17+)** & **Maven** (for running Selenium/Cucumber automation tests)

### 2. Clone the Repository
```bash
git clone <your-repo-url>
cd ecommerce-oms-e2e-automation
```

### 3. Create the MySQL Database & Tables
```bash
mysql -u root -p < sql/schema.sql
```

### 4. Configure `backend/.env`
Create `backend/.env` with your local MySQL password and optional Razorpay/Google credentials:
```env
PORT=5001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=YOUR_MYSQL_PASSWORD
DB_NAME=ecommerce_oms

JWT_SECRET=super_secret_jwt_key_change_me

GOOGLE_CLIENT_ID=your_google_client_id_here
RAZORPAY_KEY_ID=your_razorpay_test_key_id
RAZORPAY_KEY_SECRET=your_razorpay_test_key_secret
```
> **Note on Razorpay**: If `RAZORPAY_KEY_ID` starts with `your_`, checkout automatically uses the built-in **Razorpay Test Simulator** (Success / Failure). To open the live Razorpay Test Checkout popup, paste your free Test Mode keys from [dashboard.razorpay.com](https://dashboard.razorpay.com/).

### 5. Install Dependencies & Seed Data
```bash
cd backend
npm install
node src/seed.js
```

### 6. Start the Server
```bash
node src/server.js
```
Open **`http://localhost:5001`** in your browser.

---

## Default Login Credentials & Test Data

### Demo Accounts
| Role | Email | Password | Lands On |
|---|---|---|---|
| **Customer** | `customer@demo.com` | `Customer@123` | `shop.html` |
| **Seller** | `seller@demo.com` | `Seller@123` | `seller-dashboard.html` |

### Test Coupons
- `SAVE10` — **10% discount** (capped at **₹500**)
- `EXPIRED10` — Expired coupon (for negative testing)

### Product Images (`frontend/images/products/`)
Supported extensions: `.jpg`, `.jpeg`, `.png`, `.webp`
- `p0.*` — Hero spotlight image on `shop.html`
- `p1.*` — HyperPulse Wireless Gaming Headset (`stock: 10`)
- `p2.*` — ApexStrike Pro Wireless Mouse (`stock: 25`)
- `p3.*` — NovaView 27" 240Hz Gaming Monitor (`stock: 12`)
- `p4.*` — RTX 4070 Ti Super Gaming GPU (`stock: 8`)
- `p5.*` — Ryzen 9 9950X Gaming CPU (`stock: 0`, Out of Stock)
- `p6.*` — TitanCore Ergonomic Gaming Chair (`stock: 15`)

---

## Business Rules Implemented
1. Unique email addresses on registration (`409` on duplicate).
2. Minimum 8-character password enforcement.
3. Stock validation (`CHECK (stock >= 0)`) and max **10 units** per product per order.
4. Free delivery for orders above **₹2,000**; **₹100** delivery charge for orders of ₹2,000 or below.
5. Single coupon per order (10% discount, max ₹500).
6. Failed payments do not confirm orders and automatically restore reserved stock.
7. Idempotency keys prevent duplicate orders on repeated clicks/callbacks.
8. Order cancellation restores inventory **exactly once**.
9. Return requests allowed only within **7 days** of delivery.
10. Role & ownership enforcement (customers cannot view other customers' orders or modify products).
11. Row-level locking (`SELECT ... FOR UPDATE`) prevents overselling under concurrent purchases.

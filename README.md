# CARPE DIEM

Custom Printing, Luxury Streetwear, and Personalized Products E-Commerce Platform built on the **MERN Stack**.

## Tech Stack

- **Frontend:** React 19, Vite, JavaScript, Tailwind CSS v4, React Router DOM v7, Redux Toolkit, Axios, Lucide React
- **Backend:** Node.js, Express.js, JavaScript, Mongoose
- **Database:** MongoDB Atlas
- **Authentication:** JWT in `HttpOnly` cookies, `bcrypt`, `tokenVersion` session revocation, role-based authorization (`customer`, `admin`)
- **File Storage:** Private local storage provider (`server/src/storage/providers/localPrivateStorage.js`) with magic-byte verification, SVG sanitization, and SHA-256 integrity checksums
- **Payments:** Modular Razorpay integration (`server/src/services/paymentService.js`) with HMAC-SHA256 signature & webhook verification

## Folder Structure

```text
Carpe-Diem/
├── client/                 # React + Vite frontend
│   ├── public/             # Static public assets (images, icons, fonts, banners)
│   ├── src/
│   │   ├── app/            # App entry, providers, router
│   │   ├── components/     # Shared UI, common, and layout components
│   │   ├── config/         # Frontend environment config
│   │   ├── constants/      # Demo catalog constants (dev fallback)
│   │   ├── features/       # Feature modules (home, products, customization, cart, checkout, auth, profile, admin, etc.)
│   │   ├── layouts/        # AuthLayout, AdminLayout
│   │   ├── routes/         # ProtectedRoute
│   │   ├── services/       # Axios apiClient & catalogService
│   │   ├── store/          # Redux Toolkit store & slices
│   │   ├── styles/         # Tailwind CSS entry
│   │   └── utils/          # Currency formatting & guest session ID
│   └── vite.config.js      # Vite dev server (5173) & /api proxy (5005)
├── server/                 # Node.js + Express REST API
│   ├── src/
│   │   ├── config/         # Environment loading & startup validation
│   │   ├── database/       # Mongoose Atlas connection & graceful shutdown
│   │   ├── models/         # 12 Mongoose schemas
│   │   ├── controllers/    # HTTP request handlers
│   │   ├── routes/         # Versioned /api/v1 routes
│   │   ├── middleware/     # Auth, rate limiting, DB 503 guard, NoSQL sanitization, error handler
│   │   ├── services/       # Auth, pricing engine, Razorpay payment service
│   │   ├── storage/        # Private artwork storage providers
│   │   ├── utils/          # AppError, asyncHandler, magic-byte fileSignature
│   │   ├── validators/     # Auth input validation
│   │   ├── app.js          # Express app setup
│   │   └── server.js       # HTTP server entry point
│   ├── scripts/            # Admin creation CLI script
│   ├── storage/            # Private uploaded customer designs (gitignored)
│   ├── tests/              # Automated backend E2E verification suite
│   └── .env.example        # Canonical backend environment template
├── docs/                   # Architecture, API, and testing docs
├── scripts/                # Root verification scripts
└── package.json            # Root dev & build orchestration scripts
```

## Setup & Installation

1. **Install all dependencies:**
   ```bash
   npm run install:all
   ```

2. **Configure backend environment:**
   Copy `server/.env.example` to `server/.env` and fill in your credentials:
   ```bash
   cp server/.env.example server/.env
   ```
   Required variables in `server/.env`:
   - `PORT=5005`
   - `NODE_ENV=development`
   - `MONGODB_URI=<your MongoDB Atlas SRV URI>`
   - `JWT_SECRET=<strong random secret>`
   - `FRONTEND_URL=http://localhost:5173`
   - Optional Razorpay keys: `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`

3. **Create an Admin Account (once MongoDB Atlas is connected):**
   ```bash
   node server/scripts/create-admin.mjs "Admin Name" "admin@example.com" "StrongPass123"
   ```

## Development & Build Commands

- **Run frontend and backend together:** `npm run dev`
- **Run frontend only (`http://localhost:5173`):** `npm run dev:client`
- **Run backend only (`http://localhost:5005`):** `npm run dev:server`
- **Build frontend production bundle (`client/dist`):** `npm run build`
- **Run backend E2E verification suite:** `node server/tests/e2e-verification.mjs`

## Key Flows & API (`/api/v1`)

- **Health & Readiness:** `GET /api/v1/health`, `GET /api/v1/health/live`, `GET /api/v1/health/ready`
- **Authentication:** `HttpOnly` JWT cookies with `tokenVersion` revocation (`/api/v1/auth/{register,login,logout,me}`)
- **Custom Artwork Upload:** `POST /api/v1/designs/upload` validates magic bytes (PDF, PNG, JPG, WEBP, sanitized SVG), computes SHA-256, and stores original files in private non-public storage
- **Guest Shopping + Auth Checkout Gate:** Guests can browse, customize, and add items to cart; `/checkout`, `/api/v1/orders`, and `/api/v1/payments` require login and automatically merge the guest cart on sign-in/registration
- **Server-Side Pricing:** `pricingService.js` recalculates base price, variant surcharges, print charges, coupons, shipping, and tax on the backend
- **Payments:** Razorpay order creation, HMAC-SHA256 signature verification, and webhook verification (`server/src/services/paymentService.js`)

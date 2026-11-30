# Patient Management System

Stack: React (Vite) · Redux Toolkit · React Router · NestJS · TypeORM · PostgreSQL · Razorpay

## Setup
1. `createdb patient_db` (or create it in pgAdmin)
2. Backend: `cd backend && cp .env.example .env` → fill DB + Razorpay TEST keys → `npm install && npm run start:dev`
   - Tables are auto-created (TypeORM synchronize). Seeds `admin@example.com / Admin@123`.
3. Frontend: `cd frontend && cp .env.example .env && npm install && npm run dev`
4. Open http://localhost:5173

## Why Redux?
Auth, patients, bills and payments are used across several pages/components. Redux Toolkit keeps one
predictable source of truth with standardized loading/error handling (createAsyncThunk), instead of prop drilling.

## State flow
Component → dispatch(thunk) → axios (adds JWT) → NestJS Controller (JwtAuthGuard + DTO validation)
→ Service → TypeORM → PostgreSQL → consistent `{success, data}` response → slice reducers
(pending/fulfilled/rejected) → useSelector re-renders UI.

## Razorpay flow
Pay click → POST /payments/order (backend validates bill, creates order with secret key, saves Payment=Pending)
→ Checkout opens with orderId + public key → on success frontend sends order_id, payment_id, signature to
POST /payments/verify → backend recomputes HMAC-SHA256 with RAZORPAY_KEY_SECRET → if valid, a DB transaction
sets Payment=Paid and Bill=Paid. Dismissed popup → Cancelled; payment.failed → Failed.
The secret key only exists in backend `.env`.

## API
POST /auth/login
GET/POST /patients · GET/PUT/DELETE /patients/:id   (?search=&gender=)
GET/POST /bills · GET/PUT/DELETE /bills/:id
POST /payments/order · POST /payments/verify · POST /payments/status · GET /payments · GET /payments/:id
GET /dashboard
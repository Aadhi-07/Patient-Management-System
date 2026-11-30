# Patient Management System

A full-stack Patient Management System built to manage patient records, billing, and online payments through a centralized application. The system integrates a React frontend, Redux Toolkit for state management, a NestJS backend, PostgreSQL for data persistence, and Razorpay for online payment processing.

## Features

### Authentication
- User login with email and password
- Form validation and error handling
- Redux-based authentication state
- Protected application routes
- Logout functionality

### Dashboard
- Total patient count
- Recently added patients
- Total number of bills
- Total paid amount
- Total pending amount
- Quick navigation to patient management and billing

### Patient Management
- Add new patient records
- View all patients
- View individual patient details
- Edit existing patient information
- Delete patients with confirmation
- Search patients by name
- Filter patients by gender
- Form validation

### Billing Management
- Create patient bills
- Associate bills with patients
- Add service descriptions, amount and tax
- Calculate total bill amount
- View, edit and delete bills
- Track payment status
- View bill details

### Payment Integration
- Razorpay Checkout integration
- Backend-generated Razorpay orders
- Payment signature verification
- Secure payment processing
- Automatic bill status updates after verified payments
- Payment history and details
- Payment status tracking

### Error Handling
- Login validation
- Invalid email and input validation
- Duplicate patient email handling
- Patient and bill not found handling
- API and network error handling
- Payment failure handling
- Payment signature verification errors

## Tech Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript |
| State Management | Redux Toolkit |
| Routing | React Router |
| Backend | Node.js, NestJS |
| API | REST APIs |
| Database | PostgreSQL |
| ORM | TypeORM / Prisma |
| Payments | Razorpay |
| Authentication | JWT |
| Tools | Git, GitHub, Postman |

## Architecture

```mermaid
flowchart TD
    A[React Frontend] --> B[Redux Toolkit]
    B --> C[REST API]
    C --> D[NestJS Backend]
    D --> E[Controllers]
    E --> F[Services]
    F --> G[PostgreSQL]
    F --> H[Razorpay API]
    H --> I[Payment Verification]
    I --> G
```

## Application Modules

### Authentication Module
Handles user login, authentication, session state and protected routes.

### Patient Module
Manages patient records, including creation, retrieval, updates, deletion, searching and filtering.

### Billing Module
Handles bill creation, bill management, tax calculations and payment status tracking.

### Payment Module
Integrates Razorpay for order creation, payment processing and server-side payment verification.

## Database Schema

The application uses PostgreSQL with relational data structures.

### Users
| Field | Description |
|---|---|
| id | Primary key |
| name | User name |
| email | Unique email |
| password | Hashed password |
| created_at | Account creation timestamp |

### Patients
| Field | Description |
|---|---|
| id | Primary key |
| name | Patient name |
| age | Patient age |
| gender | Patient gender |
| phone | Contact number |
| email | Patient email |
| address | Patient address |
| created_at | Record creation timestamp |
| updated_at | Last updated timestamp |

### Bills
| Field | Description |
|---|---|
| id | Primary key |
| patient_id | Foreign key referencing patient |
| description | Service description |
| amount | Base amount |
| tax | Tax amount |
| total_amount | Final bill amount |
| payment_status | Pending, Paid, Failed or Cancelled |
| created_at | Bill creation timestamp |
| updated_at | Last updated timestamp |

### Payments
| Field | Description |
|---|---|
| id | Primary key |
| bill_id | Foreign key referencing bill |
| razorpay_order_id | Razorpay order identifier |
| razorpay_payment_id | Razorpay payment identifier |
| razorpay_signature | Payment signature |
| amount | Payment amount |
| payment_status | Payment status |
| created_at | Payment creation timestamp |
| updated_at | Last updated timestamp |

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Authenticate user |

### Patients

| Method | Endpoint | Description |
|---|---|---|
| GET | `/patients` | Retrieve all patients |
| GET | `/patients/:id` | Retrieve patient details |
| POST | `/patients` | Create a patient |
| PATCH | `/patients/:id` | Update patient details |
| DELETE | `/patients/:id` | Delete a patient |

### Bills

| Method | Endpoint | Description |
|---|---|---|
| GET | `/bills` | Retrieve all bills |
| GET | `/bills/:id` | Retrieve bill details |
| POST | `/bills` | Create a bill |
| PATCH | `/bills/:id` | Update bill details |
| DELETE | `/bills/:id` | Delete a bill |

### Payments

| Method | Endpoint | Description |
|---|---|---|
| POST | `/payments/create-order` | Create Razorpay order |
| POST | `/payments/verify` | Verify payment signature |
| GET | `/payments/:id` | Retrieve payment details |

> Actual routes may vary depending on the implementation.

## Payment Flow

1. User selects a pending bill.
2. Frontend sends a request to the NestJS backend to create a Razorpay order.
3. Backend validates the bill and creates an order using Razorpay.
4. Razorpay Order ID is returned to the frontend.
5. Razorpay Checkout opens.
6. User completes the payment.
7. Payment details are submitted to the backend.
8. Backend verifies the payment signature using the Razorpay secret key.
9. Payment information is stored in PostgreSQL.
10. Bill status is updated to Paid after successful verification.

## Installation & Setup

### Prerequisites

- Node.js
- npm
- PostgreSQL
- Git
- Razorpay account

### 1. Clone the Repository

```bash
git clone https://github.com/Aadhi-07/Patient-Management-System.git
cd Patient-Management-System
```

### 2. Backend Setup

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:

```env
DATABASE_URL=postgresql://username:password@localhost:5432/patient_management

JWT_SECRET=your_jwt_secret

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

PORT=3000
```

Start the backend:

```bash
npm run start:dev
```

### 3. Frontend Setup

Navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env` file:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

### 4. Database Setup

Create a PostgreSQL database:

```sql
CREATE DATABASE patient_management;
```

Configure the database connection in the backend environment variables and run the project's migrations or schema setup.

## Redux State Management

Redux Toolkit is used to manage shared application state across components.

- **Authentication:** Logged-in user and authentication state.
- **Patients:** Patient records, loading state and API errors.
- **Billing:** Bill records and billing-related operations.
- **Payments:** Payment status, processing state and errors.

Redux provides a centralized state store, making it easier to synchronize application data, handle API operations and update the UI after successful mutations.

## Security

- Backend validation of incoming requests
- Protected routes and authentication guards
- Secure password handling
- Server-side Razorpay payment verification
- Secret credentials stored in environment variables
- Frontend never exposes the Razorpay secret key
- Database constraints and relational integrity

## Future Enhancements

- Pagination and sorting
- Role-based access control
- Invoice PDF generation and downloads
- Razorpay webhook integration
- Automated testing
- Advanced patient search
- Swagger API documentation

## Author

**Aadhi J**

[GitHub](https://github.com/Aadhi-07)

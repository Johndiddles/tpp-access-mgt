# E-commerce Access Management System

A full-stack access management solution featuring Role-Based Access Control (RBAC) and dynamic resource management.

## 🚀 Deployed Application

- **Frontend**: [https://tpp-access-mgt.vercel.app/](https://tpp-access-mgt.vercel.app/)
- **Backend**: [https://tpp-access-mgt.onrender.com](https://tpp-access-mgt.onrender.com)

## 🛠 Project Structure

- `access-mgt-be`: Backend (Express, Prisma, PostgreSQL)
- `access-mgt-fe`: Frontend (Next.js, Tailwind CSS)

## ⚙️ Local Setup

### Prerequisites

- Node.js (v18+)
- PostgreSQL

### 1. Backend Setup (`access-mgt-be`)

1. Navigate to the backend directory:

   ```bash
   cd access-mgt-be
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure environment variables. Create a `.env` file based on the example below:

   **`.env` Example**

   ```env
   PORT=5770
   # Replace with your local or cloud database URL
   DATABASE_URL="postgresql://user:password@localhost:5432/access_mgt_db"
   JWT_SECRET="your_secure_jwt_secret"
   DEFAULT_PASSWORD="Password123@"
   ```

4. Initialize the database and start the server:

   ```bash
   # This generates the client, runs migrations, seeds data, and starts the server
   npm run deploy:run
   ```

   _Alternatively, for development:_

   ```bash
   npx prisma generate
   npx prisma migrate dev
   npx prisma db seed
   npm run dev
   ```

### 2. Frontend Setup (`access-mgt-fe`)

1. Navigate to the frontend directory:

   ```bash
   cd access-mgt-fe
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Configure environment variables. Create a `.env` file:

   **`.env` Example**

   ```env
   # Point to your local backend or the deployed backend
   NEXT_PUBLIC_BASE_URL="http://localhost:5770/api"
   # NEXT_PUBLIC_BASE_URL="https://tpp-access-mgt.onrender.com/api"
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Access the application at `http://localhost:3000`.

## 🧪 Testing the Deployed Version

### Credentials

The system is seeded with the following default accounts. \_Password for all: `Password123@`.

| Role                 | Email                            | Scope                |
| -------------------- | -------------------------------- | -------------------- |
| **Admin**            | `admin@ecommerce.com`            | Full Access          |
| **Location Manager** | `uk_manager@ecommerce.com`       | UK Location          |
| **Product Manager**  | `electronics_boss@ecommerce.com` | Electronics Category |
| **Customer**         | `customer@gmail.com`             | UK Location          |

### Verification Flows

1. **Login** as Admin to view all resources.
2. **Create/Update Orders** as a Customer.
3. **Manage Orders** as a Manager (restricted to specific locations/products).

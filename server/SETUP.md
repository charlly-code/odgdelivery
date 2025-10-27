# Server Environment Setup Guide

## Create `.env` file in `server/` directory

Copy this content to `server/.env` and update the values:

```env
PORT=4000
NODE_ENV=development

# MySQL Database Configuration
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=odb_db

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d

# App Configuration
APP_BASE_URL=http://localhost:4000

# Paystack Configuration (get from https://dashboard.paystack.com/#/settings/api)
PAYSTACK_SECRET_KEY=sk_test_your_paystack_secret_key_here

# Firebase Cloud Messaging (get from Firebase Console)
FCM_SERVER_KEY=your_fcm_server_key_here

# Admin API Key (for rider verification)
ADMIN_API_KEY=your_admin_api_key_change_this
```

## Required Steps:

1. **Create the database:**
   ```sql
   CREATE DATABASE odb_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   ```

2. **Run the schema:**
   ```bash
   mysql -u root -p odb_db < server/schema.sql
   ```

3. **Update `.env` values:**
   - Replace `your_mysql_password_here` with your actual MySQL password
   - Generate a strong JWT secret (32+ characters)
   - Get Paystack secret key from dashboard
   - Get FCM server key from Firebase Console
   - Set a secure admin API key

4. **Install dependencies and start:**
   ```bash
   cd server
   npm install
   npm run dev
   ```

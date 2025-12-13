# Environment Variables Setup Guide

This guide explains how to set up environment variables for local development and deployment.

## Frontend Environment Variables

Create a `.env.local` file in the root directory with the following:

```env
# Backend API URL
# Local development: http://localhost:5000/api
# Production: https://your-railway-app.railway.app/api
VITE_API_URL=http://localhost:5000/api
```

### For Vercel Deployment:
1. Go to your Vercel project → Settings → Environment Variables
2. Add: `VITE_API_URL` = `https://your-railway-app.railway.app/api`

## Backend Environment Variables

Copy `server/config/env.example.txt` to `server/.env` and update the values:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Connection (REQUIRED)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/shreejiproperty?retryWrites=true&w=majority

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:5173

# JWT Configuration (REQUIRED)
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=7d
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production

# Twilio Configuration (Optional - for OTP/SMS)
TWILIO_ACCOUNT_SID=your-twilio-account-sid
TWILIO_AUTH_TOKEN=your-twilio-auth-token
TWILIO_PHONE_NUMBER=+1234567890

# AWS S3 Configuration (Optional - for file storage)
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=ap-south-1
AWS_S3_BUCKET=shreejiproperty-documents
```

### For Railway Deployment:
1. Go to your Railway project → Variables tab
2. Add all the variables from above
3. Update `MONGODB_URI` with your MongoDB Atlas connection string
4. Update `FRONTEND_URL` with your Vercel domain

## Generating Secure Secrets

For production, generate secure random strings:

```bash
# Generate JWT_SECRET
openssl rand -base64 32

# Generate JWT_REFRESH_SECRET
openssl rand -base64 32
```

## Required vs Optional Variables

### Required (Minimum for app to work):
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `JWT_REFRESH_SECRET` - Refresh token secret
- `FRONTEND_URL` - Frontend URL for CORS

### Optional (for additional features):
- `TWILIO_*` - For SMS/OTP functionality
- `AWS_*` - For S3 file storage in production

## Notes

- Never commit `.env` or `.env.local` files to git
- Always use strong, unique secrets in production
- Update `FRONTEND_URL` to match your actual frontend domain
- MongoDB Atlas connection string should include the database name (`shreejiproperty`)


# Deployment Guide

This guide explains how to deploy the Shreeji Property application to Vercel (frontend) and Railway (backend).

## Architecture

- **Frontend**: React + Vite (deployed on Vercel)
- **Backend**: Node.js + Express (deployed on Railway)
- **Database**: MongoDB Atlas

## Prerequisites

1. GitHub account with repository access
2. Vercel account
3. Railway account
4. MongoDB Atlas account

## Step 1: MongoDB Atlas Setup

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (or use existing)
3. Create a database user:
   - Go to Database Access → Add New Database User
   - Create username and password
   - Save credentials securely
4. Configure Network Access:
   - Go to Network Access → Add IP Address
   - Add `0.0.0.0/0` to allow all IPs (or specific Railway IPs)
5. Get Connection String:
   - Go to Database → Connect → Connect your application
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Format: `mongodb+srv://username:password@cluster.mongodb.net/shreejiproperty?retryWrites=true&w=majority`

## Step 2: Backend Deployment (Railway)

1. Go to [Railway](https://railway.app)
2. Click "New Project" → "Deploy from GitHub repo"
3. Select your repository
4. Railway will detect the `server` folder automatically
5. Add Environment Variables:
   - Go to your project → Variables tab
   - Add the following:
     ```
     NODE_ENV=production
     PORT=5000
     MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/shreejiproperty?retryWrites=true&w=majority
     JWT_SECRET=your-super-secret-jwt-key-change-this
     JWT_EXPIRES_IN=7d
     JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-this
     FRONTEND_URL=https://shreejiproperty.com
     ```
   - Add Twilio credentials if using OTP:
     ```
     TWILIO_ACCOUNT_SID=your-twilio-account-sid
     TWILIO_AUTH_TOKEN=your-twilio-auth-token
     TWILIO_PHONE_NUMBER=+1234567890
     ```
6. Railway will automatically deploy
7. Copy the deployment URL (e.g., `https://your-app.railway.app`)
8. Update `FRONTEND_URL` in Railway variables with your Vercel domain

## Step 3: Frontend Deployment (Vercel)

1. Go to [Vercel](https://vercel.com)
2. Click "Add New Project" → Import your GitHub repository
3. Configure Project:
   - Framework Preset: Vite
   - Root Directory: `./` (root of repo)
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Add Environment Variables:
   - Go to Project Settings → Environment Variables
   - Add:
     ```
     VITE_API_URL=https://your-railway-app.railway.app/api
     ```
   - Replace `your-railway-app.railway.app` with your actual Railway URL
5. Deploy
6. Vercel will provide a domain (e.g., `shreejiproperty.vercel.app`)
7. Add Custom Domain (optional):
   - Go to Project Settings → Domains
   - Add your custom domain (e.g., `shreejiproperty.com`)
   - Follow DNS configuration instructions

## Step 4: Update CORS Settings

After deploying both frontend and backend:

1. Update Railway `FRONTEND_URL` variable with your Vercel domain:
   ```
   FRONTEND_URL=https://shreejiproperty.com
   ```
   Or if using Vercel default domain:
   ```
   FRONTEND_URL=https://shreejiproperty.vercel.app
   ```

2. Redeploy Railway app (or it will auto-redeploy)

## Step 5: Create Initial Admin User

1. SSH into Railway or use Railway CLI:
   ```bash
   railway run npm run seed
   ```
   
   Or connect to MongoDB Atlas and manually create an admin user:
   ```javascript
   // In MongoDB Compass or MongoDB Shell
   use shreejiproperty
   db.admins.insertOne({
     name: "Super Admin",
     email: "admin@shreejiproperty.com",
     password: "$2a$10$...", // Hashed password
     role: "super_admin",
     isActive: true,
     // ... other fields
   })
   ```

## Environment Variables Summary

### Frontend (Vercel)
- `VITE_API_URL` - Backend API URL

### Backend (Railway)
- `NODE_ENV` - Environment (production)
- `PORT` - Server port (5000)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - JWT signing secret
- `JWT_EXPIRES_IN` - JWT expiration (7d)
- `JWT_REFRESH_SECRET` - Refresh token secret
- `FRONTEND_URL` - Frontend URL for CORS
- `TWILIO_ACCOUNT_SID` - Twilio account SID (optional)
- `TWILIO_AUTH_TOKEN` - Twilio auth token (optional)
- `TWILIO_PHONE_NUMBER` - Twilio phone number (optional)

## Troubleshooting

### Frontend shows "Missing Supabase env vars" error
- This error should be fixed. If you still see it, make sure:
  1. Supabase dependencies are removed from `package.json`
  2. All Supabase imports are replaced with API calls
  3. Rebuild the frontend: `npm run build`

### CORS errors
- Check `FRONTEND_URL` in Railway matches your Vercel domain exactly
- Ensure Railway allows your frontend origin

### Database connection errors
- Verify MongoDB Atlas network access allows Railway IPs
- Check `MONGODB_URI` is correct and password is URL-encoded
- Ensure database user has proper permissions

### Build failures
- Check Railway logs for specific errors
- Verify all environment variables are set
- Ensure `package.json` has correct dependencies

## Local Development

1. Clone repository
2. Install dependencies:
   ```bash
   npm install
   cd server && npm install
   ```
3. Copy `.env.example` to `.env` in both root and server folders
4. Update environment variables
5. Start backend:
   ```bash
   cd server
   npm run dev
   ```
6. Start frontend:
   ```bash
   npm run dev
   ```

## Support

For issues or questions, check:
- Railway logs: Railway dashboard → Deployments → View logs
- Vercel logs: Vercel dashboard → Deployments → View logs
- MongoDB Atlas logs: Atlas dashboard → Monitoring


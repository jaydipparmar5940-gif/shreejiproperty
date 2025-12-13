# Vercel Environment Variables Setup

## Frontend Deployment (Vercel)

Your frontend is deployed on Vercel at:
- **Custom Domain:** https://shreejiproperty.com
- **Vercel Domain:** https://shreejiproperty.vercel.app

### Required Environment Variables in Vercel:

1. Go to your Vercel project → Settings → Environment Variables
2. Add the following:

```
VITE_API_URL=https://your-railway-app.railway.app/api
```

**Important:** Replace `your-railway-app.railway.app` with your actual Railway backend URL.

### How to Add:

1. Go to: https://vercel.com/jaydips-projects-fbbc2e6f/shreejiproperty/settings/environment-variables
2. Click "Add New"
3. Key: `VITE_API_URL`
4. Value: `https://your-railway-backend-url.railway.app/api`
5. Select environments: Production, Preview, Development
6. Click "Save"

After adding, **redeploy** your Vercel project for changes to take effect.

## Backend Deployment (Railway)

Your backend needs these environment variables:

```
FRONTEND_URL=https://shreejiproperty.com
MONGODB_URI=mongodb+srv://jaydipparmar5940_db_user:88AsWYVOOWIkAcKu@shreeji.j5brc9b.mongodb.net/shreejiproperty?retryWrites=true&w=majority&appName=shreeji
```

## Current Configuration Summary

### Frontend (Vercel):
- Domain: https://shreejiproperty.com
- Needs: `VITE_API_URL` pointing to Railway backend

### Backend (Railway):
- Needs: `FRONTEND_URL=https://shreejiproperty.com` (already configured in server/.env)
- MongoDB: Already configured

## Next Steps:

1. **Deploy backend to Railway** and get the Railway URL
2. **Add `VITE_API_URL` in Vercel** with the Railway backend URL
3. **Redeploy Vercel** frontend
4. **Test** the connection between frontend and backend


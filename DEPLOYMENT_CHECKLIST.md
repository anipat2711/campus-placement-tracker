# Deployment Checklist

Steps to deploy the Campus Placement Tracker (server on Render, client on Vercel).

1. **Push to GitHub**
   ```bash
   git add .
   git commit -m "ready for deployment"
   git push
   ```

2. **Render (backend)**
   - New Web Service → connect the repo.
   - Root directory: `server`
   - Set environment variables:
     - `MONGO_URI`
     - `JWT_SECRET`
     - `CLIENT_URL`
     - `NODE_ENV=production`
   - (Build/start commands come from `server/render.yaml`: `npm install` / `npm start`.)

3. **Vercel (frontend)**
   - New Project → connect the repo.
   - Root directory: `client`
   - Set `VITE_API_URL` to the Render URL (e.g. `https://placement-tracker-server.onrender.com/api`).
   - Deploy.

4. **MongoDB Atlas**
   - Confirm Network Access already allows `0.0.0.0/0`.

5. **Wire CLIENT_URL → Vercel**
   - Update `CLIENT_URL` in Render to the Vercel deployment URL.

6. **Redeploy Render**
   - Redeploy so the updated `CLIENT_URL` (and CORS origin) takes effect.

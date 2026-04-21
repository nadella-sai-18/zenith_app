# 🚀 Zenith Motors Deployment Guide

Follow these steps to take your Zenith Motors platform from local development to a live production environment.

## 1. Prepare your GitHub Repository
Vercel and Render both work best when connected to a GitHub repo.
1. Create a new, private repository on GitHub.
2. Initialize Git in your project folder:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Zenith Motors"
   git branch -M main
   git remote add origin YOUR_GITHUB_REPO_URL
   git push -u origin main
   ```

## 2. Deploy Backend (Render)
1. Sign up for a free account at [Render](https://render.com).
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository.
4. Use these settings:
   - **Name:** `zenith-api`
   - **Environment:** `Node`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
5. Click **Advanced** -> **Add Environment Variable**:
   - Key: `GROQ_API_KEY`
   - Value: `(Paste your key from console.groq.com)`
6. Click **Create Web Service**. 
7. Once "Live", copy your service URL (e.g., `https://zenith-api.onrender.com`).

## 3. Connect Frontend to Backend
1. Open `app.js` in your editor.
2. Search for `DEPLOYMENT TIP`.
3. Replace the `''` in the `API_URL` logic with your Render URL:
   ```javascript
   const API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
       ? 'http://localhost:8000' 
       : 'https://zenith-api.onrender.com'; // <--- PASTE HERE
   ```
4. Save, commit, and push back to GitHub: `git push`.

## 4. Deploy Frontend (Vercel)
1. Sign up for [Vercel](https://vercel.com).
2. Click **Add New** -> **Project**.
3. Import your GitHub repository.
4. Vercel will auto-detect this as a static project. Click **Deploy**.
5. Once finished, click the live link Zenith is now live!

---
**Note:** The first request to the Render free-tier backend might take 30-50 seconds to "wake up" after inactivity. This is normal for the free tier.

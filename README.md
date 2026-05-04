# OtakuVault

OtakuVault is a full-stack personal tracker for anime, manga, manhwa, and movies.
Users can register/login with JWT auth, search external APIs for metadata, and save
entries to their own private collection.

## Tech Stack

- Frontend: React + Vite + Tailwind CSS + Framer Motion
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- Auth: JWT + bcrypt

## Project Structure

- `client` - React frontend
- `server` - Express + MongoDB backend

## Features

- JWT authentication (`register`, `login`)
- User-specific library CRUD (`/api/items`)
- Debounced search suggestions
  - Jikan API for anime/manga/manhwa
  - TMDb API for movies
  - Unified backend search endpoint with auto-detection and optional type override
- Auto-filled entry details (title, type, image, genres, description)
- Personalized app heading and browser tab title (`<username>'s Records`)
- Filters by type/status/rating and sorting by latest/rating
- Tag input support on each item
- Dark, Netflix-inspired responsive card layout

## Setup

### 1) Backend

```bash
cd server
npm install
npm run dev
```

Create `.env` from `.env.example`.
- macOS/Linux: `cp .env.example .env`
- Windows PowerShell: `Copy-Item .env.example .env`

Set values in `server/.env`:

- `MONGODB_URI` - your MongoDB connection URI
- `JWT_SECRET` - strong random secret
- `CLIENT_URL` - frontend URL (default `http://localhost:5173`)
- `TMDB_API_KEY` - API key from [TMDb](https://www.themoviedb.org/settings/api)

### 2) Frontend

```bash
cd client
npm install
npm run dev
```

Create `.env` from `.env.example`.
- macOS/Linux: `cp .env.example .env`
- Windows PowerShell: `Copy-Item .env.example .env`

Set values in `client/.env`:

- `VITE_API_BASE_URL` - backend API URL (default `http://localhost:5000/api`)

## API Endpoints

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/items` (protected)
- `POST /api/items` (protected)
- `PUT /api/items/:id` (protected)
- `DELETE /api/items/:id` (protected)
- `GET /api/search?q=<query>&type=auto|anime|manga|manhwa|movie` (protected)

All protected endpoints require:

`Authorization: Bearer <token>`

## GitHub Push Guide

Run from project root:

```bash
git init
git add .
git commit -m "Build OtakuVault full-stack app"
git branch -M main
git remote add origin https://github.com/<your-username>/otakuvault.git
git push -u origin main
```

## Deployment Guide (Recommended)

### Backend on Render

1. Create a new **Web Service** from your GitHub repo.
2. Root directory: `server`
3. Build command: `npm install`
4. Start command: `npm start`
5. Add environment variables:
   - `PORT=5000`
   - `MONGODB_URI=<your-mongodb-uri>`
   - `JWT_SECRET=<strong-secret>`
   - `TMDB_API_KEY=<tmdb-key>`
   - `CLIENT_URL=<your-frontend-url>`

After deployment, copy backend URL like:
`https://otakuvault-api.onrender.com`

### Frontend on Vercel

1. Import the same GitHub repo in Vercel.
2. Set root directory to `client`.
3. Add environment variable:
   - `VITE_API_BASE_URL=https://otakuvault-api.onrender.com/api`
4. Deploy.

### Final Step

Update backend `CLIENT_URL` on Render to your actual Vercel URL and redeploy backend once.

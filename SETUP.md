# Flex Living Reviews Dashboard - Setup

## Prerequisites
- Node.js 18+
- MongoDB
- Google Cloud account (for Google Reviews)

## Backend Setup
1. Clone repository
2. Install dependencies: `npm install`
3. Set up environment variables in `.env`
4. Run MongoDB: `docker-compose up -d`
5. Seed database: `npm run seed`
6. Start server: `npm run dev`

## Frontend Setup
1. Navigate to frontend directory
2. Install dependencies: `npm install`
3. Configure environment in `.env`
4. Start development: `npm run dev`

## Google Integration
1. Get Google API key from Google Cloud Console
2. Enable Places API and Maps JavaScript API
3. Add API key to `.env` file
4. Restart application

## Deployment
1. Build frontend: `npm run build`
2. Deploy to Vercel/Netlify/Render
3. Configure environment variables
4. Connect to backend API
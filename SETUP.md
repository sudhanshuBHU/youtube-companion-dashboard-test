# YouTube Dashboard Setup Guide

## Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# YouTube API Configuration
YOUTUBE_VIDEO_ID=your_youtube_video_id_here

# Google OAuth2 Credentials (for YouTube API access)
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_REFRESH_TOKEN=your_google_refresh_token_here

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/youtube-dashboard
# Or for MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/youtube-dashboard
```

## Quick Setup for Development

1. **For immediate testing without YouTube API:**
   - Just set `YOUTUBE_VIDEO_ID=any_video_id` (e.g., `dQw4w9WgXcQ`)
   - The app will show mock data if YouTube API credentials are missing

2. **For full functionality:**
   - Set up Google Cloud Project
   - Enable YouTube Data API v3
   - Create OAuth2 credentials
   - Get refresh token using OAuth2 playground

## Running the App

```bash
npm run dev
```

The app will now handle missing YouTube API credentials gracefully and show mock data for development.

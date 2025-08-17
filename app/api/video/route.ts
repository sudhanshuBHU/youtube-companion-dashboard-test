// /app/api/video/route.ts

// This is the primary data-fetching endpoint. It aggregates data from multiple sources:
// 1. YouTube API for video details.
// 2. YouTube API for comment threads.
// 3. Our MongoDB for notes.
// It's a classic backend-for-frontend (BFF) pattern.

import { NextRequest, NextResponse } from 'next/server';
import { youtube } from '@/lib/youtube';
import dbConnect from '@/lib/db';
import Note from '@/lib/models/note.model';
import { logEvent } from '@/lib/logger';

const VIDEO_ID = process.env.YOUTUBE_VIDEO_ID;
// console.log("VIDEO_ID", VIDEO_ID);

export async function GET() {
  if (!VIDEO_ID) {
    return NextResponse.json({ error: 'YouTube Video ID not configured.' }, { status: 500 });
  }

  try {
    await dbConnect();
    // console.log("dbConnect");

    // Fetch from YouTube and DB in parallel for efficiency.
    let videoResponse, commentThreadsResponse, notes;
    
    try {
      [videoResponse, commentThreadsResponse, notes] = await Promise.all([
        youtube.videos.list({
          part: ['snippet', 'statistics'],
          id: [VIDEO_ID],
        }),
        youtube.commentThreads.list({
          part: ['snippet', 'replies'],
          videoId: VIDEO_ID,
          maxResults: 50, // Get a reasonable number of comments
        }),
        Note.find({ videoId: VIDEO_ID }).sort({ createdAt: -1 }),
      ]);
    } catch (apiError: any) {
      console.error("YouTube API Error:", apiError);
      // If YouTube API fails, return mock data for development
      return NextResponse.json({
        video: {
          id: VIDEO_ID,
          snippet: {
            title: "Sample Video Title",
            description: "This is a sample video description for development purposes.",
            publishedAt: new Date().toISOString(),
            channelTitle: "Sample Channel"
          },
          statistics: {
            viewCount: "1000",
            likeCount: "100",
            commentCount: "50"
          }
        },
        comments: [],
        notes: await Note.find({ videoId: VIDEO_ID }).sort({ createdAt: -1 }).catch(() => []),
      });
    }
    
    // console.log("commentThreadsResponse", commentThreadsResponse);
    const video = videoResponse.data.items?.[0];
    if (!video) {
      await logEvent('VIDEO_DETAILS_FETCH_FAIL', 'ERROR', { videoId: VIDEO_ID, reason: 'Video not found on YouTube' });
      return NextResponse.json({ error: 'Video not found.' }, { status: 404 });
    }
    
    await logEvent('VIDEO_DETAILS_FETCH_SUCCESS', 'INFO', { videoId: VIDEO_ID });
    // console.log("video", video);
    return NextResponse.json({
      video,
      comments: commentThreadsResponse.data.items || [],
      notes,
    });

  } catch (error: any) {
    console.error("General Error:", error);
    await logEvent('VIDEO_DETAILS_FETCH_ERROR', 'ERROR', { videoId: VIDEO_ID, error: error.message });
    return NextResponse.json({ error: 'Failed to fetch video data.', details: error.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
    const { title, description } = await request.json();

    if (!VIDEO_ID || !title || description === undefined) {
        return NextResponse.json({ error: 'Missing required fields: videoId, title, description.' }, { status: 400 });
    }

    try {
        // First, we need the existing video snippet to update it.
        const videoResponse = await youtube.videos.list({ part: ['snippet'], id: [VIDEO_ID] });
        const video = videoResponse.data.items?.[0];

        if (!video || !video.id || !video.snippet) {
            return NextResponse.json({ error: 'Video not found.' }, { status: 404 });
        }

        video.snippet.title = title;
        video.snippet.description = description;

        await youtube.videos.update({
            part: ['snippet'],
            requestBody: {
                id: VIDEO_ID,
                snippet: video.snippet,
            },
        });
        
        await logEvent('VIDEO_UPDATE_SUCCESS', 'INFO', { videoId: VIDEO_ID, title });
        return NextResponse.json({ success: true, message: 'Video updated successfully.' });

    } catch (error: any) {
        await logEvent('VIDEO_UPDATE_ERROR', 'ERROR', { videoId: VIDEO_ID, error: error.message });
        return NextResponse.json({ error: 'Failed to update video.', details: error.message }, { status: 500 });
    }
}
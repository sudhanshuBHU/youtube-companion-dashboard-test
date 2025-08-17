// /app/api/video/comment/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { youtube } from '@/lib/youtube';
import { logEvent } from '@/lib/logger';

const VIDEO_ID = process.env.YOUTUBE_VIDEO_ID;

// POST: Create a new top-level comment
// ======================================
export async function POST(request: NextRequest) {
    if (!VIDEO_ID) {
      return NextResponse.json({ error: 'YouTube Video ID not configured.' }, { status: 500 });
    }

    try {
        const { text } = await request.json();
        if (!text) {
            return NextResponse.json({ error: 'Comment text cannot be empty.' }, { status: 400 });
        }

        await youtube.commentThreads.insert({
            part: ['snippet'],
            requestBody: {
                snippet: {
                    videoId: VIDEO_ID,
                    topLevelComment: {
                        snippet: {
                            textOriginal: text,
                        },
                    },
                },
            },
        });

        await logEvent('COMMENT_CREATE_SUCCESS', 'INFO', { videoId: VIDEO_ID });
        return NextResponse.json({ success: true }, { status: 201 });

    } catch (error: any) {
        await logEvent('COMMENT_CREATE_ERROR', 'ERROR', { error: error.message });
        return NextResponse.json({ error: 'Failed to post comment.', details: error.message }, { status: 500 });
    }
}


// DELETE: Remove a comment
// ==========================
export async function DELETE(request: NextRequest) {
    try {
        const { commentId } = await request.json();
        if (!commentId) {
            return NextResponse.json({ error: 'Comment ID is required.' }, { status: 400 });
        }

        await youtube.comments.delete({ id: commentId });

        await logEvent('COMMENT_DELETE_SUCCESS', 'INFO', { commentId });
        return NextResponse.json({ success: true });

    } catch (error: any) {
        await logEvent('COMMENT_DELETE_ERROR', 'ERROR', { error: error.message });
        return NextResponse.json({ error: 'Failed to delete comment.', details: error.message }, { status: 500 });
    }
}
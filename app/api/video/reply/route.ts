// /app/api/video/reply/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { youtube } from '@/lib/youtube';
import { logEvent } from '@/lib/logger';

// POST: Reply to an existing comment
// ===================================
export async function POST(request: NextRequest) {
    try {
        const { parentId, text } = await request.json();
        if (!parentId || !text) {
            return NextResponse.json({ error: 'Parent ID and text are required.' }, { status: 400 });
        }

        await youtube.comments.insert({
            part: ['snippet'],
            requestBody: {
                snippet: {
                    parentId: parentId,
                    textOriginal: text,
                },
            },
        });

        await logEvent('REPLY_CREATE_SUCCESS', 'INFO', { parentId });
        return NextResponse.json({ success: true }, { status: 201 });

    } catch (error: any) {
        await logEvent('REPLY_CREATE_ERROR', 'ERROR', { error: error.message });
        return NextResponse.json({ error: 'Failed to post reply.', details: error.message }, { status: 500 });
    }
}

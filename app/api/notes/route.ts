// /app/api/notes/route.ts

import { NextRequest, NextResponse } from 'next/server';
import dbConnect from '@/lib/db';
import Note from '@/lib/models/note.model';
import { logEvent } from '@/lib/logger';

const VIDEO_ID = process.env.YOUTUBE_VIDEO_ID;

// POST: Create a new note
// ==========================
export async function POST(request: NextRequest) {
  if (!VIDEO_ID) {
    return NextResponse.json({ error: 'YouTube Video ID not configured.' }, { status: 500 });
  }

  try {
    const { text, tags } = await request.json();

    if (!text) {
      return NextResponse.json({ error: 'Note text cannot be empty.' }, { status: 400 });
    }

    await dbConnect();

    // The tags string is split by commas and trimmed.
    const tagsArray = tags ? tags.split(',').map((tag: string) => tag.trim()).filter(Boolean) : [];

    const newNote = await Note.create({
      videoId: VIDEO_ID,
      text,
      tags: tagsArray,
    });

    await logEvent('NOTE_CREATE_SUCCESS', 'INFO', { noteId: newNote._id });
    return NextResponse.json(newNote, { status: 201 });

  } catch (error: any) {
    await logEvent('NOTE_CREATE_ERROR', 'ERROR', { error: error.message });
    return NextResponse.json({ error: 'Failed to create note.' }, { status: 500 });
  }
}

// DELETE: Remove a note
// =======================
export async function DELETE(request: NextRequest) {
  try {
    const { noteId } = await request.json();

    if (!noteId) {
      return NextResponse.json({ error: 'Note ID is required.' }, { status: 400 });
    }

    await dbConnect();
    
    const result = await Note.findByIdAndDelete(noteId);

    if (!result) {
        await logEvent('NOTE_DELETE_FAIL', 'WARNING', { noteId, reason: "Note not found." });
        return NextResponse.json({ error: 'Note not found.' }, { status: 404 });
    }

    await logEvent('NOTE_DELETE_SUCCESS', 'INFO', { noteId });
    return NextResponse.json({ success: true, message: 'Note deleted successfully.' });

  } catch (error: any) {
    await logEvent('NOTE_DELETE_ERROR', 'ERROR', { error: error.message });
    return NextResponse.json({ error: 'Failed to delete note.' }, { status: 500 });
  }
}
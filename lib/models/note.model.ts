// /lib/models/note.model.ts
import mongoose, { Document, Schema, model, models } from 'mongoose';

export interface INote extends Document {
  videoId: string;
  text: string;
  tags: string[];
}

const NoteSchema = new Schema<INote>(
  {
    videoId: { type: String, required: true, index: true },
    text: { type: String, required: true },
    tags: [{ type: String, index: true }],
  },
  { timestamps: true }
);

export default models.Note || model<INote>('Note', NoteSchema);


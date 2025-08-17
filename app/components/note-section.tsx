
// /app/_components/notes-section.tsx
'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Trash2 } from 'lucide-react';

// Define the type for a Note, matching our Mongoose schema.
// It's good practice to define types on the client-side as well.
interface Note {
  _id: string;
  text: string;
  tags: string[];
  createdAt: string;
}

interface NotesSectionProps {
  initialNotes: Note[];
}

export function NotesSection({ initialNotes }: NotesSectionProps) {
  const [notes, setNotes] = useState(initialNotes);
  const [newNoteText, setNewNoteText] = useState('');
  const [newNoteTags, setNewNoteTags] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const refreshData = () => router.refresh();

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const toastId = toast.loading('Saving note...');

    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: newNoteText, tags: newNoteTags }),
    });

    if (res.ok) {
      toast.success('Note saved!', { id: toastId });
      setNewNoteText('');
      setNewNoteTags('');
      refreshData();
    } else {
      toast.error('Failed to save note.', { id: toastId });
    }
    setIsSubmitting(false);
  };
  
  const handleDeleteNote = async (noteId: string) => {
    const toastId = toast.loading('Deleting note...');
     const res = await fetch('/api/notes', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ noteId }),
    });
     if (res.ok) {
      toast.success('Note deleted.', { id: toastId });
      refreshData();
    } else {
      toast.error('Failed to delete note.', { id: toastId });
    }
  };

  // Memoize the filtered notes to avoid re-calculating on every render.
  // This is a crucial performance optimization for client-side filtering.
  const filteredNotes = useMemo(() => {
    if (!searchTerm) return notes;
    return notes.filter(note => 
      note.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
      note.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    );
  }, [notes, searchTerm]);
  
  // Refresh notes when initialNotes prop changes
  if (notes !== initialNotes) {
    setNotes(initialNotes);
  }

  return (
    <Card className="sticky top-8">
      <CardHeader>
        <CardTitle>Private Notes</CardTitle>
        <CardDescription>Jot down ideas for this video. Only you can see these.</CardDescription>
      </CardHeader>
      <CardContent>
        {/* Add Note Form */}
        <form onSubmit={handleAddNote} className="space-y-3 mb-6">
          <Textarea 
            placeholder="Your brilliant idea..."
            value={newNoteText}
            onChange={(e) => setNewNoteText(e.target.value)}
          />
          <Input 
            placeholder="Tags, comma, separated"
            value={newNoteTags}
            onChange={(e) => setNewNoteTags(e.target.value)}
          />
          <Button className="w-full" type="submit" disabled={isSubmitting || !newNoteText}>
            {isSubmitting ? 'Saving...' : 'Add Note'}
          </Button>
        </form>

        {/* Search and List */}
        <div className="space-y-4">
          <Input 
            placeholder="Search notes or tags..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
            {filteredNotes.length > 0 ? (
              filteredNotes.map(note => (
                <div key={note._id} className="group p-3 rounded-md border bg-card text-card-foreground shadow-sm relative">
                  <p className="text-sm mb-2 whitespace-pre-wrap">{note.text}</p>
                  <div className="flex flex-wrap gap-2">
                    {note.tags.map(tag => <Badge key={tag} variant="secondary">{tag}</Badge>)}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute top-1 right-1 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-600"
                    onClick={() => handleDeleteNote(note._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))
            ) : (
              <p className="text-sm text-center text-muted-foreground pt-4">No notes found.</p>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
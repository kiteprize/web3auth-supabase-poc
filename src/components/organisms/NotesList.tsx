"use client";

import { Card, CardContent, CardHeader, CardTitle, Button } from "@/components/atoms";
import { deleteNote } from "@/app/notes/actions";
import { Note } from "@/lib/supabase/types";

interface NotesListProps {
  notes: Note[];
}

export const NotesList = ({ notes }: NotesListProps) => {
  return (
    <div className="space-y-4">
      {notes.map((note) => (
        <Card key={note.id}>
          <CardHeader>
            <div className="flex justify-between items-start">
              <CardTitle className="text-lg">{note.title}</CardTitle>
              <form action={async (formData: FormData) => {
                const noteId = formData.get('id') as string;
                await deleteNote(noteId);
              }}>
                <input type="hidden" name="id" value={note.id} />
                <Button variant="destructive" size="sm" type="submit">
                  Delete
                </Button>
              </form>
            </div>
          </CardHeader>
          <CardContent>
            {note.content && (
              <p className="text-gray-600 mb-4 whitespace-pre-wrap">
                {note.content}
              </p>
            )}
            <div className="text-xs text-gray-500">
              Created: {new Date(note.created_at!).toLocaleDateString()}
              {note.updated_at && note.updated_at !== note.created_at && (
                <span className="ml-2">
                  • Updated: {new Date(note.updated_at).toLocaleDateString()}
                </span>
              )}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
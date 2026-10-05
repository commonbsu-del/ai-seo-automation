import React, { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { TaskNoteItem } from '@/data/mock-tasks';

interface TaskNotesProps {
  initialNotes: TaskNoteItem[];
}

export function TaskNotes({ initialNotes }: TaskNotesProps) {
  const [notes, setNotes] = useState<TaskNoteItem[]>(initialNotes);
  const [newNote, setNewNote] = useState('');

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim()) return;

    const note: TaskNoteItem = {
      id: `note-${Date.now()}`,
      author: 'Akhil (Agency Admin)',
      avatarText: 'AK',
      content: newNote.trim(),
      timestamp: 'Just now',
    };

    setNotes((prev) => [note, ...prev]);
    setNewNote('');
  };

  return (
    <div className="rounded-lg border border-[#27272A] bg-[#121214] p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-3.5 h-3.5 text-[#A1A1AA]" />
          <h3 className="text-xs font-semibold text-white tracking-wide uppercase">
            Internal Notes ({notes.length})
          </h3>
        </div>
        <span className="text-[11px] text-[#71717A]">Collaborative workspace</span>
      </div>

      {/* Add Note Form */}
      <form onSubmit={handleAddNote} className="space-y-2">
        <textarea
          rows={2}
          placeholder="Add a team note or implementation guidance..."
          value={newNote}
          onChange={(e) => setNewNote(e.target.value)}
          className="w-full bg-[#18181B] border border-[#27272A] rounded-md p-2.5 text-xs text-white placeholder-[#71717A] focus:outline-none focus:border-[#3F3F46]"
        />
        <div className="flex justify-end">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            disabled={!newNote.trim()}
            className="gap-1.5 text-xs h-7 disabled:opacity-40"
          >
            <Send className="w-3 h-3" />
            <span>Post Note</span>
          </Button>
        </div>
      </form>

      {/* Notes List */}
      <div className="space-y-3 pt-1">
        {notes.map((note) => (
          <div
            key={note.id}
            className="flex items-start gap-2.5 p-3 rounded-md bg-[#18181B]/50 border border-[#27272A]/70"
          >
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center text-[10px] font-bold shrink-0">
              {note.avatarText}
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-white">{note.author}</span>
                <span className="text-[10px] text-[#71717A]">{note.timestamp}</span>
              </div>
              <p className="text-xs text-[#D4D4D8] mt-1 leading-relaxed">{note.content}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

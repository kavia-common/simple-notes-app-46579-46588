import { component$, useSignal, $, type QRL } from "@builder.io/qwik";

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

interface NotesListProps {
  notes: Note[];
  selectedId?: string | null;
  onSelect$?: QRL<(id: string) => void>;
}

/**
 * PUBLIC_INTERFACE
 * NotesList: searchable list of notes, calls onSelect when a note is clicked.
 */
export const NotesList = component$<NotesListProps>(({ notes, selectedId, onSelect$ }) => {
  const query = useSignal("");

  const filtered = notes.filter((n) => {
    const q = query.value.trim().toLowerCase();
    if (!q) return true;
    return n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
  });

  return (
    <div>
      <div class="search" style={{ marginBottom: "0.5rem" }}>
        <input
          class="input"
          placeholder="Search notes..."
          value={query.value}
          onInput$={(e) => (query.value = (e.target as HTMLInputElement).value)}
        />
      </div>
      <div class="list" style={{ maxHeight: "calc(100vh - 220px)" }}>
        {filtered.length === 0 && (
          <div class="empty-state card" style={{ padding: "1rem" }}>
            No notes match your search.
          </div>
        )}
        {filtered.map((note) => (
          <button
            key={note.id}
            class={"list-item " + (selectedId === note.id ? "active" : "")}
            onClick$={$(() => onSelect$ && onSelect$(note.id))}
            style={{ textAlign: "left", background: "transparent", border: "none" }}
          >
            <div class="title">{note.title || "Untitled"}</div>
            <div class="excerpt">
              {note.content ? (note.content.length > 90 ? note.content.slice(0, 90) + "…" : note.content) : "No content"}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
});

export default NotesList;

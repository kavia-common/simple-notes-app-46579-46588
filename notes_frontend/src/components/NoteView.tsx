import { component$ } from "@builder.io/qwik";
import type { Note } from "./NotesList";

/**
 * PUBLIC_INTERFACE
 * NoteView: read-only view of a note.
 */
export const NoteView = component$<{ note: Note | null }>((props) => {
  if (!props.note) {
    return (
      <div class="empty-state card" style={{ padding: "2rem" }}>
        <div>
          <h3 style="margin:0 0 6px 0;">No note selected</h3>
          <div>Select or create a note to get started.</div>
        </div>
      </div>
    );
  }

  return (
    <div class="note-view card" style={{ padding: "1rem" }}>
      <h2 class="note-title">{props.note.title || "Untitled"}</h2>
      <div class="note-meta">
        Updated {new Date(props.note.updatedAt).toLocaleString()}
      </div>
      <div class="note-content">{props.note.content || "No content"}</div>
    </div>
  );
});

export default NoteView;

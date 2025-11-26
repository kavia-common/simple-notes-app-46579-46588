import { component$, useSignal, useTask$, $, type QRL } from "@builder.io/qwik";
import type { Note } from "./NotesList";

interface NoteEditorProps {
  open: boolean;
  note?: Note | null;
  saving?: boolean;
  onSave$?: QRL<(data: { id?: string; title: string; content: string }) => void>;
  onClose$?: QRL<() => void>;
  onDelete$?: QRL<(id: string) => void>;
}

/**
 * PUBLIC_INTERFACE
 * NoteEditor: modal editor for creating/updating a note.
 */
export const NoteEditor = component$<NoteEditorProps>((props) => {
  const title = useSignal(props.note?.title || "");
  const content = useSignal(props.note?.content || "");

  // Only track serializable data (note.id) and update local signals
  useTask$(({ track }) => {
    // track changes to note identity
    track(() => props.note?.id);
    title.value = props.note?.title || "";
    content.value = props.note?.content || "";
  });

  const handleSave$ = $(() => {
    props.onSave$?.({
      id: props.note?.id,
      title: title.value.trim(),
      content: content.value.trim(),
    });
  });

  const handleCancel$ = $(() => {
    props.onClose$?.();
  });

  const handleDelete$ = $(() => {
    if (props.note?.id) {
      props.onDelete$?.(props.note.id);
    }
  });

  if (!props.open) return null;

  return (
    <div class="modal" role="dialog" aria-modal="true">
      <div class="modal-card">
        <div class="modal-header">
          <div style={{ fontWeight: 800 }}>
            {props.note?.id ? "Edit Note" : "New Note"}
          </div>
          <div style={{ display: "flex", gap: "0.5rem" }}>
            {props.note?.id && (
              <button class="btn btn-danger" disabled={props.saving} onClick$={handleDelete$}>
                Delete
              </button>
            )}
            <button class="btn btn-secondary" disabled={props.saving} onClick$={handleCancel$}>
              Cancel
            </button>
            <button class="btn btn-primary" disabled={props.saving} onClick$={handleSave$}>
              {props.saving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
        <div class="modal-body">
          <div>
            <label style={{ display: "block", fontWeight: 700, marginBottom: "0.25rem" }}>Title</label>
            <input
              class="input"
              placeholder="Enter a title"
              value={title.value}
              onInput$={(e) => (title.value = (e.target as HTMLInputElement).value)}
            />
          </div>
          <div>
            <label style={{ display: "block", fontWeight: 700, marginBottom: "0.25rem" }}>Content</label>
            <textarea
              class="textarea"
              placeholder="Write your note..."
              value={content.value}
              onInput$={(e) => (content.value = (e.target as HTMLTextAreaElement).value)}
            />
          </div>
        </div>
        <div class="modal-footer">
          <div style={{ fontSize: "0.8rem", color: "#6b7280" }}>
            Changes are saved to {import.meta.env.VITE_API_BASE || import.meta.env.VITE_BACKEND_URL ? "the backend" : "your browser"}.
          </div>
        </div>
      </div>
    </div>
  );
});

export default NoteEditor;

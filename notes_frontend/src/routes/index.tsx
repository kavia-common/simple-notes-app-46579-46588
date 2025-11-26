import { component$, useOnWindow, useVisibleTask$, $, useSignal } from "@builder.io/qwik";
import type { DocumentHead } from "@builder.io/qwik-city";
import AppHeader from "../components/AppHeader";
import Sidebar from "../components/Sidebar";
import NotesList, { type Note } from "../components/NotesList";
import NoteView from "../components/NoteView";
import NoteEditor from "../components/NoteEditor";
import { useNotes } from "../hooks/useNotes";

/**
 * PUBLIC_INTERFACE
 * Main Notes App Route: Lists, views, creates, edits, deletes notes with Ocean theme UI.
 */
export default component$(() => {
  const {
    notes,
    selectedId,
    // remove direct usage of a function stored in state; we'll derive selected note inline
    loading,
    saving,
    toast,
    load,
    select,
    create,
    update,
    remove,
  } = useNotes();

  // editor state (signals hold only serializable data)
  const editorOpen = useSignal(false);
  const editingNote = useSignal<Note | null>(null);

  // initial load - keep QRL without capturing non-serializable values
  useVisibleTask$(async () => {
    await load();
  });

  // keyboard shortcut: Ctrl+N -> new note
  const newShortcut$ = $((e: Event) => {
    const ke = e as KeyboardEvent;
    if (ke.key.toLowerCase() === "n" && ke.ctrlKey) {
      ke.preventDefault();
      editingNote.value = null;
      editorOpen.value = true;
    }
  });
  useOnWindow("keydown", newShortcut$);

  // actions as QRLs
  const openNew$ = $(() => {
    editingNote.value = null;
    editorOpen.value = true;
  });

  const openEdit$ = $(() => {
    // derive selected note at call time without storing a function in state
    const id = selectedId.value;
    const sel = id ? (notes.items.find((n) => n.id === id) as Note | undefined) ?? null : null;
    editingNote.value = sel;
    editorOpen.value = true;
  });

  const closeEditor$ = $(() => {
    editorOpen.value = false;
  });

  const handleSave$ = $(async (data: { id?: string; title: string; content: string }) => {
    if (data.id) {
      await update(data.id, { title: data.title, content: data.content });
    } else {
      await create({ title: data.title, content: data.content });
    }
    editorOpen.value = false;
  });

  const handleDelete$ = $(async (id: string) => {
    if (typeof window !== "undefined") {
      const ok = window.confirm("Delete this note? This cannot be undone.");
      if (!ok) return;
    }
    await remove(id);
    editorOpen.value = false;
  });

  const onSelectNote$ = $((id: string) => {
    select(id);
  });

  // Option A (recommended): compute selected note right before JSX render
  const selectedNote: Note | null = (() => {
    const id = selectedId.value;
    return id ? ((notes.items.find((n) => n.id === id) as Note | undefined) ?? null) : null;
  })();

  return (
    <div class="app-shell">
      <div class="main">
        <AppHeader>
          <button class="btn btn-secondary" onClick$={openEdit$} disabled={!selectedId.value}>
            Edit
          </button>
          <button class="btn btn-primary" onClick$={openNew$}>
            New Note
          </button>
        </AppHeader>
        <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", height: "calc(100vh - 64px)" }}>
          <Sidebar onNew$={openNew$}>
            {loading.value ? (
              <div class="empty-state" style={{ height: "200px" }}>Loading…</div>
            ) : notes.items.length === 0 ? (
              <div class="empty-state card" style={{ padding: "1rem" }}>
                You have no notes yet.
              </div>
            ) : (
              <NotesList
                notes={notes.items as unknown as Note[]}
                selectedId={selectedId.value}
                onSelect$={onSelectNote$}
              />
            )}
          </Sidebar>
          <main class="content">
            <NoteView note={selectedNote} />
          </main>
        </div>
      </div>

      <NoteEditor
        open={editorOpen.value}
        note={editingNote.value}
        saving={saving.value}
        onClose$={closeEditor$}
        onSave$={handleSave$}
        onDelete$={handleDelete$}
      />

      {toast.value && <div class="toast">{toast.value}</div>}
    </div>
  );
});

export const head: DocumentHead = {
  title: "Simple Notes",
  meta: [
    {
      name: "description",
      content: "A simple notes app built with Qwik.",
    },
  ],
};

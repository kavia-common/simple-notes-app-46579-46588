import { useSignal, useStore, $, type QRL } from "@builder.io/qwik";
import { NoteService, type NoteDTO } from "../services/noteService";

/**
 * PUBLIC_INTERFACE
 * useNotes: encapsulates fetching, selecting, CRUD with optimistic UI and toast messaging.
 */
export function useNotes() {
  const notes = useStore<{ items: NoteDTO[] }>({ items: [] });
  const selectedId = useSignal<string | null>(null);
  const loading = useSignal(false);
  const saving = useSignal(false);
  const error = useSignal<string | null>(null);
  const toast = useSignal<string | null>(null);

  const setToast = $((msg: string) => {
    toast.value = msg;
    setTimeout(() => (toast.value = null), 2500);
  });

  const load = $(async () => {
    loading.value = true;
    try {
      notes.items = await NoteService.list();
    } catch (e: any) {
      error.value = e?.message || "Failed to load notes";
      setToast(error.value);
    } finally {
      loading.value = false;
    }
  });

  const select = $((id: string) => {
    selectedId.value = id;
  });

  const clearSelection = $(() => {
    selectedId.value = null;
  });

  const create = $(async (data: { title: string; content: string }) => {
    saving.value = true;
    try {
      // optimistic: push temp
      const tempId = "temp-" + Math.random().toString(36).slice(2);
      const now = Date.now();
      const optimistic: NoteDTO = {
        id: tempId,
        title: data.title,
        content: data.content,
        createdAt: now,
        updatedAt: now,
      };
      notes.items = [optimistic, ...notes.items];
      selectedId.value = optimistic.id;

      const real = await NoteService.create({ title: data.title, content: data.content });
      // reconcile
      notes.items = [real, ...notes.items.filter((n) => n.id !== tempId)];
      selectedId.value = real.id;
      setToast("Note created");
    } catch (e: any) {
      error.value = e?.message || "Failed to create note";
      setToast(error.value);
      // rollback optimistic add
      notes.items = notes.items.filter((n) => !n.id.startsWith("temp-"));
    } finally {
      saving.value = false;
    }
  });

  const update = $(async (id: string, data: { title: string; content: string }) => {
    saving.value = true;
    const prev = notes.items.slice();
    try {
      // optimistic update
      notes.items = notes.items.map((n) => (n.id === id ? { ...n, ...data, updatedAt: Date.now() } : n));
      const saved = await NoteService.update(id, data);
      notes.items = notes.items.map((n) => (n.id === id ? saved : n));
      selectedId.value = id;
      setToast("Note updated");
    } catch (e: any) {
      error.value = e?.message || "Failed to update note";
      setToast(error.value);
      notes.items = prev;
    } finally {
      saving.value = false;
    }
  });

  const remove = $(async (id: string) => {
    const prev = notes.items.slice();
    try {
      // optimistic remove
      notes.items = notes.items.filter((n) => n.id !== id);
      if (selectedId.value === id) selectedId.value = null;
      await NoteService.remove(id);
      setToast("Note deleted");
    } catch (e: any) {
      error.value = e?.message || "Failed to delete note";
      setToast(error.value);
      notes.items = prev;
    }
  });

  const selected = (): NoteDTO | null => {
    const selId = selectedId.value;
    if (!selId) return null;
    return notes.items.find((n) => n.id === selId) || null;
  };

  const updateSelected = $(async (data: { title: string; content: string }) => {
    const id = selectedId.value;
    if (!id) throw new Error("No note selected");
    await update(id, data);
  });

  const removeSelected = $(async () => {
    const id = selectedId.value;
    if (!id) throw new Error("No note selected");
    await remove(id);
  });

  return {
    notes,
    selectedId,
    selected,
    loading,
    saving,
    error,
    toast,
    setToast: setToast as QRL<(msg: string) => void>,
    load,
    select,
    create,
    update,
    remove,
    clearSelection,
    updateSelected,
    removeSelected,
  };
}

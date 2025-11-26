export interface NoteDTO {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
}

type NoteCreate = { title: string; content: string };
type NoteUpdate = { title: string; content: string };

const STORAGE_KEY = "qwik_simple_notes_v1";

function getApiBase(): string | null {
  const apiBase = import.meta.env.VITE_API_BASE || import.meta.env.VITE_BACKEND_URL || "";
  return apiBase ? String(apiBase).replace(/\/+$/, "") : null;
}

function loadLocal(): NoteDTO[] {
  if (typeof localStorage === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // ignore corrupted storage
  }
  return [];
}

function saveLocal(notes: NoteDTO[]) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

/**
 * PUBLIC_INTERFACE
 * NoteService provides CRUD for notes using REST backend if configured, else localStorage.
 */
export const NoteService = {
  async list(): Promise<NoteDTO[]> {
    const base = getApiBase();
    if (base) {
      const res = await fetch(`${base}/notes`, { credentials: "include" });
      if (!res.ok) throw new Error(`Failed to load notes (${res.status})`);
      return (await res.json()) as NoteDTO[];
    } else {
      return loadLocal().sort((a, b) => b.updatedAt - a.updatedAt);
    }
  },

  async create(payload: NoteCreate): Promise<NoteDTO> {
    const now = Date.now();
    const base = getApiBase();
    if (base) {
      const res = await fetch(`${base}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      if (!res.ok) throw new Error(`Failed to create note (${res.status})`);
      return (await res.json()) as NoteDTO;
    } else {
      const notes = loadLocal();
      const note: NoteDTO = {
        id: uid(),
        title: payload.title,
        content: payload.content,
        createdAt: now,
        updatedAt: now,
      };
      notes.push(note);
      saveLocal(notes);
      return note;
    }
  },

  async update(id: string, payload: NoteUpdate): Promise<NoteDTO> {
    const now = Date.now();
    const base = getApiBase();
    if (base) {
      const res = await fetch(`${base}/notes/${encodeURIComponent(id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      if (!res.ok) throw new Error(`Failed to update note (${res.status})`);
      return (await res.json()) as NoteDTO;
    } else {
      const notes = loadLocal();
      const idx = notes.findIndex((n) => n.id === id);
      if (idx === -1) throw new Error("Note not found");
      const updated: NoteDTO = {
        ...notes[idx],
        title: payload.title,
        content: payload.content,
        updatedAt: now,
      };
      notes[idx] = updated;
      saveLocal(notes);
      return updated;
    }
  },

  async remove(id: string): Promise<void> {
    const base = getApiBase();
    if (base) {
      const res = await fetch(`${base}/notes/${encodeURIComponent(id)}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error(`Failed to delete note (${res.status})`);
      return;
    } else {
      const notes = loadLocal().filter((n) => n.id !== id);
      saveLocal(notes);
      return;
    }
  },
};

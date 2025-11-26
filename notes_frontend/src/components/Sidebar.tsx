import { component$, Slot, type QRL } from "@builder.io/qwik";

interface SidebarProps {
  onNew$?: QRL<() => void>;
}

/**
 * PUBLIC_INTERFACE
 * Sidebar renders the navigation and new note button. Accepts a Slot for list.
 */
export const Sidebar = component$<SidebarProps>(({ onNew$ }) => {
  return (
    <aside class="sidebar">
      <div class="sidebar-inner">
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <button class="btn btn-primary" onClick$={onNew$}>
            + New Note
          </button>
        </div>
        <div class="sidebar-title">Your Notes</div>
        <div class="list card" style={{ padding: "0.5rem" }}>
          <Slot />
        </div>
      </div>
    </aside>
  );
});

export default Sidebar;

import { component$, Slot } from "@builder.io/qwik";

/**
 * PUBLIC_INTERFACE
 * AppHeader renders the top application header with branding and action slot.
 */
export const AppHeader = component$(() => {
  return (
    <header class="header">
      <div class="header-title">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M6 3h9l3 3v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" stroke="var(--color-primary)" stroke-width="1.6" />
          <path d="M15 3v3h3" stroke="var(--color-secondary)" stroke-width="1.6" />
        </svg>
        Simple Notes
        <span class="header-badge">Ocean Professional</span>
      </div>
      <div class="header-actions">
        <Slot />
      </div>
    </header>
  );
});

export default AppHeader;

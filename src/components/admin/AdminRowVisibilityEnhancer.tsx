'use client';

// Disabled legacy DOM MutationObserver that caused Page Unresponsive freezes on large Admin tables.
// All Admin pages now use native React Edit / Publish / Hide / Delete controls.
export default function AdminRowVisibilityEnhancer() {
  return null;
}

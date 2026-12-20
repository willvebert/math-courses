/**
 * Full-screen print preview rendered outside `#app` (a portal on `document.body`). While it is open the body
 * carries `is-printing-sheet`, so `@media print` hides the app and prints only the sheet.
 */
import type { ComponentChildren } from "preact";
import { createPortal } from "preact/compat";
import { useEffect } from "preact/hooks";

export function PrintPreview(props: { title: string; onClose: () => void; children: ComponentChildren }) {
  useEffect(() => {
    document.body.classList.add("is-printing-sheet");
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") props.onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.classList.remove("is-printing-sheet");
      window.removeEventListener("keydown", onKey);
    };
  }, []);
  return createPortal(
    <div class="print-preview print-preview-root" role="dialog" aria-modal="true" aria-label={props.title} data-testid="print-preview">
      <div class="print-preview-bar no-print">
        <strong style={{ marginRight: "auto" }}>{props.title}</strong>
        <button type="button" class="btn btn-primary btn-sm" onClick={() => window.print?.()}>
          Print
        </button>
        <button type="button" class="btn btn-secondary btn-sm" onClick={props.onClose}>
          Close
        </button>
      </div>
      {props.children}
    </div>,
    document.body
  );
}

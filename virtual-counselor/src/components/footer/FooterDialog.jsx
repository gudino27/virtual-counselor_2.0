import { useEffect, useId, useRef } from 'react';

// `closedby="any"` gives click-outside dismissal natively. Safari does not
// support it yet, so those browsers get the pointer check further down.
const HAS_CLOSEDBY =
  typeof HTMLDialogElement !== 'undefined' && 'closedBy' in HTMLDialogElement.prototype;

/**
 * Modal shell built on the native <dialog>, which supplies the focus trap,
 * inert page, Esc handling and focus return on its own.
 */
export default function FooterDialog({ open, onClose, title, children }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || HAS_CLOSEDBY) return;

    // Compare pointer position with the dialog box: the <dialog> is also the
    // event target for its own backdrop, so a target check is not enough.
    const isOutside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    // Require press and release outside, so a text selection that ends on the
    // backdrop does not close the dialog.
    let pressedOutside = false;
    const onPointerDown = (e) => { pressedOutside = isOutside(e); };
    const onPointerUp = (e) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={titleId}
      onClose={onClose}
      className="m-auto w-[calc(100%-2rem)] max-w-2xl max-h-[90vh] overflow-hidden overscroll-contain rounded-2xl bg-white p-0 text-left text-gray-900 shadow-2xl open:flex open:flex-col dark:bg-gray-800 dark:text-gray-100 backdrop:overflow-hidden backdrop:overscroll-contain backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <header className="flex shrink-0 items-center justify-between gap-4 bg-gradient-to-r from-wsu-crimson to-red-700 px-6 py-4 text-white">
        <h1 id={titleId} className="text-xl font-bold">{title}</h1>
        <button
          type="button"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close"
          className="rounded-lg p-2 transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </header>

      <div className="min-h-0 overflow-y-auto overscroll-contain px-6 py-5">
        {children}
      </div>
    </dialog>
  );
}

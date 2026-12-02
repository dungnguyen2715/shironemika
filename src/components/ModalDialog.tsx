import React, { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';

interface ModalDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export const ModalDialog: React.FC<ModalDialogProps> = ({
  open,
  onClose,
  title,
  maxWidthClass = 'max-w-2xl',
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { t } = useApp();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss for browsers without native closedby="any" (e.g., Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        onClose();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [onClose]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      {...({ closedby: 'any' } as Record<string, string>)}
      className={`m-auto w-[calc(100%-2rem)] ${maxWidthClass} max-h-[90dvh] overflow-y-auto shadow-2xl`}
    >
      <div className="sticky top-0 z-10 flex items-center justify-between border-b-2 border-[var(--accent)] bg-[var(--bg-contrast)] px-6 py-4 text-[var(--text-contrast)]">
        <h1 id={titleId} className="font-display text-2xl font-semibold tracking-tight">
          {title}
        </h1>
        <button
          type="button"
          onClick={onClose}
          aria-label={t('common.close')}
          className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border-contrast)] text-[var(--text-contrast)] transition hover:bg-[var(--accent)] hover:text-[var(--accent-ink)]"
        >
          <X className="h-4 w-4" strokeWidth={1.6} />
        </button>
      </div>
      <div className="p-6">{children}</div>
    </dialog>
  );
};

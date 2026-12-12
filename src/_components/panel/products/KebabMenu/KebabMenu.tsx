'use client';

import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { EllipsisVertical } from 'lucide-react';
import styles from '@/_components/panel/products/shared/Products.module.css';
import { usePopoverFocus } from '@/_components/panel/hooks/usePopoverFocus';

/**
 * Three-dot button that opens a FLOATING panel (position: fixed),
 * so scrolling lists do not clip it. Same pattern as CompanyUsers.
 * Keyboard: focus moves into the panel on open; Esc closes it and returns to the button.
 */
export function KebabMenu({ label, children }: { label: string; children: (close: () => void) => ReactNode }) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, right: 0 });
  const btn = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  usePopoverFocus({ open, panelRef: panel, triggerRef: btn, onClose: () => setOpen(false) });

  function toggle() {
    if (open) return setOpen(false);
    const r = btn.current?.getBoundingClientRect();
    if (r) {
      const below = window.innerHeight - r.bottom;
      setPos({
        top: below < 200 ? Math.max(12, r.top - 160) : r.bottom + 6,
        right: Math.max(12, window.innerWidth - r.right),
      });
    }
    setOpen(true);
  }

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!panel.current?.contains(t) && !btn.current?.contains(t)) setOpen(false);
    };
    const onScroll = () => setOpen(false);
    document.addEventListener('mousedown', onDown);
    window.addEventListener('scroll', onScroll, { capture: true, passive: true });
    return () => {
      document.removeEventListener('mousedown', onDown);
      window.removeEventListener('scroll', onScroll, true);
    };
  }, [open]);

  return (
    <>
      <button
        ref={btn}
        type="button"
        className={styles.kebab}
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={toggle}
      >
        <EllipsisVertical size={18} aria-hidden />
      </button>
      {open && (
        <div
          ref={panel}
          id={panelId}
          role="group"
          aria-label={label}
          className={styles.floatingPanel}
          style={{ top: pos.top, right: pos.right }}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </>
  );
}

'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';
import styles from './Modal.module.css';

type Props = {
  label: string;
  onClose: () => void;
  children: ReactNode;
  bare?: boolean;
};

/** Mounted only while open: internal state starts fresh every time it opens. */
export function Modal({ label, onClose, children, bare = false }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = ref.current;
    el?.showModal();
    return () => el?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className={`${styles.dialog} ${bare ? styles.bare : ""}`}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={styles.inner}>
        <button type="button" className={styles.close} aria-label="Fechar" onClick={onClose}>
          <X size={20} aria-hidden />
        </button>
        {children}
      </div>
    </dialog>
  );
}
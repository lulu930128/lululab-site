"use client";

import { useEffect, useRef, type ReactNode } from "react";

export default function DetailDialog({ title, onClose, children }: {
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog className="surface-porcelain detail-dialog" ref={ref} aria-label={title}
      onCancel={onClose} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div>
        <button type="button" aria-label="關閉" className="dialog-close" onClick={onClose}>✕</button>
        {children}
      </div>
    </dialog>
  );
}

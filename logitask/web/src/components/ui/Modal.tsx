'use client';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { useEffect } from 'react';

/** Modal: kompyuterda markazda, telefonda pastdan chiqadi (bottom sheet) */
export function Modal({ open, onClose, title, children, wide, xl }: { open: boolean; onClose: () => void; title?: string; children: React.ReactNode; wide?: boolean; xl?: boolean }) {
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', k); document.body.style.overflow = prev; };
  }, [open, onClose]);
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[90] flex items-end justify-center bg-ink/50 backdrop-blur-[6px] sm:items-center sm:p-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div role="dialog" aria-modal="true"
            className={`max-h-[92vh] w-full overflow-y-auto rounded-t-[26px] bg-surf p-5 pb-8 shadow-lift sm:rounded-[26px] sm:p-7 ${xl ? 'sm:max-w-5xl' : wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}
            initial={{ y: 40, opacity: 0, scale: .97 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 30, opacity: 0, scale: .98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}>
            <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line sm:hidden" />
            {title && (
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-bold">{title}</h2>
                <button onClick={onClose} className="grid size-9 place-items-center rounded-xl text-muted hover:bg-surf2" aria-label="close"><X className="size-5" /></button>
              </div>
            )}
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

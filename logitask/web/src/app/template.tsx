'use client';
import { motion } from 'framer-motion';
import { useRef } from 'react';

/**
 * Har bir sahifaga o'tishda yumshoq paydo bo'lish animatsiyasi.
 * Muhim: animatsiya tugagach transform va filter butunlay olib tashlanadi — aks holda ular
 * sahifa ichidagi `position: fixed` elementlarni (modal oynalar, pastki panel) ekranga emas,
 * shu konteynerga bog'lab qo'yadi.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={{ duration: 0.55, ease: [0.2, 0.8, 0.2, 1] }}
      onAnimationComplete={() => { if (ref.current) { ref.current.style.transform = 'none'; ref.current.style.filter = 'none'; ref.current.style.willChange = 'auto'; } }}
    >
      {children}
    </motion.div>
  );
}

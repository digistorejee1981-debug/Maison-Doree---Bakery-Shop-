import React from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const PreloaderCake: React.FC<{ visible: boolean }> = ({ visible }) => {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: 'easeOut' } }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#FFFBF5]"
          aria-label="Loading Maison Dorée"
        >
          <div className="relative flex items-center justify-center">
            <div className="w-28 h-28 rounded-full border-2 border-dashed border-[#D49B2A]/45 animate-spin-slow flex items-center justify-center">
              <div className="w-20 h-20 rounded-full bg-[#F7EFE5] flex items-center justify-center shadow-sm">
                <svg viewBox="0 0 80 80" className="w-14 h-14 animate-spin-slow" style={{ animationDuration: '5s' }} fill="none">
                  <circle cx="40" cy="40" r="32" fill="#3B2314" />
                  <circle cx="40" cy="40" r="26" fill="#F9E5EA" />
                  <circle cx="40" cy="40" r="16" fill="#D49B2A" />
                  <circle cx="40" cy="20" r="3.5" fill="#3B2314" />
                  <circle cx="60" cy="40" r="3.5" fill="#3B2314" />
                  <circle cx="40" cy="60" r="3.5" fill="#3B2314" />
                  <circle cx="20" cy="40" r="3.5" fill="#3B2314" />
                  <circle cx="40" cy="40" r="5" fill="#FFFBF5" />
                </svg>
              </div>
            </div>
          </div>
          <p className="mt-5 font-display text-xl tracking-wide text-[#2A180D]">Maison Dorée</p>
          <p className="mt-1 text-xs tracking-widest uppercase text-[#7A5C48]">Warming the Stone Hearth</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * "Ассистент Этерны" floating action button.
 * Fixes vs. the original snippet: the two menu buttons navigated nowhere —
 * they now open the real voice library and voice-admin routes. Also adds
 * aria-expanded and Escape-to-close.
 */
export default function AssistantFAB() {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();

  const go = (path: string) => {
    setIsOpen(false);
    navigate(path);
  };

  return (
    <div className="fixed bottom-6 left-6 z-[400] flex flex-col-reverse items-start">
      <motion.button
        type="button"
        layoutId="fab"
        onClick={() => setIsOpen((v) => !v)}
        onKeyDown={(e) => e.key === 'Escape' && setIsOpen(false)}
        aria-expanded={isOpen}
        aria-label="Открыть ассистента Этерны"
        initial={{ scale: 0, rotate: -45 }}
        animate={{ scale: 1, rotate: 0 }}
        whileHover={{ scale: 1.1 }}
        className="relative w-14 h-14 rounded-full bg-gradient-to-br from-[#ff6a00] to-[#8c3200] flex items-center justify-center shadow-[0_0_30px_rgba(255,106,0,0.4)] border border-white/20 overflow-hidden group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb300]"
      >
        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
        <svg viewBox="0 0 24 24" aria-hidden="true" className="relative w-6 h-6 text-white fill-current">
          <path d="M12,2A10,10,0,0,0,2,12a10,10,0,0,0,10,10,10,10,0,0,0,10-10A10,10,0,0,0,12,2Zm0,18a8,8,0,1,1,8-8A8,8,0,0,1,12,20ZM12,6a1,1,0,0,0-1,1V11H7a1,1,0,0,0,0,2h4v4a1,1,0,0,0,2,0V13h4a1,1,0,0,0,0-2H13V7A1,1,0,0,0,12,6Z" />
        </svg>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: -10, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            role="menu"
            aria-label="Ассистент Этерны"
            className="mb-4 w-64 bg-[#1a0802]/95 backdrop-blur-md border border-[#ff6a00]/30 rounded-2xl p-4 shadow-[0_0_50px_rgba(0,0,0,0.8)]"
          >
            <div className="text-[#ff6a00] text-[10px] uppercase tracking-widest font-bold mb-2">
              Ассистент Этерны
            </div>
            <div className="text-white/80 text-xs leading-relaxed font-light">
              «Внимание — это валюта будущего. Ты доказал, что умеешь ею распоряжаться. Я твой проводник в Origins.»
            </div>
            <div className="mt-4 pt-3 border-t border-white/5 flex flex-col space-y-2">
              <button
                type="button"
                role="menuitem"
                onClick={() => go('/lobby')}
                className="text-[11px] text-white/40 hover:text-white uppercase tracking-tighter text-left transition-colors focus-visible:outline-none focus-visible:text-white"
              >
                Архив данных — голоса
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={() => go('/admin/voice/config')}
                className="text-[11px] text-white/40 hover:text-white uppercase tracking-tighter text-left transition-colors focus-visible:outline-none focus-visible:text-white"
              >
                Защита Инфинити — конфигурация
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

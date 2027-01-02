import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import FireAndStarsCanvas from '../components/prometheus/FireAndStarsCanvas';
import FireAudio from '../components/prometheus/FireAudio';
import AssistantFAB from '../components/prometheus/AssistantFAB';

/**
 * PROMETHEUS PROJECT: ORIGINS (Phase 3.6 — Golden Emblem Update)
 *
 * Redesign of the landing page in the "Golden Medallion" style.
 * Changes vs. the reference snippet:
 * - "НАЧАТЬ" no longer dead-ends on a black "Инициация Фазы I..." screen:
 *   the overlay plays briefly, then navigates to the real voice library.
 * - Loader is skippable (click) and shorter (1.8s vs 3s).
 * - Keyframes live in index.css instead of a dangerouslySetInnerHTML
 *   <style> that forced global `body { margin:0; overflow:hidden }`.
 * - The hotlinked carbon-fibre texture (transparenttextures.com) is
 *   replaced with a local CSS gradient — no third-party request.
 * - Achievement auto-dismisses; existing AUTH / Settings navigation kept.
 */

const SLOGANS = ['ЧЕЛОВЕЧЕСТВО', 'КОД', 'ЭВОЛЮЦИЯ'] as const;
const LOADER_MS = 1800;
const NARRATIVE_MS = 1500;
const ACHIEVEMENT_MS = 6500;

const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [gameState, setGameState] = useState<'intro' | 'narrative'>('intro');
  const [sloganIndex, setSloganIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [showAchievement, setShowAchievement] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(false);
  const navigatedRef = useRef(false);

  const finishLoading = useCallback(() => setIsLoading(false), []);

  useEffect(() => {
    const timer = window.setTimeout(finishLoading, LOADER_MS);
    return () => window.clearTimeout(timer);
  }, [finishLoading]);

  useEffect(() => {
    if (isLoading) return;
    const timer = window.setInterval(() => {
      setSloganIndex((prev) => (prev + 1) % SLOGANS.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [isLoading]);

  useEffect(() => {
    if (progress >= 0.92 && !showAchievement && !isUnlocked) {
      setShowAchievement(true);
      setIsUnlocked(true);
    }
  }, [progress, showAchievement, isUnlocked]);

  useEffect(() => {
    if (!showAchievement) return;
    const timer = window.setTimeout(() => setShowAchievement(false), ACHIEVEMENT_MS);
    return () => window.clearTimeout(timer);
  }, [showAchievement]);

  useEffect(() => {
    if (gameState !== 'narrative' || navigatedRef.current) return;
    const timer = window.setTimeout(() => {
      navigatedRef.current = true;
      navigate('/lobby');
    }, NARRATIVE_MS);
    return () => window.clearTimeout(timer);
  }, [gameState, navigate]);

  const handleProgress = useCallback((value: number) => setProgress(value), []);

  return (
    <div className="min-h-screen bg-[#050101] text-white font-sans selection:bg-orange-900 flex flex-col items-center justify-center relative overflow-hidden">
      {!isLoading && <FireAndStarsCanvas onProgressUpdate={handleProgress} />}
      {!isLoading && <FireAudio />}
      {!isLoading && isUnlocked && <AssistantFAB />}

      {/* Preserved navigation from the previous landing */}
      {!isLoading && (
        <button
          type="button"
          onClick={() => navigate('/auth')}
          aria-label="Authentication"
          className="absolute top-5 right-6 z-[120] px-4 py-1.5 rounded-full border border-white/10 bg-white/5 backdrop-blur-md text-[11px] font-medium tracking-widest uppercase text-white/60 hover:text-white hover:border-[#ff6a00]/50 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb300]"
        >
          Auth
        </button>
      )}

      {/* Ember glow */}
      <div aria-hidden="true" className="absolute bottom-0 left-0 right-0 h-full z-[1] pointer-events-none overflow-hidden opacity-30">
        <div className="animate-pulse-embers absolute bottom-[-15%] left-1/2 -translate-x-1/2 w-[150%] h-[80%] bg-[radial-gradient(circle_at_center,_rgba(140,50,0,0.3)_0%,_transparent_75%)] blur-[140px]" />
      </div>

      <div aria-hidden="true" className="absolute inset-0 z-[5] pointer-events-none shadow-[inset_0_0_250px_rgba(0,0,0,1)]" />
      <div aria-hidden="true" className="absolute inset-0 z-0 bg-[radial-gradient(circle_at_50%_45%,_#0d0503_0%,_#050101_100%)]" />

      <AnimatePresence mode="wait">
        {isLoading ? (
          <motion.button
            key="loader"
            type="button"
            onClick={finishLoading}
            aria-label="Пропустить загрузку"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.1 }}
            className="z-[100] flex flex-col items-center justify-center space-y-10 cursor-pointer focus-visible:outline-none"
          >
            <div className="relative w-16 h-16" aria-hidden="true">
              <div className="absolute inset-0 border-t border-[#ff6a00]/60 rounded-full animate-spin" />
              <div className="animate-spin-slow absolute inset-2 border-b border-white/10 rounded-full" style={{ animationDirection: 'reverse' }} />
            </div>
            <motion.div
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="tracking-[1.5em] text-[12px] font-black ml-[1.5em] uppercase"
              style={{
                background: 'linear-gradient(to bottom, #ffffff 30%, #ff8c00 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              Загрузка
            </motion.div>
          </motion.button>
        ) : (
          <motion.div
            key="content"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 2.5 }}
            className="z-10 w-full max-w-screen-2xl flex flex-col items-center justify-center space-y-16 md:space-y-28 px-6"
          >
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 2, ease: [0.16, 1, 0.3, 1] }}
              className="flex flex-col items-center text-center w-full"
            >
              <h1
                className="text-4xl sm:text-7xl md:text-9xl font-black uppercase tracking-[0.2em] leading-none select-none"
                style={{
                  background: 'linear-gradient(to bottom, #ffffff 40%, #ff6a00 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 0 40px rgba(255, 106, 0, 0.25))',
                }}
              >
                Prometheus Project
              </h1>
              <h2 className="text-xl sm:text-3xl md:text-5xl font-extralight uppercase tracking-[0.9em] text-[#ff6a00]/50 mt-4 sm:ml-[0.9em] select-none">
                Origins
              </h2>
            </motion.div>

            <div className="flex flex-col items-center justify-center w-full max-w-xl relative">
              <div className="h-14 w-full flex items-center justify-center overflow-hidden" aria-live="polite">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={sloganIndex}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.9, ease: 'circOut' }}
                    className="text-[#f5e6d3] font-bold text-[10px] sm:text-[13px] uppercase tracking-[2.5em] sm:tracking-[3.5em] text-center w-full ml-[2.5em] sm:ml-[3.5em] select-none"
                    style={{ textShadow: '0 0 35px rgba(255, 106, 0, 0.6)' }}
                  >
                    {SLOGANS[sloganIndex]}
                  </motion.div>
                </AnimatePresence>
              </div>

              <div aria-hidden="true" className="relative w-40 sm:w-72 h-[2px] mt-10">
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#ff6a00] to-transparent shadow-[0_0_15px_rgba(255,106,0,0.8)]" />
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent" />
              </div>
            </div>

            <div className="flex flex-col items-center w-full pt-4 md:pt-10">
              <button
                type="button"
                onClick={() => setGameState('narrative')}
                aria-label="Начать — открыть голосовую библиотеку"
                className="group relative px-12 sm:px-24 py-4 sm:py-6 overflow-hidden transition-all duration-700 rounded-full border border-[#ff6a00]/40 shadow-[0_0_50px_rgba(255,106,0,0.15)] active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb300]"
                style={{ background: 'linear-gradient(180deg, #2a0f05 0%, #1a0802 100%)' }}
              >
                <div aria-hidden="true" className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-1000 bg-[radial-gradient(circle_at_center,_rgba(255,106,0,0.2)_0%,_transparent_70%)]" />
                {/* Local carbon-weave stand-in (replaces hotlinked texture) */}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 opacity-[0.08] pointer-events-none"
                  style={{
                    backgroundImage:
                      'repeating-linear-gradient(45deg, rgba(255,255,255,0.6) 0 1px, transparent 1px 6px), repeating-linear-gradient(-45deg, rgba(255,255,255,0.6) 0 1px, transparent 1px 6px)',
                    backgroundSize: '6px 6px',
                  }}
                />
                <div aria-hidden="true" className="absolute top-0 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#ffb300]/40 to-transparent" />
                <span
                  className="relative z-10 tracking-[1.6em] sm:tracking-[2.2em] font-black text-[11px] sm:text-[14px] ml-[1.6em] sm:ml-[2.2em] uppercase transition-all duration-700 select-none"
                  style={{
                    background: 'linear-gradient(to bottom, #ffffff 30%, #ff8c00 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    textShadow: '0 0 20px rgba(255,106,0,0.3)',
                  }}
                >
                  Начать
                </span>
                <div aria-hidden="true" className="absolute -bottom-8 left-1/2 -translate-x-1/2 w-full h-16 bg-orange-600/0 group-hover:bg-orange-600/20 blur-[50px] transition-all duration-1000" />
              </button>

              <button
                type="button"
                onClick={() => navigate('/landing/auth/main/adminpane/auth2/content')}
                className="mt-6 text-[10px] font-medium uppercase tracking-[0.3em] text-white/30 hover:text-[#ffb300] transition-colors focus-visible:outline-none focus-visible:text-[#ffb300]"
              >
                Настройки
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showAchievement && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            role="status"
            className="fixed bottom-12 left-1/2 -translate-x-1/2 z-[300] bg-[#1a0802] border border-[#ff6a00]/40 px-8 py-4 rounded-xl shadow-[0_0_40px_rgba(255,106,0,0.2)] flex items-center space-x-6 select-none"
          >
            <div aria-hidden="true" className="w-10 h-10 rounded-full bg-[#ff6a00] flex items-center justify-center shadow-[0_0_15px_rgba(255,106,0,0.5)]">
              <svg viewBox="0 0 24 24" className="w-6 h-6 text-white fill-current">
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
              </svg>
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] text-[#ff6a00] uppercase tracking-[0.3em] font-bold">Достижение получено</span>
              <span className="text-white text-sm font-light tracking-[0.1em]">Душевный человек / Пробуждение</span>
            </div>
            <button
              type="button"
              onClick={() => setShowAchievement(false)}
              aria-label="Закрыть уведомление о достижении"
              className="ml-4 text-white/20 hover:text-white/60 text-xs focus-visible:outline-none focus-visible:text-white"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {gameState === 'narrative' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            aria-live="polite"
            className="fixed inset-0 z-[200] bg-black flex items-center justify-center p-12 text-center"
          >
            <motion.p
              initial={{ scale: 0.95, opacity: 0, filter: 'blur(10px)' }}
              animate={{ scale: 1, opacity: 1, filter: 'blur(0px)' }}
              transition={{ delay: 0.5, duration: 2.5 }}
              className="text-2xl sm:text-4xl font-extralight italic text-[#ff6a00] tracking-[0.5em] uppercase"
            >
              Инициация Фазы I...
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default LandingPage;

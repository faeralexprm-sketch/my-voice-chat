import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Golden-medallion fire-crackle toggle.
 *
 * Fixes vs. the original snippet:
 * - The recursive setTimeout loop captured the `isPlaying` state value from
 *   the render in which the AudioContext was created, so muting never
 *   actually stopped the crackle (and re-enabling stacked extra loops).
 *   Loop state now lives in refs, and the timeout is always tracked.
 * - One reusable noise buffer instead of allocating a buffer per crackle.
 * - AudioContext + pending crackle are cleaned up on unmount.
 * - Accessible: aria-pressed / aria-label.
 */
export default function FireAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const isPlayingRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const noiseBufferRef = useRef<AudioBuffer | null>(null);
  const timerRef = useRef<number | null>(null);

  const playCrack = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || !isPlayingRef.current || ctx.state !== 'running') return;

    if (!noiseBufferRef.current) {
      const len = Math.floor(ctx.sampleRate * 0.02);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * 0.15;
      noiseBufferRef.current = buffer;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBufferRef.current;
    noise.playbackRate.value = 0.8 + Math.random() * 0.5;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 800 + Math.random() * 1200;

    const gain = ctx.createGain();
    gain.gain.value = 0.04 + Math.random() * 0.08;

    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start();

    timerRef.current = window.setTimeout(playCrack, 60 + Math.random() * 250);
  }, []);

  const stop = useCallback(() => {
    isPlayingRef.current = false;
    setIsPlaying(false);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    audioCtxRef.current?.suspend().catch(() => undefined);
  }, []);

  const toggleSound = useCallback(() => {
    if (isPlayingRef.current) {
      stop();
      return;
    }
    if (!audioCtxRef.current) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!Ctx) return;
      audioCtxRef.current = new Ctx();
    }
    isPlayingRef.current = true;
    setIsPlaying(true);
    audioCtxRef.current.resume().then(playCrack).catch(() => stop());
  }, [playCrack, stop]);

  useEffect(() => stop, [stop]);

  useEffect(() => () => {
    audioCtxRef.current?.close().catch(() => undefined);
    audioCtxRef.current = null;
  }, []);

  return (
    <div className="fixed bottom-8 right-8 z-[150] flex flex-col items-center space-y-2">
      <button
        type="button"
        onClick={toggleSound}
        aria-pressed={isPlaying}
        aria-label={isPlaying ? 'Выключить звук огня' : 'Включить звук огня'}
        className="group relative w-12 h-12 rounded-full flex items-center justify-center transition-all duration-500 active:scale-95 shadow-[0_0_20px_rgba(0,0,0,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ffb300]"
      >
        {/* Golden medallion background */}
        <div
          className={`absolute inset-0 rounded-full transition-all duration-700 border ${
            isPlaying
              ? 'bg-gradient-to-b from-[#ffffff] via-[#ffb300] to-[#8c3200] border-white/20 shadow-[0_0_25px_rgba(255,106,0,0.5)] scale-100'
              : 'bg-[#1a0802] border-white/5 scale-90'
          }`}
        />

        <svg
          viewBox="0 0 24 24"
          aria-hidden="true"
          className={`relative z-10 w-6 h-6 transition-all duration-700 ${isPlaying ? 'text-[#1a0802]' : 'text-white/20'}`}
        >
          <path
            fill="currentColor"
            d="M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.85 14,18.71V20.77C18.01,19.86 21,16.28 21,12C21,7.72 18.01,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16.02C15.5,15.29 16.5,13.77 16.5,12M3,9V15H7L12,20V4L7,9H3Z"
          />
          {!isPlaying && (
            <rect x="2" y="11" width="20" height="2" fill="currentColor" transform="rotate(45 12 12)" />
          )}
        </svg>

        {isPlaying && (
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0, 0.4] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 rounded-full bg-orange-400/30"
          />
        )}
      </button>

      <span
        aria-hidden="true"
        className={`text-[10px] font-black uppercase tracking-[0.3em] transition-all duration-700 select-none ${isPlaying ? 'text-[#ffb300]' : 'text-white/10'}`}
      >
        Звук
      </span>
    </div>
  );
}

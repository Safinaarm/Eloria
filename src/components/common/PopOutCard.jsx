import React, { useState, useRef } from 'react';
import { Sparkles, Award, Star, Flame, ShieldCheck, ArrowRight } from 'lucide-react';
import { useStorage } from '../../context/StorageContext';

export default function PopOutCard({ onCardClick }) {
  const { theme } = useStorage();
  const cardRef = useRef(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // Smooth 3D tilt calculation (-14 to 14 deg)
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotX = ((y - centerY) / centerY) * -14;
    const rotY = ((x - centerX) / centerX) * 14;

    setRotateX(rotX);
    setRotateY(rotY);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  const logoSrc = theme === 'dark' ? '/eloria-logo-dark.png' : '/eloria-logo.png';

  return (
    <div
      className="perspective-1000 flex justify-center items-center py-2 sm:py-4 select-none w-full"
      style={{ perspective: '1200px' }}
    >
      <div
        ref={cardRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onClick={onCardClick}
        style={{
          transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg) ${
            isHovered ? 'scale(1.04) translateY(-8px)' : 'scale(1) translateY(0)'
          }`,
          transformStyle: 'preserve-3d',
          transition: isHovered ? 'transform 0.1s ease-out' : 'transform 0.5s ease-out',
        }}
        className="eloria-shimmer-card relative group cursor-pointer w-full max-w-[340px] sm:max-w-[360px] rounded-3xl p-6 sm:p-7 backdrop-blur-2xl border transition-all duration-300 shadow-2xl dark:bg-gradient-to-b dark:from-[#24345A]/95 dark:via-[#1B2845]/95 dark:to-[#152039]/95 dark:border-gold-400/40 dark:hover:border-gold-400/80 dark:shadow-gold-500/20 bg-gradient-to-b from-white/95 via-amber-50/80 to-white/95 border-gold-300/70 hover:border-gold-400 shadow-amber-900/10 hover:shadow-2xl hover:shadow-gold-500/25"
      >
        {/* Dynamic Specular Lighting Gradient on Hover */}
        <div
          className="absolute inset-0 rounded-3xl pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300 overflow-hidden"
          style={{
            background: `radial-gradient(circle at ${(rotateY + 14) * 3.5}% ${(rotateX + 14) * 3.5}%, rgba(255, 215, 0, 0.24), transparent 70%)`,
          }}
        />

        {/* Floating Ambient Aura Glow */}
        <div className="absolute -inset-1.5 rounded-3xl bg-gradient-to-r from-gold-500/25 via-amber-400/25 to-sky-400/20 blur-xl opacity-70 group-hover:opacity-100 group-hover:blur-2xl transition-all duration-500 -z-10" />

        {/* 3D Pop-Out Layer 1: Header Chips */}
        <div
          className="flex items-center justify-between gap-2 mb-3"
          style={{
            transform: 'translateZ(28px)',
            transformStyle: 'preserve-3d',
            transition: 'transform 0.3s ease',
          }}
        >
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-gold-500/15 border border-gold-500/40 text-gold-600 dark:text-gold-300 shadow-sm">
            <Flame className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
            <span>VOTERA 2026</span>
          </span>

          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-600 dark:text-emerald-300">
            <ShieldCheck className="w-3 h-3" />
            <span>Verified</span>
          </span>
        </div>

        {/* 3D Pop-Out Layer 2: Official Emblem Logo with Pure CSS Orbital Rings */}
        <div
          className="relative py-2 sm:py-3 flex flex-col items-center justify-center text-center"
          style={{
            transform: isHovered ? 'translateZ(60px)' : 'translateZ(24px)',
            transformStyle: 'preserve-3d',
            transition: 'transform 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)',
          }}
        >
          <div className="relative mb-2 flex items-center justify-center w-44 h-44 sm:w-48 sm:h-48">
            {/* Outer rotating golden dashed orbital ring */}
            <div className="absolute inset-0 rounded-full border-2 border-dashed border-gold-400/40 animate-spin-slow" />

            {/* Counter-rotating inner celestial ring */}
            <div className="absolute inset-3 rounded-full border border-dotted border-amber-300/45 animate-spin-reverse-slow" />

            {/* Middle glowing aura ring */}
            <div className="absolute inset-5 rounded-full bg-gradient-to-tr from-gold-500/25 via-amber-400/20 to-sky-400/15 blur-lg group-hover:opacity-90 transition-opacity" />

            {/* Official Transparent Logo Image */}
            <div className="relative z-10 w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center animate-float group-hover:scale-110 transition-transform duration-300">
              <img
                src={logoSrc}
                alt="Eloria Sovereign Emblem"
                className={`w-full h-full object-contain filter ${
                  theme === 'dark'
                    ? 'drop-shadow-[0_0_24px_rgba(218,191,135,0.5)]'
                    : 'drop-shadow-[0_4px_12px_rgba(180,133,24,0.3)]'
                }`}
              />
            </div>

            {/* Subtle CSS Star & Sparkle Accents */}
            <div className="absolute top-1 right-3 text-gold-400 animate-pulse">
              <Sparkles className="w-4 h-4 fill-gold-400/30" />
            </div>
            <div className="absolute bottom-2 left-3 text-amber-400 animate-pulse">
              <Star className="w-3.5 h-3.5 fill-amber-400/40" />
            </div>
          </div>

          <div className="mt-1">
            <span className="font-serif text-2xl sm:text-3xl font-black tracking-widest uppercase gold-gradient-text drop-shadow-sm">
              ELORIA
            </span>
            <div className="text-[10px] sm:text-xs font-bold uppercase tracking-[0.22em] text-slate-500 dark:text-slate-300 mt-0.5">
              Book &amp; Music Laureate Seal
            </div>
          </div>
        </div>

        {/* 3D Pop-Out Layer 3: Bottom Badge */}
        <div
          className="mt-3 pt-3 border-t dark:border-white/15 border-slate-200/80 flex items-center justify-between text-xs"
          style={{
            transform: 'translateZ(24px)',
            transformStyle: 'preserve-3d',
            transition: 'transform 0.3s ease',
          }}
        >
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-300 text-[11px]">
            <Award className="w-3.5 h-3.5 text-gold-500" />
            <span>Honoring Excellence</span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold text-gold-600 dark:text-gold-300 group-hover:translate-x-1 transition-transform">
            <span>Buka Hasil</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';

export function Hd2dFrame({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`relative bg-white text-slate-900 rounded-3xl border-2 border-white shadow-[0_16px_38px_rgba(18,14,62,0.45)] ${className}`}
    >
      {children}
    </div>
  );
}

const GEOMETRIC_SQUARES = [
  { left: '8%', top: '12%', size: 42, rotate: '12deg', duration: '9s', delay: '0s' },
  { left: '78%', top: '10%', size: 54, rotate: '-18deg', duration: '11s', delay: '1.2s' },
  { left: '22%', top: '34%', size: 28, rotate: '24deg', duration: '8.5s', delay: '2.1s' },
  { left: '68%', top: '38%', size: 36, rotate: '-8deg', duration: '10s', delay: '0.6s' },
  { left: '12%', top: '68%', size: 50, rotate: '15deg', duration: '12s', delay: '1.8s' },
  { left: '82%', top: '64%', size: 32, rotate: '-22deg', duration: '9.5s', delay: '2.9s' },
  { left: '46%', top: '82%', size: 44, rotate: '8deg', duration: '10.5s', delay: '0.4s' },
];

export function CasualBackdrop() {
  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden bg-gradient-to-b from-[#3b338c] via-[#4a42a8] to-[#2e2773] z-0"
      aria-hidden="true"
    >
      {/* Subtle radial top highlight */}
      <div
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[120%] h-72 rounded-full opacity-35"
        style={{
          background: 'radial-gradient(circle, rgba(167,139,250,0.45) 0%, transparent 70%)',
        }}
      />

      {/* Low-opacity floating geometric squares */}
      {GEOMETRIC_SQUARES.map((sq, idx) => (
        <span
          key={idx}
          className="absolute rounded-2xl border-2 border-white/15 bg-white/[0.06] animate-float-mote"
          style={
            {
              left: sq.left,
              top: sq.top,
              width: sq.size,
              height: sq.size,
              transform: `rotate(${sq.rotate})`,
              '--duration': sq.duration,
              '--delay': sq.delay,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function Hd2dAtmosphere({
  sunbeams: _sunbeams,
  vignette: _vignette,
}: {
  sunbeams?: boolean;
  vignette?: boolean;
}) {
  return <CasualBackdrop />;
}

export function ResilientBackdrop({
  src,
  alt,
  className = '',
  fallbackGradient = 'from-[#3b338c] via-[#4a42a8] to-[#2e2773]',
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackGradient?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-b ${fallbackGradient} ${className}`}
        aria-label={alt}
      />
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}

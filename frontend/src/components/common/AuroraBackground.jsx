import React from 'react';

export default function AuroraBackground({ children, className = '' }) {
  return (
    <div className={`relative min-h-screen w-full overflow-hidden ${className}`}>
      {/* Aurora Blobs */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-50 dark:opacity-40">
        {/* Blob 1: Violet/Indigo */}
        <div
          className="absolute -top-[15%] -left-[10%] h-[550px] w-[550px] rounded-full blur-[120px] animate-aurora-drift-1"
          style={{
            background: 'radial-gradient(circle, rgba(124, 108, 255, 0.28) 0%, rgba(124, 108, 255, 0) 70%)',
          }}
        />
        {/* Blob 2: Teal/Cyan */}
        <div
          className="absolute top-[20%] -right-[12%] h-[600px] w-[600px] rounded-full blur-[140px] animate-aurora-drift-2"
          style={{
            background: 'radial-gradient(circle, rgba(45, 226, 196, 0.22) 0%, rgba(45, 226, 196, 0) 70%)',
          }}
        />
        {/* Blob 3: Soft Amber/Purple Deep bottom */}
        <div
          className="absolute -bottom-[20%] left-[25%] h-[650px] w-[650px] rounded-full blur-[150px] animate-aurora-drift-3"
          style={{
            background: 'radial-gradient(circle, rgba(147, 83, 211, 0.18) 0%, rgba(255, 184, 107, 0.08) 50%, transparent 70%)',
          }}
        />
      </div>

      {/* Grain texture overlay */}
      <div className="pointer-events-none fixed inset-0 z-0 bg-grain opacity-40 mix-blend-overlay" />

      {/* Main Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}

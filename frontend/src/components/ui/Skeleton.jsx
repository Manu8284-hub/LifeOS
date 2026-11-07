import React from 'react';

export default function Skeleton({
  className = '',
  variant = 'rectangular', // 'text', 'circular', 'rectangular'
  width,
  height,
}) {
  const variantClasses = {
    text: 'h-4 rounded-md',
    circular: 'rounded-full',
    rectangular: 'rounded-2xl',
  };

  return (
    <div
      className={`animate-pulse bg-white/5 border border-white/5 ${variantClasses[variant] || variantClasses.rectangular} ${className}`}
      style={{
        width: width ? (typeof width === 'number' ? `${width}px` : width) : undefined,
        height: height ? (typeof height === 'number' ? `${height}px` : height) : undefined,
      }}
    />
  );
}

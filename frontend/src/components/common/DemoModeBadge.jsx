import React from 'react';
import { useAuth } from '../../context/AuthContext';

export default function DemoModeBadge() {
  const { demoMode } = useAuth();

  if (!demoMode) return null;

  return (
    <div
      role="status"
      className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-xs text-primary"
    >
      Demo mode
    </div>
  );
}

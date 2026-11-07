import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export default function Drawer({
  isOpen,
  onClose,
  title,
  children,
  position = 'right', // 'right' or 'bottom'
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className={`fixed inset-y-0 right-0 max-w-full flex ${position === 'bottom' ? 'bottom-0 top-auto inset-x-0' : ''}`}>
        <div className="w-screen max-w-md glass-panel bg-surface-elevated/95 border-l border-border-strong p-6 shadow-2xl flex flex-col h-full overflow-y-auto animate-in slide-in-from-right duration-300">
          <div className="flex items-center justify-between pb-4 border-b border-border mb-6">
            <h3 className="text-lg font-bold font-heading text-text">{title}</h3>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-muted hover:text-text hover:bg-surface border border-transparent hover:border-border transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1">{children}</div>
        </div>
      </div>
    </div>
  );
}

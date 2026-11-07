import React from 'react';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export default function ToastContainer({ toasts, removeToast }) {
  if (!toasts || toasts.length === 0) return null;

  const icons = {
    success: <CheckCircle2 className="h-5 w-5 text-secondary shrink-0" />,
    error: <AlertCircle className="h-5 w-5 text-danger shrink-0" />,
    warning: <AlertTriangle className="h-5 w-5 text-warm shrink-0" />,
    info: <Info className="h-5 w-5 text-primary shrink-0" />,
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto flex items-center justify-between gap-3 p-4 rounded-2xl glass-panel bg-surface-elevated/95 border border-border-strong shadow-xl text-sm animate-in slide-in-from-bottom-3 duration-200"
        >
          <div className="flex items-center gap-3">
            {icons[toast.type] || icons.info}
            <span className="text-text font-medium">{toast.message}</span>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="p-1 rounded-lg text-muted hover:text-text hover:bg-surface"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ))}
    </div>
  );
}

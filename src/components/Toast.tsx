import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { ToastMessage } from '../types';

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  if (!toast) return null;

  return (
    <div
      className="fixed bottom-6 right-6 z-50 max-w-sm rounded-md bg-surface-container-high border border-outline-variant px-4 py-3 flex items-center gap-3 animate-modal-enter"
      role="status"
      aria-live="polite"
    >
      {toast.tone === 'success' && (
        <CheckCircle2 className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
      )}
      {toast.tone === 'error' && (
        <AlertCircle className="w-4 h-4 text-error shrink-0" aria-hidden="true" />
      )}
      <p className="font-body text-body-md text-on-surface flex-1">{toast.text}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="text-outline hover:text-on-surface transition-colors cursor-pointer shrink-0"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

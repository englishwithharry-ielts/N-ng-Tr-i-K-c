import React from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export interface ToastMessage {
  id: string;
  msg: string;
  type?: 'success' | 'info' | 'error';
}

interface NotificationToastProps {
  toasts: ToastMessage[];
}

export const NotificationToast: React.FC<NotificationToastProps> = ({ toasts }) => {
  if (toasts.length === 0) return null;

  // Show only the latest toast as a compact pill at top-center so it never covers plots
  const toast = toasts[toasts.length - 1];

  const bg =
    toast.type === 'error'
      ? 'bg-rose-600/95 text-white border-rose-900'
      : toast.type === 'info'
      ? 'bg-sky-600/95 text-white border-sky-900'
      : 'bg-emerald-700/95 text-white border-emerald-950';

  return (
    <div
      key={toast.id}
      className={`fixed top-[86px] left-1/2 z-[1100] pointer-events-none ${bg} px-3.5 py-1.5 rounded-full shadow-[0_3px_0_rgba(0,0,0,0.28)] border-2 flex items-center gap-1.5 whitespace-nowrap animate-toast-pill`}
    >
      {toast.type === 'error' ? (
        <AlertCircle size={14} className="shrink-0" />
      ) : toast.type === 'info' ? (
        <Info size={14} className="shrink-0" />
      ) : (
        <CheckCircle2 size={14} className="shrink-0" />
      )}
      <span className="text-xs font-extrabold tracking-tight">{toast.msg}</span>
    </div>
  );
};

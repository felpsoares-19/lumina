import React, { createContext, useCallback, useContext, useState } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback(
    (message, type = 'success') => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => removeToast(id), 4200);
    },
    [removeToast]
  );

  const styles = {
    success: 'bg-white border-[#32815D]/30 text-[#202D29]',
    warning: 'bg-white border-[#B7791F]/35 text-[#202D29]',
    error: 'bg-white border-[#B94C4C]/35 text-[#202D29]',
    info: 'bg-white border-[#15566A]/30 text-[#202D29]',
  };

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-[#32815D]" strokeWidth={1.75} />,
    warning: <AlertTriangle className="w-4 h-4 text-[#B7791F]" strokeWidth={1.75} />,
    error: <AlertCircle className="w-4 h-4 text-[#B94C4C]" strokeWidth={1.75} />,
    info: <Info className="w-4 h-4 text-[#15566A]" strokeWidth={1.75} />,
  };

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-20 lg:bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2rem)] pointer-events-none no-print"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-2.5 px-3.5 py-3 rounded-[10px] border shadow-[0_8px_24px_rgba(32,45,41,0.10)] text-sm ${
              styles[t.type] || styles.success
            }`}
          >
            <div className="mt-0.5 shrink-0">{icons[t.type] || icons.success}</div>
            <div className="flex-1 text-[13px] leading-snug font-medium">{t.message}</div>
            <button
              type="button"
              onClick={() => removeToast(t.id)}
              className="text-[#718078] hover:text-[#202D29] p-0.5 lumina-focus rounded"
              aria-label="Fechar aviso"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast deve ser usado dentro de ToastProvider');
  return ctx;
}

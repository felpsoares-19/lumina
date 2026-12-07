import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({ open, onClose, title, maxWidth = 'max-w-lg', children }) {
  useEffect(() => {
    if (!open) return undefined;
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose?.();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 no-print" role="dialog" aria-modal="true" aria-label={title}>
      <div
        className="fixed inset-0 bg-[#202D29]/35 backdrop-blur-[1px] flex items-center justify-center p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose?.();
        }}
      >
        <div
          className={`bg-white border border-[#E5EBE7] rounded-[14px] shadow-[0_14px_38px_rgba(32,45,41,0.14)] w-full ${maxWidth} max-h-[90vh] flex flex-col overflow-hidden`}
        >
          <div className="flex items-center justify-between px-5 py-4 border-b border-[#E5EBE7]">
            <h3 className="text-[16px] font-semibold text-[#202D29] truncate pr-3">{title}</h3>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-[8px] text-[#5C6B63] hover:bg-[#F6F8F6] hover:text-[#202D29] lumina-focus shrink-0"
              aria-label="Fechar modal"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
          <div className="p-5 overflow-y-auto">{children}</div>
        </div>
      </div>
    </div>
  );
}

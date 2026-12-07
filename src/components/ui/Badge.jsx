import React from 'react';

const VARIANT_CLASSES = {
  receita: 'bg-[#E3EEE8] text-[#1E5B50] border-[#1E5B50]/15',
  despesa: 'bg-[#E5F0F3] text-[#15566A] border-[#15566A]/15',
  success: 'bg-[#E6F3EC] text-[#32815D] border-[#32815D]/20',
  warning: 'bg-[#FDF5E6] text-[#B7791F] border-[#B7791F]/25',
  error: 'bg-[#FCECEC] text-[#B94C4C] border-[#B94C4C]/25',
  neutral: 'bg-[#F2F5F3] text-[#5C6B63] border-[#E5EBE7]',
  pix: 'bg-[#E3EEE8] text-[#17483F] border-[#1E5B50]/15',
  dinheiro: 'bg-[#FDF5E6] text-[#946116] border-[#B7791F]/20',
  boleto: 'bg-[#E5F0F3] text-[#15566A] border-[#15566A]/15',
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  const cls = VARIANT_CLASSES[variant] || VARIANT_CLASSES.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border whitespace-nowrap ${cls} ${className}`}
    >
      {children}
    </span>
  );
}

export function PaymentBadge({ method }) {
  const key = String(method || '').toLowerCase();
  const variant = key === 'pix' ? 'pix' : key === 'dinheiro' ? 'dinheiro' : 'boleto';
  return <Badge variant={variant}>{method}</Badge>;
}

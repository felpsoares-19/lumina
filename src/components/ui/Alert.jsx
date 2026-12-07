import React from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info } from 'lucide-react';

const ALERT_CONFIG = {
  success: {
    bg: 'bg-[#E6F3EC]',
    border: 'border-[#32815D]/25',
    text: 'text-[#1E5B50]',
    Icon: CheckCircle2,
  },
  warning: {
    bg: 'bg-[#FDF5E6]',
    border: 'border-[#B7791F]/30',
    text: 'text-[#8F5D14]',
    Icon: AlertTriangle,
  },
  error: {
    bg: 'bg-[#FCECEC]',
    border: 'border-[#B94C4C]/30',
    text: 'text-[#9B3B3B]',
    Icon: AlertCircle,
  },
  info: {
    bg: 'bg-[#E5F0F3]',
    border: 'border-[#15566A]/25',
    text: 'text-[#15566A]',
    Icon: Info,
  },
};

export function Alert({ type = 'info', title, description, children, className = '' }) {
  const cfg = ALERT_CONFIG[type] || ALERT_CONFIG.info;
  const Icon = cfg.Icon;
  return (
    <div className={`flex items-start gap-3 p-3.5 rounded-[10px] border ${cfg.bg} ${cfg.border} ${className}`}>
      <div className={`mt-0.5 shrink-0 ${cfg.text}`}>
        <Icon className="w-4 h-4" strokeWidth={1.75} />
      </div>
      <div className="min-w-0 flex-1 text-[13px]">
        {title && <div className={`font-semibold ${cfg.text}`}>{title}</div>}
        {description && <p className="text-[#202D29]/85 mt-0.5 leading-relaxed">{description}</p>}
        {children}
      </div>
    </div>
  );
}

import React from 'react';
import { Link } from 'react-router-dom';
import { MessageCircle } from 'lucide-react';
import { APP_OWNER, APP_OWNER_YEAR, SUPPORT_WHATSAPP } from '../../lib/config';

// Rodapé global com os direitos do autor e o contato de suporte.
export function Footer() {
  const waLink = SUPPORT_WHATSAPP
    ? `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent(
        'Olá! Preciso de ajuda com o Lumina (gestão financeira da igreja).'
      )}`
    : null;

  return (
    <footer className="no-print border-t border-[#E5EBE7] bg-[#FAFBF9]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col items-center justify-center gap-1.5 text-center">
        <p className="text-xs text-[#718078]">
          © {APP_OWNER_YEAR} {APP_OWNER} • Lumina — Gestão Financeira Eclesiástica
        </p>
        <Link
          to="/privacidade"
          className="text-xs font-medium text-[#1E5B50] hover:underline lumina-focus rounded"
        >
          Privacidade e Termos
        </Link>
        {waLink && (
          <a
            href={waLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1E5B50] hover:underline lumina-focus rounded"
          >
            <MessageCircle className="w-3.5 h-3.5" strokeWidth={1.75} />
            Suporte via WhatsApp
          </a>
        )}
      </div>
    </footer>
  );
}

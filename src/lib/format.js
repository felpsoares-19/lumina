export const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
const MONTH_SHORT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

// Janela de trabalho do app: julho de 2026 a dezembro de 2027.
export const MONTHS = Array.from({ length: 18 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 6 + i, 1));
  const id = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  return { id, label: `${MONTH_NAMES[d.getUTCMonth()]} ${d.getUTCFullYear()}`, short: MONTH_SHORT[d.getUTCMonth()] };
});

export const CATEGORIES_BY_TYPE = {
  receita: ['Dízimo', 'Oferta', 'Doação Especial'],
  despesa: ['Despesas Gerais', 'Energia e Água', 'Manutenção', 'Material de Culto'],
};

export const PAYMENT_METHODS = ['PIX', 'Dinheiro', 'Boleto'];

export function formatBRL(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(value) || 0);
}

export function formatDateBR(iso) {
  if (!iso) return '—';
  const clean = String(iso).slice(0, 10);
  const parts = clean.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function getInitials(name) {
  if (!name) return 'OF';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getMonthLabel(monthId) {
  const found = MONTHS.find((m) => m.id === monthId);
  if (found) return found.label;
  const [y, m] = String(monthId || '').split('-').map(Number);
  if (!y || !m || m < 1 || m > 12) return String(monthId);
  return `${MONTH_NAMES[m - 1]} ${y}`;
}

export function getPrevMonthId(monthId) {
  const idx = MONTHS.findIndex((m) => m.id === monthId);
  return idx > 0 ? MONTHS[idx - 1].id : null;
}

export function calcDelta(current, prev) {
  if (prev === null || prev === undefined || prev === 0) return null;
  const pct = ((current - prev) / prev) * 100;
  const formatted = Math.abs(pct).toFixed(1).replace('.', ',');
  return {
    pct,
    sign: pct >= 0 ? '+' : '-',
    label: `${pct >= 0 ? '+' : '-'}${formatted}%`,
  };
}

export function parseCurrencyInput(str) {
  if (str === null || str === undefined || str === '') return NaN;
  const cleaned = String(str)
    .replace(/[^\d,.-]/g, '')
    .replace(/\./g, '')
    .replace(',', '.');
  return parseFloat(cleaned);
}

export function maskCurrencyInput(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (!digits) return '';
  const num = parseInt(digits, 10) / 100;
  return num.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatCurrencyValue(num) {
  if (num === null || num === undefined || isNaN(Number(num))) return '';
  return Number(num).toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

export function formatFileSize(bytes) {
  const kb = Math.max(1, Math.round((bytes || 0) / 1024));
  if (kb >= 1024) {
    return `${(kb / 1024).toFixed(1).replace('.', ',')} MB`;
  }
  return `${kb} KB`;
}

export function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Falha ao ler arquivo selecionado.'));
    reader.readAsDataURL(file);
  });
}

export const MONTHS = [
  { id: '2026-07', label: 'Julho 2026', short: 'Jul' },
  { id: '2026-08', label: 'Agosto 2026', short: 'Ago' },
  { id: '2026-09', label: 'Setembro 2026', short: 'Set' },
  { id: '2026-10', label: 'Outubro 2026', short: 'Out' },
  { id: '2026-11', label: 'Novembro 2026', short: 'Nov' },
  { id: '2026-12', label: 'Dezembro 2026', short: 'Dez' },
];

const MONTH_NAMES_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
const MONTH_SHORT_PT = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

export const HISTORICAL_TOTALS = {
  '2026-07': { receitas: 6890, despesas: 2410 },
  '2026-08': { receitas: 7140, despesas: 2150 },
  '2026-09': { receitas: 7680, despesas: 2540 },
  '2026-10': { receitas: 7310, despesas: 1980 },
};

export const CATEGORIES_BY_TYPE = {
  receita: ['Dízimo', 'Oferta', 'Doação Especial'],
  despesa: ['Despesas Gerais', 'Energia e Água', 'Manutenção', 'Material de Culto'],
};

export const PAYMENT_METHODS = ['PIX', 'Dinheiro', 'Boleto'];

export const HIGH_VALUE_THRESHOLD = 5000;

export function roundCurrency(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function isValidDateISO(dateStr) {
  if (typeof dateStr !== 'string') return false;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const parsed = new Date(Date.UTC(year, month - 1, day));
  return (
    parsed.getUTCFullYear() === year &&
    parsed.getUTCMonth() === month - 1 &&
    parsed.getUTCDate() === day
  );
}

export function parseAmount(valor) {
  if (typeof valor === 'number') {
    if (!Number.isFinite(valor) || valor <= 0) return null;
    return roundCurrency(valor);
  }
  if (typeof valor === 'string') {
    const trimmed = valor.trim();
    if (!trimmed) return null;
    // Support both "1250.50" and Brazilian "1.250,50"
    const normalized = trimmed.includes(',')
      ? trimmed.replace(/[^\d,-]/g, '').replace(/\./g, '').replace(',', '.')
      : trimmed;
    const num = Number(normalized);
    if (!Number.isFinite(num) || num <= 0) return null;
    return roundCurrency(num);
  }
  return null;
}

export function validateTransactionInput(input = {}, options = {}) {
  const errors = {};
  const alerts = [];

  const tipo = input.tipo;
  if (tipo !== 'receita' && tipo !== 'despesa') {
    errors.tipo = 'Tipo deve ser "receita" ou "despesa".';
  }

  const valor = parseAmount(input.valor);
  if (valor === null) {
    errors.valor = 'Informe um valor maior que R$ 0,00.';
  }

  const data = typeof input.data === 'string' ? input.data.trim() : '';
  if (!isValidDateISO(data)) {
    errors.data = 'Informe uma data válida no formato YYYY-MM-DD.';
  }

  const formaPagamento = input.formaPagamento;
  if (!PAYMENT_METHODS.includes(formaPagamento)) {
    errors.formaPagamento = 'Forma de pagamento deve ser PIX, Dinheiro ou Boleto.';
  }

  const categoria = typeof input.categoria === 'string' ? input.categoria.trim() : '';
  if (!categoria) {
    errors.categoria = 'Selecione ou informe uma categoria.';
  } else if (tipo && CATEGORIES_BY_TYPE[tipo] && !CATEGORIES_BY_TYPE[tipo].includes(categoria)) {
    errors.categoria = `Categoria "${categoria}" não é válida para ${tipo}.`;
  }

  const coletivo = tipo === 'despesa' ? true : Boolean(input.coletivo);
  const membroId =
    tipo === 'receita' && !coletivo
      ? typeof input.membroId === 'string' && input.membroId.trim()
        ? input.membroId.trim()
        : null
      : null;

  if (tipo === 'receita' && !coletivo && !membroId) {
    errors.membroId = 'Receita individual exige membroId ou marcação de entrada coletiva.';
  }

  if (options.members && membroId) {
    const memberExists = options.members.some((m) => m.id === membroId);
    if (!memberExists) {
      errors.membroId = 'Membro informado não foi encontrado.';
    }
  }

  // Non-blocking alerts
  if (valor !== null && valor >= HIGH_VALUE_THRESHOLD) {
    alerts.push({
      code: 'HIGH_VALUE',
      level: 'warning',
      message: 'Valor igual ou superior a R$ 5.000,00. Confira se os centavos estão corretos.',
    });
  }

  if (
    options.referenceMonth &&
    isValidDateISO(data) &&
    !data.startsWith(options.referenceMonth)
  ) {
    alerts.push({
      code: 'DATE_OUTSIDE_MONTH',
      level: 'warning',
      message: `A data informada (${data}) está fora do mês de referência (${options.referenceMonth}).`,
    });
  }

  const valid = Object.keys(errors).length === 0;
  const normalized = valid
    ? {
        tipo,
        coletivo,
        membroId,
        categoria,
        valor,
        data,
        formaPagamento,
        descricao: typeof input.descricao === 'string' ? input.descricao.trim() : '',
        observacoes: typeof input.observacoes === 'string' ? input.observacoes.trim() : '',
        comprovanteId:
          typeof input.comprovanteId === 'string' && input.comprovanteId.trim()
            ? input.comprovanteId.trim()
            : null,
      }
    : null;

  return { valid, errors, alerts, normalized };
}

export function findPossibleDuplicate(transactions, candidate, excludeId = null) {
  if (!candidate) return null;
  return (
    transactions.find(
      (tx) =>
        tx.id !== excludeId &&
        tx.tipo === candidate.tipo &&
        tx.data === candidate.data &&
        Math.abs(tx.valor - candidate.valor) < 0.01 &&
        (candidate.coletivo ? Boolean(tx.coletivo) : tx.membroId === candidate.membroId)
    ) || null
  );
}

export function getPreviousMonthId(monthId) {
  const idx = MONTHS.findIndex((m) => m.id === monthId);
  if (idx > 0) return MONTHS[idx - 1].id;
  if (!/^\d{4}-\d{2}$/.test(monthId)) return null;
  const [y, m] = monthId.split('-').map(Number);
  const prevDate = new Date(Date.UTC(y, m - 2, 1));
  const prevY = prevDate.getUTCFullYear();
  const prevM = String(prevDate.getUTCMonth() + 1).padStart(2, '0');
  return `${prevY}-${prevM}`;
}

export function computeMonthSummary(transactions, monthId, historicalTotals = HISTORICAL_TOTALS) {
  const monthTxs = transactions.filter((t) => t.data.startsWith(monthId));
  if (monthTxs.length === 0 && historicalTotals[monthId]) {
    const h = historicalTotals[monthId];
    return {
      receitas: roundCurrency(h.receitas),
      despesas: roundCurrency(h.despesas),
      saldo: roundCurrency(h.receitas - h.despesas),
      count: 0,
    };
  }
  const receitas = roundCurrency(
    monthTxs.filter((t) => t.tipo === 'receita').reduce((sum, t) => sum + t.valor, 0)
  );
  const despesas = roundCurrency(
    monthTxs.filter((t) => t.tipo === 'despesa').reduce((sum, t) => sum + t.valor, 0)
  );
  return {
    receitas,
    despesas,
    saldo: roundCurrency(receitas - despesas),
    count: monthTxs.length,
  };
}

export function computeCategories(transactions, monthId, summary) {
  const monthTxs = transactions.filter((t) => t.data.startsWith(monthId));
  if (monthTxs.length === 0) {
    if (!summary || (summary.receitas === 0 && summary.despesas === 0)) {
      return [];
    }
    const dizimo = Math.round(summary.receitas * 0.58);
    const oferta = Math.round(summary.receitas * 0.28);
    const doacao = roundCurrency(summary.receitas - dizimo - oferta);
    const rows = [
      { tipo: 'receita', categoria: 'Dízimo', valor: dizimo, pct: 58 },
      { tipo: 'receita', categoria: 'Oferta', valor: oferta, pct: 28 },
      { tipo: 'receita', categoria: 'Doação Especial', valor: doacao, pct: 14 },
    ];
    if (summary.despesas > 0) {
      rows.push({ tipo: 'despesa', categoria: 'Despesas Gerais', valor: summary.despesas, pct: 100 });
    }
    return rows;
  }

  const grouped = new Map();
  for (const tx of monthTxs) {
    const key = `${tx.tipo}|${tx.categoria}`;
    grouped.set(key, roundCurrency((grouped.get(key) || 0) + tx.valor));
  }

  const rows = [];
  for (const [key, valor] of grouped.entries()) {
    const [tipo, categoria] = key.split('|');
    const base = tipo === 'receita' ? summary.receitas : summary.despesas;
    rows.push({
      tipo,
      categoria,
      valor,
      pct: base > 0 ? Math.round((valor / base) * 100) : 0,
    });
  }

  return rows.sort((a, b) => b.valor - a.valor);
}

export function computeSixMonthsFlow(
  transactions,
  months = MONTHS.slice(0, 6),
  historicalTotals = HISTORICAL_TOTALS
) {
  return months.map((m) => ({
    ...m,
    ...computeMonthSummary(transactions, m.id, historicalTotals),
  }));
}

// Janela de `size` meses terminando em endMonthId (ex.: 2026-12 → Jul..Dez 2026).
export function getMonthWindow(endMonthId, size = 6) {
  const [y, m] = String(endMonthId).split('-').map(Number);
  const end = new Date(Date.UTC(y, (m || 1) - 1, 1));
  const out = [];
  for (let i = size - 1; i >= 0; i--) {
    const d = new Date(end);
    d.setUTCMonth(d.getUTCMonth() - i);
    const id = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
    out.push({
      id,
      label: `${MONTH_NAMES_PT[d.getUTCMonth()]} ${d.getUTCFullYear()}`,
      short: MONTH_SHORT_PT[d.getUTCMonth()],
    });
  }
  return out;
}

// A janela imediatamente anterior (para comparação "vs. período anterior").
export function getPreviousMonthWindow(endMonthId, size = 6) {
  const [y, m] = String(endMonthId).split('-').map(Number);
  const before = new Date(Date.UTC(y, (m || 1) - 1 - size, 1));
  const id = `${before.getUTCFullYear()}-${String(before.getUTCMonth() + 1).padStart(2, '0')}`;
  return getMonthWindow(id, size);
}

// Totais agregados de um conjunto de meses (janela de 6 meses, por exemplo).
export function computeWindowSummary(transactions, window) {
  const ids = window.map((w) => w.id);
  const rows = transactions.filter((t) => ids.some((id) => t.data.startsWith(id)));
  const receitas = roundCurrency(
    rows.filter((t) => t.tipo === 'receita').reduce((sum, t) => sum + t.valor, 0)
  );
  const despesas = roundCurrency(
    rows.filter((t) => t.tipo === 'despesa').reduce((sum, t) => sum + t.valor, 0)
  );
  return { receitas, despesas, saldo: roundCurrency(receitas - despesas), count: rows.length };
}

export function computeReport(transactions, start, end) {
  const rows = transactions
    .filter((t) => t.data >= start && t.data <= end)
    .slice()
    .sort((a, b) => a.data.localeCompare(b.data));

  const receitas = roundCurrency(
    rows.filter((t) => t.tipo === 'receita').reduce((sum, t) => sum + t.valor, 0)
  );
  const despesas = roundCurrency(
    rows.filter((t) => t.tipo === 'despesa').reduce((sum, t) => sum + t.valor, 0)
  );
  const saldo = roundCurrency(receitas - despesas);

  const grouped = new Map();
  for (const tx of rows) {
    const key = `${tx.tipo}|${tx.categoria}`;
    const prev = grouped.get(key) || { tipo: tx.tipo, categoria: tx.categoria, valor: 0, count: 0 };
    prev.valor = roundCurrency(prev.valor + tx.valor);
    prev.count += 1;
    grouped.set(key, prev);
  }

  return {
    start,
    end,
    totals: {
      receitas,
      despesas,
      saldo,
      count: rows.length,
    },
    byCategory: Array.from(grouped.values()).sort((a, b) => b.valor - a.valor),
    transactions: rows,
  };
}

export function computeReconciliation({
  transactions,
  receipts,
  monthId,
  externalSystemTotal,
  reconciliationRecord,
  auditLogs = [],
}) {
  const monthTxs = transactions
    .filter((t) => t.data.startsWith(monthId))
    .slice()
    .sort((a, b) => b.data.localeCompare(a.data));

  const luminaReceitas = roundCurrency(
    monthTxs.filter((t) => t.tipo === 'receita').reduce((sum, t) => sum + t.valor, 0)
  );
  const luminaDespesas = roundCurrency(
    monthTxs.filter((t) => t.tipo === 'despesa').reduce((sum, t) => sum + t.valor, 0)
  );

  const transferredReceitas = roundCurrency(
    monthTxs
      .filter((t) => t.tipo === 'receita' && t.transferido)
      .reduce((sum, t) => sum + t.valor, 0)
  );

  const resolvedExternal =
    typeof externalSystemTotal === 'number' && Number.isFinite(externalSystemTotal)
      ? roundCurrency(externalSystemTotal)
      : reconciliationRecord && typeof reconciliationRecord.externalSystemTotal === 'number'
        ? roundCurrency(reconciliationRecord.externalSystemTotal)
        : transferredReceitas;

  const difference = roundCurrency(luminaReceitas - resolvedExternal);
  const pendingTransfer = monthTxs.filter((t) => !t.transferido);
  const pendingTransferTotal = roundCurrency(
    pendingTransfer.reduce((sum, t) => sum + t.valor, 0)
  );
  const missingReceipts = monthTxs.filter(
    (t) => !t.comprovanteId && t.formaPagamento !== 'Dinheiro'
  );
  const unlinkedReceiptsCount = receipts.filter((r) => !r.lancamentoId).length;

  const byPaymentMethod = {};
  for (const method of PAYMENT_METHODS) {
    byPaymentMethod[method] = roundCurrency(
      monthTxs
        .filter((t) => t.tipo === 'receita' && t.formaPagamento === method)
        .reduce((sum, t) => sum + t.valor, 0)
    );
  }

  return {
    month: monthId,
    luminaReceitas,
    luminaDespesas,
    saldo: roundCurrency(luminaReceitas - luminaDespesas),
    externalSystemTotal: resolvedExternal,
    difference,
    pendingTransfer,
    pendingTransferTotal,
    missingReceipts,
    unlinkedReceiptsCount,
    closed: Boolean(reconciliationRecord?.closed),
    closedAt: reconciliationRecord?.closedAt || null,
    closedBy: reconciliationRecord?.closedBy || null,
    note: reconciliationRecord?.note || '',
    confirmWithDivergence: Boolean(reconciliationRecord?.confirmWithDivergence),
    byPaymentMethod,
    auditLogs: auditLogs.slice(0, 50),
  };
}

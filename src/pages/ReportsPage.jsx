import React, { useCallback, useEffect, useState } from 'react';
import { Download, Printer } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatBRL, formatDateBR } from '../lib/format';
import { LuminaLogo } from '../components/ui/LuminaLogo';

export function ReportsPage() {
  const { user } = useAuth();
  const [treasurers, setTreasurers] = useState([]);

  useEffect(() => {
    let active = true;
    api
      .getChurch()
      .then((info) => {
        if (active) setTreasurers(info.treasurers || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  const { showToast } = useToast();
  const [start, setStart] = useState('2026-12-01');
  const [end, setEnd] = useState('2026-12-31');
  const [report, setReport] = useState(null);
  const [membersMap, setMembersMap] = useState({});
  const [loading, setLoading] = useState(true);

  const loadReport = useCallback(async () => {
    setLoading(true);
    try {
      const [repRes, membersRes] = await Promise.all([
        api.getReports(start, end),
        api.getMembers(),
      ]);
      const mMap = {};
      (membersRes.members || []).forEach((m) => {
        mMap[m.id] = m.nome;
      });
      setMembersMap(mMap);
      setReport(repRes);
    } catch (err) {
      showToast(err.message || 'Erro ao gerar relatório.', 'error');
    } finally {
      setLoading(false);
    }
  }, [start, end, showToast]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const applyPreset = (preset) => {
    if (preset === 'dez') {
      setStart('2026-12-01');
      setEnd('2026-12-31');
    } else if (preset === 'nov') {
      setStart('2026-11-01');
      setEnd('2026-11-30');
    } else if (preset === 'bimestre') {
      setStart('2026-11-01');
      setEnd('2026-12-31');
    }
  };

  const exportCSV = () => {
    const header = [
      'Data',
      'Tipo',
      'Categoria',
      'Membro/Origem',
      'Forma de Pagamento',
      'Valor (BRL)',
      'Transferido PROMESSA MAIS',
      'Descricao',
    ];
    const lines = [header.join(';')];
    rows.forEach((t) => {
      lines.push(
        [
          formatDateBR(t.data),
          t.tipo === 'receita' ? 'Receita' : 'Despesa',
          t.categoria,
          t.coletivo ? 'Coletivo' : membersMap[t.membroId] || '',
          t.formaPagamento,
          t.valor.toFixed(2).replace('.', ','),
          t.transferido ? 'Sim' : 'Pendente',
          `"${(t.descricao || '').replace(/"/g, '""')}"`,
        ].join(';')
      );
    });
    const csv = '\uFEFF' + lines.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `lumina-prestacao-contas-${start}-a-${end}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Planilha CSV de conferência gerada com sucesso.', 'success');
  };

  const totals = report?.totals || { receitas: 0, despesas: 0, saldo: 0, count: 0 };
  const byCategory = report?.byCategory || [];
  const rows = report?.transactions || [];

  return (
    <div className="space-y-5">
      {/* Controls (Hidden on Print) */}
      <div className="lumina-card p-4 flex flex-col lg:flex-row lg:items-end justify-between gap-4 no-print">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
          <div>
            <label htmlFor="rep-start" className="block text-xs font-medium text-[#5C6B63] mb-1">
              Data inicial
            </label>
            <input
              id="rep-start"
              type="date"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className="lumina-input py-2"
            />
          </div>
          <div>
            <label htmlFor="rep-end" className="block text-xs font-medium text-[#5C6B63] mb-1">
              Data final
            </label>
            <input
              id="rep-end"
              type="date"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className="lumina-input py-2"
            />
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => applyPreset('dez')}
              className="lumina-btn-secondary px-3 py-2 text-xs"
            >
              Dezembro
            </button>
            <button
              type="button"
              onClick={() => applyPreset('nov')}
              className="lumina-btn-secondary px-3 py-2 text-xs"
            >
              Novembro
            </button>
            <button
              type="button"
              onClick={() => applyPreset('bimestre')}
              className="lumina-btn-secondary px-3 py-2 text-xs"
            >
              Nov–Dez
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={exportCSV}
            disabled={loading}
            className="lumina-btn-secondary px-4 py-2 inline-flex items-center gap-2 text-[13px] lumina-focus"
          >
            <Download className="w-4 h-4" strokeWidth={1.75} />
            <span>Exportar CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="lumina-btn-primary px-4 py-2 inline-flex items-center gap-2 text-[13px] lumina-focus"
          >
            <Printer className="w-4 h-4" strokeWidth={1.75} />
            <span>Gerar PDF / Imprimir</span>
          </button>
        </div>
      </div>

      {/* Printable Accountability Sheet */}
      <div className="lumina-card p-6 sm:p-8 space-y-6">
        {/* Formal Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[#E5EBE7]">
          <div className="flex items-center gap-3">
            <LuminaLogo />
            <div>
              <h2 className="text-[18px] font-semibold text-[#202D29]">
                Relatório de Prestação de Contas
              </h2>
              <p className="text-[13px] text-[#5C6B63]">
                {user?.churchNome || 'Igreja'} • Tesouraria
              </p>
            </div>
          </div>
          <div className="text-[13px] sm:text-right text-[#5C6B63]">
            <div>
              Período: <strong className="text-[#202D29]">{formatDateBR(start)}</strong> a{' '}
              <strong className="text-[#202D29]">{formatDateBR(end)}</strong>
            </div>
            <div className="text-xs text-[#718078] mt-0.5">
              {loading
                ? 'Atualizando...'
                : `Emitido em ${formatDateBR(new Date().toISOString().slice(0, 10))} • ${rows.length} lançamento(s)`}
            </div>
          </div>
        </div>

        {/* Totals */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-[10px] border border-[#E5EBE7] bg-[#FAFBF9]">
            <div className="text-xs text-[#5C6B63]">Total de receitas</div>
            <div className="text-[22px] font-semibold text-[#1E5B50] tabular-nums mt-1">
              {formatBRL(totals.receitas)}
            </div>
          </div>
          <div className="p-4 rounded-[10px] border border-[#E5EBE7] bg-[#FAFBF9]">
            <div className="text-xs text-[#5C6B63]">Total de despesas</div>
            <div className="text-[22px] font-semibold text-[#15566A] tabular-nums mt-1">
              {formatBRL(totals.despesas)}
            </div>
          </div>
          <div className="p-4 rounded-[10px] border border-[#1E5B50]/25 bg-[#E3EEE8]/40">
            <div className="text-xs font-medium text-[#17483F]">Saldo do período</div>
            <div className="text-[22px] font-bold text-[#17483F] tabular-nums mt-1">
              {formatBRL(totals.saldo)}
            </div>
          </div>
        </div>

        {/* Category Summary */}
        <div>
          <h3 className="text-[14px] font-semibold text-[#202D29] mb-3">Resumo por categoria</h3>
          {byCategory.length === 0 ? (
            <p className="text-[13px] text-[#718078]">
              Sem categorias contabilizadas neste intervalo.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {byCategory.map((item) => (
                <div
                  key={`${item.tipo}-${item.categoria}`}
                  className="p-3 rounded-[10px] border border-[#E5EBE7]"
                >
                  <div className="flex items-center justify-between text-xs text-[#718078]">
                    <span>{item.tipo === 'receita' ? 'Receita' : 'Despesa'}</span>
                    <span
                      className={`w-2 h-2 rounded-full ${
                        item.tipo === 'receita' ? 'bg-[#1E5B50]' : 'bg-[#15566A]'
                      }`}
                    />
                  </div>
                  <div className="text-[13px] font-medium text-[#202D29] mt-1">
                    {item.categoria}
                  </div>
                  <div
                    className={`text-[15px] font-semibold tabular-nums mt-0.5 ${
                      item.tipo === 'receita' ? 'text-[#1E5B50]' : 'text-[#15566A]'
                    }`}
                  >
                    {formatBRL(item.valor)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Detailed Table */}
        <div>
          <h3 className="text-[14px] font-semibold text-[#202D29] mb-3">
            Detalhamento dos lançamentos
          </h3>
          {rows.length === 0 ? (
            <p className="text-[13px] text-[#718078] py-4">
              Nenhum lançamento encontrado no intervalo escolhido.
            </p>
          ) : (
            <div className="overflow-x-auto border border-[#E5EBE7] rounded-[10px]">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="bg-[#FAFBF9] border-b border-[#E5EBE7] text-xs font-medium text-[#5C6B63]">
                    <th className="py-3 px-3.5">Data</th>
                    <th className="py-3 px-3.5">Descrição</th>
                    <th className="py-3 px-3.5">Categoria</th>
                    <th className="py-3 px-3.5">Membro / Origem</th>
                    <th className="py-3 px-3.5">Forma</th>
                    <th className="py-3 px-3.5 text-right">Valor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EBE7]">
                  {rows.map((t) => (
                    <tr key={t.id}>
                      <td className="py-2.5 px-3.5 tabular-nums text-[#5C6B63] whitespace-nowrap">
                        {formatDateBR(t.data)}
                      </td>
                      <td className="py-2.5 px-3.5 font-medium text-[#202D29]">{t.descricao}</td>
                      <td className="py-2.5 px-3.5 text-[#5C6B63]">{t.categoria}</td>
                      <td className="py-2.5 px-3.5 text-[#5C6B63]">
                        {t.coletivo ? 'Coletivo' : membersMap[t.membroId] || 'Membro'}
                      </td>
                      <td className="py-2.5 px-3.5 text-[#5C6B63]">{t.formaPagamento}</td>
                      <td
                        className={`py-2.5 px-3.5 text-right font-semibold tabular-nums whitespace-nowrap ${
                          t.tipo === 'receita' ? 'text-[#32815D]' : 'text-[#202D29]'
                        }`}
                      >
                        {t.tipo === 'receita' ? '+' : '−'} {formatBRL(t.valor)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Signature Footer for Print */}
        <div className="pt-6 border-t border-[#E5EBE7] grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs text-[#5C6B63]">
          <div className="pt-6 border-t border-[#D2DDD7] text-center">
            {treasurers.length > 0
              ? `${treasurers.map((t) => t.nome).join(' e ')} • Tesouraria`
              : `${user?.nome || 'Responsável'} • Tesouraria`}
          </div>
          <div className="pt-6 border-t border-[#D2DDD7] text-center">
            Conferência / Conselho Fiscal
          </div>
        </div>
      </div>
    </div>
  );
}

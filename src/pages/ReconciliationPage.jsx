import React, { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Calendar, Download, Paperclip } from 'lucide-react';
import { getStoredToken } from '../lib/api';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  MONTHS,
  formatBRL,
  formatCurrencyValue,
  formatDateBR,
  getMonthLabel,
  maskCurrencyInput,
  parseCurrencyInput,
} from '../lib/format';
import { Alert } from '../components/ui/Alert';
import { Badge } from '../components/ui/Badge';

export function ReconciliationPage({ selectedMonth, onSelectMonth }) {
  const { isFechamento } = useAuth();
  const { showToast } = useToast();

  const [data, setData] = useState(null);
  const [monthTxCount, setMonthTxCount] = useState(0);
  const [externalInput, setExternalInput] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [closing, setClosing] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);

  // Baixa o comprovante anexado (arquivo original do base64) para anexar
  // no PROMESSA MAIS ou arquivar.
  const handleDownload = async (tx) => {
    if (!tx.comprovanteId) return;
    setDownloadingId(tx.id);
    try {
      const res = await fetch(`/api/receipts/${tx.comprovanteId}/download`, {
        headers: { Authorization: `Bearer ${getStoredToken()}` },
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Não foi possível baixar o comprovante.');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      const disposition = res.headers.get('Content-Disposition') || '';
      const match = disposition.match(/filename="([^"]+)"/);
      const name = match ? decodeURIComponent(match[1]) : `comprovante-${tx.id}`;
      a.href = url;
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      showToast(err.message || 'Erro ao baixar comprovante.', 'error');
    } finally {
      setDownloadingId(null);
    }
  };

  const loadReconciliation = useCallback(
    async (overrideExternal) => {
      setLoading(true);
      try {
        const res = await api.getReconciliation(selectedMonth, overrideExternal);
        setData(res);
        setExternalInput(formatCurrencyValue(res.externalSystemTotal ?? 0));
        setNote(res.note || '');
      } catch (err) {
        showToast(err.message || 'Erro ao carregar conciliação.', 'error');
      } finally {
        setLoading(false);
      }
    },
    [selectedMonth, showToast]
  );

  useEffect(() => {
    loadReconciliation();
  }, [loadReconciliation]);

  // Contagem de entradas registradas no mês (card de comparação)
  useEffect(() => {
    let active = true;
    api
      .getTransactions({ month: selectedMonth })
      .then((txRes) => {
        if (!active) return;
        setMonthTxCount(
          (txRes.transactions || []).filter((t) => t.tipo === 'receita').length
        );
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [selectedMonth]);

  const parsedExternal = parseCurrencyInput(externalInput);
  const effectiveExternal = isNaN(parsedExternal)
    ? data?.externalSystemTotal || 0
    : parsedExternal;
  const luminaReceitas = data?.luminaReceitas || 0;
  const diff = Math.round((luminaReceitas - effectiveExternal) * 100) / 100;
  const pendingTransfer = data?.pendingTransfer || [];
  const missingReceipts = data?.missingReceipts || [];
  const unlinkedReceiptsCount = data?.unlinkedReceiptsCount || 0;
  const byMethod = data?.byPaymentMethod || {};
  const auditLogs = data?.auditLogs || [];
  const monthReceitaCount = monthTxCount;
  const isBalanced = Math.abs(diff) < 0.01 && pendingTransfer.length === 0;

  const handleToggleItem = async (tx) => {
    if (!isFechamento) return;
    setTogglingId(tx.id);
    try {
      await api.transferTransaction(tx.id, !tx.transferido);
      const nextExt =
        tx.tipo === 'receita'
          ? Math.max(0, Math.round((effectiveExternal + (tx.transferido ? -tx.valor : tx.valor)) * 100) / 100)
          : effectiveExternal;
      showToast('Item marcado como transferido ao PROMESSA MAIS.', 'success');
      await loadReconciliation(nextExt);
    } catch (err) {
      showToast(err.message || 'Não foi possível atualizar a transferência.', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const handleCloseMonth = async () => {
    if (!isFechamento) return;
    setClosing(true);
    try {
      const hasDivergence = Math.abs(diff) >= 0.01 || pendingTransfer.length > 0;
      await api.closeReconciliation({
        month: selectedMonth,
        externalSystemTotal: effectiveExternal,
        note: note.trim(),
        confirmWithDivergence: hasDivergence,
      });
      showToast(
        hasDivergence
          ? `Fechamento de ${getMonthLabel(selectedMonth)} registrado com ressalva.`
          : `Fechamento de ${getMonthLabel(selectedMonth)} concluído sem divergências.`,
        hasDivergence ? 'warning' : 'success'
      );
      await loadReconciliation(effectiveExternal);
    } catch (err) {
      showToast(err.message || 'Erro ao concluir fechamento.', 'error');
    } finally {
      setClosing(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Month Picker */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {data?.closed && <Badge variant="success">Mês fechado</Badge>}
        </div>

        <div className="inline-flex items-center gap-2 bg-white border border-[#E5EBE7] rounded-[10px] px-3 py-1.5 self-start sm:self-auto">
          <Calendar className="w-4 h-4 text-[#718078]" strokeWidth={1.75} />
          <label htmlFor="rec-month" className="sr-only">
            Mês da conciliação
          </label>
          <select
            id="rec-month"
            value={selectedMonth}
            onChange={(e) => onSelectMonth(e.target.value)}
            className="bg-transparent text-[13px] font-medium text-[#202D29] focus:outline-none cursor-pointer"
          >
            {MONTHS.slice()
              .reverse()
              .map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
          </select>
        </div>
      </div>

      {!isFechamento && (
        <Alert
          type="warning"
          title="Fechamento exclusivo do perfil Fechamento"
          description="Você está conectada como Tesoureira. Apenas o perfil Fechamento (Lucas Andrade) pode marcar lançamentos como transferidos para o PROMESSA MAIS e concluir o fechamento mensal."
        />
      )}

      {/* Comparison Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="lumina-card p-5">
          <div className="text-xs font-medium text-[#5C6B63]">
            Total de receitas no Lumina ({getMonthLabel(selectedMonth)})
          </div>
          <div className="text-[24px] font-semibold text-[#1E5B50] tabular-nums mt-2">
            {loading ? '—' : formatBRL(luminaReceitas)}
          </div>
          <div className="text-xs text-[#718078] mt-1">
            {monthReceitaCount} entradas registradas
          </div>
        </div>

        <div className="lumina-card p-5">
          <label htmlFor="ext-total-input" className="block text-xs font-medium text-[#5C6B63]">
            Total conferido no sistema oficial (PROMESSA MAIS)
          </label>
          <div className="relative mt-2">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[14px] font-medium text-[#5C6B63]">
              R$
            </span>
            <input
              id="ext-total-input"
              type="text"
              inputMode="numeric"
              disabled={!isFechamento}
              value={externalInput}
              onChange={(e) => setExternalInput(maskCurrencyInput(e.target.value))}
              className="lumina-input pl-10 text-[18px] font-semibold tabular-nums py-1.5"
            />
          </div>
          <div className="text-xs text-[#718078] mt-1">
            {isFechamento
              ? 'Informe ou ajuste o total exibido no PROMESSA MAIS'
              : 'Valor conferido pelo perfil Fechamento'}
          </div>
        </div>

        <div
          className={`lumina-card p-5 ${
            Math.abs(diff) < 0.01
              ? 'border-[#32815D]/35 bg-[#E6F3EC]/45'
              : 'border-[#B7791F]/35 bg-[#FDF5E6]/50'
          }`}
        >
          <div className="text-xs font-medium text-[#5C6B63]">Diferença apurada</div>
          <div
            className={`text-[24px] font-bold tabular-nums mt-2 ${
              Math.abs(diff) < 0.01 ? 'text-[#32815D]' : 'text-[#B7791F]'
            }`}
          >
            {formatBRL(diff)}
          </div>
          <div
            className={`text-xs mt-1 font-medium ${
              Math.abs(diff) < 0.01 ? 'text-[#32815D]' : 'text-[#8F5D14]'
            }`}
          >
            {Math.abs(diff) < 0.01
              ? 'Valores conciliados sem divergência'
              : 'Divergência identificada — confira os itens abaixo'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Pending Transfer Checklist */}
        <div className="lumina-card lg:col-span-7 overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E5EBE7] flex items-center justify-between gap-2">
            <div>
              <h3 className="text-[15px] font-semibold text-[#202D29]">
                Lançamentos pendentes de transferência
              </h3>
              <p className="text-xs text-[#718078] mt-0.5">
                {isFechamento
                  ? 'Marque conforme digitar cada item no PROMESSA MAIS'
                  : 'Itens aguardando digitação no sistema oficial'}
              </p>
            </div>
            <Badge variant={pendingTransfer.length > 0 ? 'warning' : 'success'}>
              {pendingTransfer.length} pendente(s)
            </Badge>
          </div>

          {pendingTransfer.length === 0 ? (
            <div className="p-8 text-center">
              <div className="w-10 h-10 rounded-full bg-[#E6F3EC] text-[#32815D] flex items-center justify-center mx-auto mb-2.5">
                <CheckCircle2 className="w-5 h-5" strokeWidth={1.75} />
              </div>
              <div className="text-[14px] font-semibold text-[#202D29]">
                Todos os lançamentos do mês foram transferidos
              </div>
              <p className="text-xs text-[#718078] mt-1">
                Não restam pendências de digitação no sistema oficial.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[#E5EBE7]">
              {pendingTransfer.map((t) => (
                <label
                  key={t.id}
                  className={`px-5 py-3.5 flex items-center justify-between gap-3 ${
                    isFechamento ? 'hover:bg-[#FAFBF9] cursor-pointer' : 'opacity-90'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <input
                      type="checkbox"
                      disabled={!isFechamento || togglingId === t.id}
                      checked={Boolean(t.transferido)}
                      onChange={() => handleToggleItem(t)}
                      className="mt-1 w-4 h-4 accent-[#1E5B50] rounded"
                    />
                    <div className="min-w-0">
                      <div className="text-[14px] font-medium text-[#202D29]">{t.descricao}</div>
                      <div className="text-xs text-[#718078] flex items-center gap-1">
                        {formatDateBR(t.data)} • {t.categoria} • {t.formaPagamento}
                        {t.comprovanteId ? (
                          <span className="inline-flex items-center gap-0.5 text-[#1E5B50]">
                            <Paperclip className="w-3 h-3" strokeWidth={1.75} /> com comprovante
                          </span>
                        ) : (
                          <span>• sem comprovante</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {t.comprovanteId && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          handleDownload(t);
                        }}
                        disabled={downloadingId === t.id}
                        className="lumina-btn-secondary px-2.5 py-1.5 text-xs inline-flex items-center gap-1.5"
                        title="Baixar comprovante anexado"
                      >
                        <Download className="w-3.5 h-3.5" strokeWidth={1.75} />
                        {downloadingId === t.id ? 'Baixando...' : 'Baixar'}
                      </button>
                    )}
                    <span className="text-[14px] font-semibold text-[#1E5B50] tabular-nums">
                      {formatBRL(t.valor)}
                    </span>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        {/* Verification Checks & Summary */}
        <div className="space-y-4 lg:col-span-5">
          <div className="lumina-card p-5 space-y-3">
            <h3 className="text-[15px] font-semibold text-[#202D29]">Pendências de conferência</h3>
            <div className="space-y-2.5 text-[13px]">
              <div className="p-3 rounded-[10px] border border-[#E5EBE7] flex items-center justify-between">
                <span className="text-[#5C6B63]">Comprovantes pendentes (PIX/Boleto)</span>
                <Badge variant={missingReceipts.length > 0 ? 'warning' : 'success'}>
                  {missingReceipts.length} item(ns)
                </Badge>
              </div>
              <div className="p-3 rounded-[10px] border border-[#E5EBE7] flex items-center justify-between">
                <span className="text-[#5C6B63]">Comprovantes sem vínculo</span>
                <Badge variant="neutral">{unlinkedReceiptsCount} arquivo(s)</Badge>
              </div>
            </div>
          </div>

          <div className="lumina-card p-5 space-y-4">
            <h3 className="text-[15px] font-semibold text-[#202D29]">Resumo antes do fechamento</h3>
            <div className="space-y-2 text-[13px]">
              <div className="flex justify-between">
                <span className="text-[#5C6B63]">Total em PIX</span>
                <span className="font-medium tabular-nums">{formatBRL(byMethod.PIX || 0)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5C6B63]">Total em Dinheiro</span>
                <span className="font-medium tabular-nums">
                  {formatBRL(byMethod.Dinheiro || 0)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E5EBE7]">
                <span className="font-semibold text-[#202D29]">Saldo líquido conferido</span>
                <span className="font-bold text-[#1E5B50] tabular-nums">
                  {formatBRL(data?.saldo || 0)}
                </span>
              </div>
            </div>

            {isFechamento && (
              <div>
                <label
                  htmlFor="close-note"
                  className="block text-xs font-medium text-[#5C6B63] mb-1"
                >
                  Observação de fechamento <span className="text-[#718078]">(opcional)</span>
                </label>
                <input
                  id="close-note"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ex.: Conferido com o extrato bancário..."
                  className="lumina-input py-2 text-[13px]"
                />
              </div>
            )}

            {data?.closed && (
              <div className="p-3 rounded-[10px] bg-[#E6F3EC] border border-[#32815D]/25 text-xs text-[#1E5B50]">
                Fechado em {formatDateBR(data.closedAt)} por{' '}
                <strong>
                  {typeof data.closedBy === 'string'
                    ? data.closedBy
                    : data.closedBy?.nome || 'Fechamento'}
                </strong>
                .
              </div>
            )}

            {isFechamento && (
              <button
                type="button"
                disabled={closing}
                onClick={handleCloseMonth}
                className={`w-full py-2.5 ${
                  isBalanced ? 'lumina-btn-primary' : 'lumina-btn-secondary'
                } lumina-focus`}
              >
                {closing
                  ? 'Registrando fechamento...'
                  : data?.closed
                    ? 'Atualizar fechamento do mês'
                    : isBalanced
                      ? 'Concluir fechamento do mês'
                      : 'Registrar fechamento com ressalva'}
              </button>
            )}
          </div>
        </div>
      </div>

      {auditLogs.length > 0 && (
        <div className="lumina-card p-5 space-y-3">
          <h3 className="text-[15px] font-semibold text-[#202D29]">Trilha recente de auditoria</h3>
          <div className="divide-y divide-[#E5EBE7] text-xs">
            {auditLogs.slice(0, 6).map((log) => (
              <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="font-medium text-[#202D29]">{log.summary}</span>
                <span className="text-[#718078]">
                  {log.userName} ({log.userRole}) • {formatDateBR(log.timestamp)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

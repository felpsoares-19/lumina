import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Search,
  Plus,
  Paperclip,
  UsersRound,
  Eye,
  SquarePen,
  FileText,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { MONTHS, PAYMENT_METHODS, formatBRL, formatDateBR, getMonthLabel } from '../lib/format';
import { Badge, PaymentBadge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

export function TransactionsPage({ selectedMonth, onSelectMonth }) {
  const { user, isTesoureira, isFechamento } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('todos');
  const [methodFilter, setMethodFilter] = useState('todas');
  const [statusFilter, setStatusFilter] = useState('todos');

  const [transactions, setTransactions] = useState([]);
  const [totals, setTotals] = useState({ receitas: 0, despesas: 0, saldo: 0, count: 0 });
  const [membersMap, setMembersMap] = useState({});
  const [receiptsMap, setReceiptsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const [viewingTx, setViewingTx] = useState(null);
  const [viewingReceipt, setViewingReceipt] = useState(null);
  const [receiptLinkChoice, setReceiptLinkChoice] = useState('');
  const [togglingId, setTogglingId] = useState(null);
  const [selectedIds, setSelectedIds] = useState(() => new Set());
  const [deleting, setDeleting] = useState(false);

  const toggleSelected = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelectedIds((prev) =>
      prev.size === transactions.length && transactions.length > 0
        ? new Set()
        : new Set(transactions.map((tx) => tx.id))
    );
  };

  const deleteSelected = async () => {
    const count = selectedIds.size;
    if (
      !window.confirm(
        `Excluir ${count} lançamento(s)? Esta ação não pode ser desfeita.`
      )
    ) {
      return;
    }
    setDeleting(true);
    try {
      await api.deleteTransactions([...selectedIds]);
      showToast(`${count} lançamento(s) excluído(s).`, 'success');
      setSelectedIds(new Set());
      await loadData();
    } catch (err) {
      showToast(err.message || 'Não foi possível excluir os lançamentos.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    setSelectedIds(new Set());
    try {
      const params = { month: selectedMonth };
      if (debouncedSearch.trim()) params.q = debouncedSearch.trim();
      if (typeFilter !== 'todos') params.tipo = typeFilter;
      if (methodFilter !== 'todas') params.formaPagamento = methodFilter;
      if (statusFilter === 'transferido') params.transferido = 'true';
      if (statusFilter === 'pendente') params.transferido = 'false';

      const [txRes, membersRes, receiptsRes] = await Promise.all([
        api.getTransactions(params),
        api.getMembers(),
        api.getReceipts(),
      ]);

      const mMap = {};
      (membersRes.members || []).forEach((m) => {
        mMap[m.id] = m.nome;
      });
      const rMap = {};
      (receiptsRes.receipts || []).forEach((r) => {
        rMap[r.id] = r;
      });

      setMembersMap(mMap);
      setReceiptsMap(rMap);
      setTransactions(txRes.transactions || []);
      setTotals(txRes.totals || { receitas: 0, despesas: 0, saldo: 0, count: 0 });
    } catch (err) {
      showToast(err.message || 'Erro ao carregar lançamentos.', 'error');
    } finally {
      setLoading(false);
      setInitialLoaded(true);
    }
  }, [selectedMonth, debouncedSearch, typeFilter, methodFilter, statusFilter, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Debounce da busca para não recarregar a lista a cada tecla
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const monthIdx = MONTHS.findIndex((m) => m.id === selectedMonth);
  const stepMonth = (delta) => {
    const next = monthIdx + delta;
    if (next >= 0 && next < MONTHS.length) {
      onSelectMonth(MONTHS[next].id);
    }
  };

  const handleToggleTransfer = async (tx) => {
    if (!isFechamento) return;
    setTogglingId(tx.id);
    try {
      const res = await api.transferTransaction(tx.id, !tx.transferido);
      const updated = res.transaction || { ...tx, transferido: !tx.transferido };
      setTransactions((prev) => prev.map((item) => (item.id === tx.id ? updated : item)));
      setViewingTx(updated);
      showToast(
        updated.transferido
          ? 'Marcado como transferido ao sistema oficial.'
          : 'Marcado como pendente de transferência.',
        'info'
      );
    } catch (err) {
      showToast(err.message || 'Não foi possível alterar a situação de transferência.', 'error');
    } finally {
      setTogglingId(null);
    }
  };

  const getOriginLabel = (tx) => {
    if (tx.coletivo) return 'Coletivo';
    return membersMap[tx.membroId] || 'Membro removido';
  };

  const openReceiptModal = (receipt) => {
    setViewingReceipt(receipt);
    setReceiptLinkChoice(receipt.lancamentoId || '');
  };

  const handleLinkReceipt = async () => {
    if (!viewingReceipt) return;
    try {
      const res = await api.linkReceipt(viewingReceipt.id, receiptLinkChoice || null);
      const updated = res.receipt || viewingReceipt;
      setReceiptsMap((prev) => ({ ...prev, [updated.id]: updated }));
      setTransactions((prev) =>
        prev.map((tx) => {
          if (updated.lancamentoId === tx.id) return { ...tx, comprovanteId: updated.id };
          if (tx.comprovanteId === updated.id && tx.id !== updated.lancamentoId) {
            return { ...tx, comprovanteId: null };
          }
          return tx;
        })
      );
      setViewingTx((prev) =>
        prev && prev.id === updated.lancamentoId ? { ...prev, comprovanteId: updated.id } : prev
      );
      setViewingReceipt(updated);
      showToast(
        updated.lancamentoId
          ? 'Comprovante vinculado ao lançamento.'
          : 'Vínculo removido do comprovante.',
        updated.lancamentoId ? 'success' : 'info'
      );
    } catch (err) {
      showToast(err.message || 'Não foi possível salvar o vínculo.', 'error');
    }
  };

  const viewingTxReceipt = viewingTx?.comprovanteId ? receiptsMap[viewingTx.comprovanteId] : null;

  return (
    <div className="space-y-5">
      {/* Header & Action */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <p className="text-[13px] text-[#5C6B63]">
          Consulte entradas, ofertas, despesas e confira pendências do mês.
        </p>
        {isTesoureira && (
          <button
            type="button"
            onClick={() => navigate('/lancamentos/novo')}
            className="lumina-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 lumina-focus shrink-0"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            <span>Novo lançamento</span>
          </button>
        )}
      </div>

      {/* Bulk selection bar */}
      {isTesoureira && selectedIds.size > 0 && (
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-[12px] border border-[#B94C4C]/30 bg-[#FCECEC]/50">
          <span className="text-[13px] font-medium text-[#202D29]">
            {selectedIds.size} selecionado(s)
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="lumina-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
            >
              <X className="w-3.5 h-3.5" strokeWidth={1.75} />
              Limpar seleção
            </button>
            <button
              type="button"
              onClick={deleteSelected}
              disabled={deleting}
              className="px-3 py-1.5 rounded-[10px] text-xs font-medium inline-flex items-center gap-1.5 bg-[#B94C4C] text-white hover:bg-[#A63F3F] transition-colors disabled:opacity-60"
            >
              <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
              {deleting ? 'Excluindo...' : 'Excluir selecionados'}
            </button>
          </div>
        </div>
      )}

      {/* Month Navigator + Filters */}
      <div className="lumina-card p-4 space-y-3.5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          {/* Month Stepper */}
          <div className="inline-flex items-center justify-between sm:justify-start gap-1 bg-[#FAFBF9] border border-[#E5EBE7] rounded-[10px] p-1">
            <button
              type="button"
              onClick={() => stepMonth(-1)}
              disabled={monthIdx <= 0}
              className="p-2 rounded-[8px] text-[#5C6B63] hover:bg-white hover:text-[#202D29] disabled:opacity-40 lumina-focus"
              aria-label="Mês anterior"
            >
              <ChevronLeft className="w-4 h-4" strokeWidth={1.75} />
            </button>
            <span className="px-3 text-[14px] font-semibold text-[#202D29] min-w-[145px] text-center">
              {getMonthLabel(selectedMonth)}
            </span>
            <button
              type="button"
              onClick={() => stepMonth(1)}
              disabled={monthIdx >= MONTHS.length - 1}
              className="p-2 rounded-[8px] text-[#5C6B63] hover:bg-white hover:text-[#202D29] disabled:opacity-40 lumina-focus"
              aria-label="Próximo mês"
            >
              <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          {/* Search + Selects */}
          <div className="flex flex-col sm:flex-row flex-1 lg:max-w-3xl gap-2.5">
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#718078] absolute left-3 top-1/2 -translate-y-1/2"
                strokeWidth={1.75}
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por membro ou descrição..."
                className="lumina-input pl-9 py-2"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="lumina-input sm:w-36 py-2"
              aria-label="Filtrar por tipo"
            >
              <option value="todos">Todos os tipos</option>
              <option value="receita">Receitas</option>
              <option value="despesa">Despesas</option>
            </select>

            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="lumina-input sm:w-40 py-2"
              aria-label="Filtrar por pagamento"
            >
              <option value="todas">Todas as formas</option>
              {PAYMENT_METHODS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="lumina-input sm:w-44 py-2"
              aria-label="Filtrar por conferência"
            >
              <option value="todos">Todas as situações</option>
              <option value="transferido">Transferidos</option>
              <option value="pendente">Não transferidos</option>
            </select>
          </div>
        </div>

        {/* Period Totals Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-[#E5EBE7]">
          <div className="px-3 py-2 rounded-[10px] bg-[#FAFBF9]">
            <div className="text-xs text-[#718078]">Receitas (filtro)</div>
            <div className="text-[15px] font-semibold text-[#1E5B50] tabular-nums mt-0.5">
              {formatBRL(totals.receitas)}
            </div>
          </div>
          <div className="px-3 py-2 rounded-[10px] bg-[#FAFBF9]">
            <div className="text-xs text-[#718078]">Despesas (filtro)</div>
            <div className="text-[15px] font-semibold text-[#B94C4C] tabular-nums mt-0.5">
              {formatBRL(totals.despesas)}
            </div>
          </div>
          <div className="px-3 py-2 rounded-[10px] bg-[#FAFBF9]">
            <div className="text-xs text-[#718078]">Saldo do período</div>
            <div className="text-[15px] font-semibold text-[#202D29] tabular-nums mt-0.5">
              {formatBRL(totals.saldo)}
            </div>
          </div>
          <div className="px-3 py-2 rounded-[10px] bg-[#FAFBF9]">
            <div className="text-xs text-[#718078]">Registros exibidos</div>
            <div className="text-[15px] font-semibold text-[#202D29] tabular-nums mt-0.5">
              {transactions.length} lançamento(s)
            </div>
          </div>
        </div>
      </div>

      {/* Table / Empty / Mobile Cards */}
      {loading && !initialLoaded ? (
        <div className="lumina-card p-10 text-center text-[13px] text-[#718078]">
          Carregando lançamentos...
        </div>
      ) : transactions.length === 0 ? (
        <div className="lumina-card p-10 text-center">
          <div className="w-11 h-11 rounded-full bg-[#E3EEE8] text-[#1E5B50] flex items-center justify-center mx-auto mb-3">
            <Search className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <h3 className="text-[15px] font-semibold text-[#202D29]">Nenhum lançamento encontrado</h3>
          <p className="text-[13px] text-[#718078] mt-1 max-w-md mx-auto">
            Não há registros que correspondam aos filtros selecionados em{' '}
            {getMonthLabel(selectedMonth)}.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch('');
              setTypeFilter('todos');
              setMethodFilter('todas');
              setStatusFilter('todos');
            }}
            className="lumina-btn-secondary mt-4 px-4 py-2 text-[13px]"
          >
            Limpar filtros
          </button>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="lumina-card hidden md:block overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E5EBE7] bg-[#FAFBF9] text-xs font-medium text-[#5C6B63]">
                    {isTesoureira && (
                      <th className="py-3.5 px-4 w-10">
                        <input
                          type="checkbox"
                          checked={
                            transactions.length > 0 && selectedIds.size === transactions.length
                          }
                          onChange={toggleSelectAll}
                          className="w-4 h-4 accent-[#1E5B50] cursor-pointer"
                          aria-label="Selecionar todos"
                        />
                      </th>
                    )}
                    <th className="py-3.5 px-4">Data</th>
                    <th className="py-3.5 px-4">Descrição</th>
                    <th className="py-3.5 px-4">Categoria</th>
                    <th className="py-3.5 px-4">Membro</th>
                    <th className="py-3.5 px-4">Pagamento</th>
                    <th className="py-3.5 px-4 text-right">Valor</th>
                    <th className="py-3.5 px-4 text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E5EBE7] text-[13px]">
                  {transactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-[#FAFBF9] transition-colors">
                      {isTesoureira && (
                        <td className="py-3.5 px-4">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(tx.id)}
                            onChange={() => toggleSelected(tx.id)}
                            className="w-4 h-4 accent-[#1E5B50] cursor-pointer"
                            aria-label={`Selecionar ${tx.descricao}`}
                          />
                        </td>
                      )}
                      <td className="py-3.5 px-4 text-[#5C6B63] tabular-nums whitespace-nowrap">
                        {formatDateBR(tx.data)}
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              tx.tipo === 'receita' ? 'bg-[#1E5B50]' : 'bg-[#15566A]'
                            }`}
                          />
                          <span className="font-medium text-[#202D29]">{tx.descricao}</span>
                          {tx.comprovanteId && (
                            <span className="text-[#1E5B50]" title="Possui comprovante anexado">
                              <Paperclip className="w-3.5 h-3.5" strokeWidth={1.75} />
                            </span>
                          )}
                          {!tx.transferido && (
                            <span className="text-xs px-1.5 py-0.5 rounded bg-[#FDF5E6] text-[#B7791F] font-medium">
                              Pendente
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-[#5C6B63] whitespace-nowrap">{tx.categoria}</td>
                      <td className="py-3.5 px-4 text-[#5C6B63]">
                        {tx.coletivo ? (
                          <span className="inline-flex items-center gap-1 text-xs text-[#5C6B63]">
                            <UsersRound className="w-3.5 h-3.5" strokeWidth={1.75} />
                            Coletivo
                          </span>
                        ) : (
                          getOriginLabel(tx)
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <PaymentBadge method={tx.formaPagamento} />
                      </td>
                      <td
                        className={`py-3.5 px-4 text-right font-semibold tabular-nums whitespace-nowrap ${
                          tx.tipo === 'receita' ? 'text-[#32815D]' : 'text-[#B94C4C]'
                        }`}
                      >
                        {tx.tipo === 'receita' ? '+' : '−'} {formatBRL(tx.valor)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setViewingTx(tx)}
                            className="p-1.5 rounded-[8px] text-[#5C6B63] hover:bg-[#E3EEE8] hover:text-[#17483F] lumina-focus"
                            title="Visualizar"
                            aria-label="Visualizar lançamento"
                          >
                            <Eye className="w-4 h-4" strokeWidth={1.75} />
                          </button>
                          {isTesoureira && (
                            <button
                              type="button"
                              onClick={() => navigate(`/lancamentos/${tx.id}/editar`)}
                              className="p-1.5 rounded-[8px] text-[#5C6B63] hover:bg-[#E3EEE8] hover:text-[#17483F] lumina-focus"
                              title="Editar"
                              aria-label="Editar lançamento"
                            >
                              <SquarePen className="w-4 h-4" strokeWidth={1.75} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List */}
          <div className="md:hidden space-y-3">
            {transactions.map((tx) => (
              <div key={tx.id} className="lumina-card p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  {isTesoureira && (
                    <input
                      type="checkbox"
                      checked={selectedIds.has(tx.id)}
                      onChange={() => toggleSelected(tx.id)}
                      className="w-4 h-4 accent-[#1E5B50] cursor-pointer mt-1 shrink-0"
                      aria-label={`Selecionar ${tx.descricao}`}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge variant={tx.tipo}>{tx.tipo === 'receita' ? 'Receita' : 'Despesa'}</Badge>
                      <PaymentBadge method={tx.formaPagamento} />
                      {!tx.transferido && <Badge variant="warning">Pendente</Badge>}
                    </div>
                    <div className="font-medium text-[14px] text-[#202D29] mt-2">{tx.descricao}</div>
                    <div className="text-xs text-[#718078] mt-0.5">
                      {formatDateBR(tx.data)} • {tx.categoria} • {getOriginLabel(tx)}
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-[#E5EBE7]">
                  <span
                    className={`text-[16px] font-semibold tabular-nums ${
                      tx.tipo === 'receita' ? 'text-[#32815D]' : 'text-[#B94C4C]'
                    }`}
                  >
                    {tx.tipo === 'receita' ? '+' : '−'} {formatBRL(tx.valor)}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setViewingTx(tx)}
                      className="lumina-btn-secondary px-3 py-1.5 text-xs"
                    >
                      Visualizar
                    </button>
                    {isTesoureira && (
                      <button
                        type="button"
                        onClick={() => navigate(`/lancamentos/${tx.id}/editar`)}
                        className="lumina-btn-secondary px-3 py-1.5 text-xs"
                      >
                        Editar
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Transaction Detail Modal */}
      <Modal
        open={Boolean(viewingTx)}
        onClose={() => setViewingTx(null)}
        title="Detalhes do lançamento"
      >
        {viewingTx && (
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-[10px] bg-[#FAFBF9] border border-[#E5EBE7]">
              <div>
                <div className="text-xs text-[#718078]">
                  {viewingTx.tipo === 'receita' ? 'Receita registrada' : 'Despesa registrada'}
                </div>
                <div
                  className={`text-[22px] font-bold tabular-nums mt-0.5 ${
                    viewingTx.tipo === 'receita' ? 'text-[#1E5B50]' : 'text-[#202D29]'
                  }`}
                >
                  {formatBRL(viewingTx.valor)}
                </div>
              </div>
              <div className="flex flex-col items-end gap-1.5">
                <Badge variant={viewingTx.tipo}>
                  {viewingTx.tipo === 'receita' ? 'Receita' : 'Despesa'}
                </Badge>
                <PaymentBadge method={viewingTx.formaPagamento} />
              </div>
            </div>

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px]">
              <div className="p-3 rounded-[10px] border border-[#E5EBE7]">
                <dt className="text-xs text-[#718078]">Data</dt>
                <dd className="font-medium text-[#202D29] mt-0.5">{formatDateBR(viewingTx.data)}</dd>
              </div>
              <div className="p-3 rounded-[10px] border border-[#E5EBE7]">
                <dt className="text-xs text-[#718078]">Categoria</dt>
                <dd className="font-medium text-[#202D29] mt-0.5">{viewingTx.categoria}</dd>
              </div>
              <div className="p-3 rounded-[10px] border border-[#E5EBE7] sm:col-span-2">
                <dt className="text-xs text-[#718078]">Membro / Origem</dt>
                <dd className="font-medium text-[#202D29] mt-0.5">
                  {viewingTx.coletivo
                    ? 'Lançamento coletivo (sem membro individual)'
                    : getOriginLabel(viewingTx)}
                </dd>
              </div>
              <div className="p-3 rounded-[10px] border border-[#E5EBE7] sm:col-span-2">
                <dt className="text-xs text-[#718078]">Descrição</dt>
                <dd className="font-medium text-[#202D29] mt-0.5">{viewingTx.descricao}</dd>
              </div>
              <div className="p-3 rounded-[10px] border border-[#E5EBE7] sm:col-span-2">
                <dt className="text-xs text-[#718078]">Observações</dt>
                <dd className="text-[#202D29] mt-0.5">
                  {viewingTx.observacoes ? (
                    viewingTx.observacoes
                  ) : (
                    <span className="text-[#718078]">Sem observações adicionais</span>
                  )}
                </dd>
              </div>

              <div className="p-3 rounded-[10px] border border-[#E5EBE7] sm:col-span-2 flex items-center justify-between gap-2">
                <div>
                  <dt className="text-xs text-[#718078]">
                    Conferência no sistema oficial (PROMESSA MAIS)
                  </dt>
                  <dd className="mt-1">
                    {viewingTx.transferido ? (
                      <Badge variant="success">Transferido</Badge>
                    ) : (
                      <Badge variant="warning">Não transferido</Badge>
                    )}
                  </dd>
                </div>
                {isFechamento ? (
                  <button
                    type="button"
                    disabled={togglingId === viewingTx.id}
                    onClick={() => handleToggleTransfer(viewingTx)}
                    className="lumina-btn-secondary px-3 py-1.5 text-xs shrink-0"
                  >
                    {togglingId === viewingTx.id
                      ? 'Salvando...'
                      : viewingTx.transferido
                        ? 'Marcar pendente'
                        : 'Marcar transferido'}
                  </button>
                ) : (
                  <span className="text-xs text-[#718078]">Exclusivo do perfil Fechamento</span>
                )}
              </div>

              <div className="p-3 rounded-[10px] border border-[#E5EBE7] sm:col-span-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <dt className="text-xs text-[#718078]">Comprovante anexado</dt>
                  <dd className="font-medium text-[#202D29] mt-0.5 truncate">
                    {viewingTxReceipt ? viewingTxReceipt.nome : 'Nenhum arquivo vinculado'}
                  </dd>
                </div>
                {viewingTxReceipt && (
                  <button
                    type="button"
                    onClick={() => openReceiptModal(viewingTxReceipt)}
                    className="lumina-btn-secondary px-3 py-1.5 text-xs shrink-0"
                  >
                    Abrir arquivo
                  </button>
                )}
              </div>
            </dl>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-[#E5EBE7]">
              <button
                type="button"
                onClick={() => setViewingTx(null)}
                className="lumina-btn-secondary px-4 py-2"
              >
                Fechar
              </button>
              {isTesoureira && (
                <button
                  type="button"
                  onClick={() => {
                    const id = viewingTx.id;
                    setViewingTx(null);
                    navigate(`/lancamentos/${id}/editar`);
                  }}
                  className="lumina-btn-primary px-4 py-2 inline-flex items-center gap-1.5"
                >
                  <SquarePen className="w-4 h-4" strokeWidth={1.75} />
                  Editar lançamento
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Receipt Preview Modal */}
      <Modal
        open={Boolean(viewingReceipt)}
        onClose={() => setViewingReceipt(null)}
        title="Visualização do comprovante"
      >
        {viewingReceipt && (
          <div className="space-y-4">
            <div className="rounded-[12px] border border-[#E5EBE7] bg-[#FAFBF9] p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-[10px] bg-[#E3EEE8] text-[#1E5B50] flex items-center justify-center mx-auto">
                <FileText className="w-6 h-6" strokeWidth={1.75} />
              </div>
              <div>
                <div className="font-semibold text-[14px] text-[#202D29] break-all">
                  {viewingReceipt.nome}
                </div>
                <div className="text-xs text-[#718078] mt-1">
                  {viewingReceipt.tipoArquivo} • {viewingReceipt.tamanho} • Enviado em{' '}
                  {formatDateBR(viewingReceipt.data)}
                </div>
              </div>
              <div className="max-w-xs mx-auto bg-white border border-[#E5EBE7] rounded-[10px] p-4 text-left text-xs space-y-1.5 text-[#5C6B63]">
                <div className="font-semibold text-[#202D29] border-b border-[#E5EBE7] pb-1.5 mb-1.5">
                  Pré-visualização do documento
                </div>
                <div>
                  <span className="text-[#718078]">Instituição:</span> {user?.churchNome || 'Igreja'}
                </div>
                <div>
                  <span className="text-[#718078]">Autenticação:</span> 9F4A.8821.E03C.2026
                </div>
                {viewingTx && (
                  <div>
                    <span className="text-[#718078]">Valor conferido:</span>{' '}
                    <strong className="text-[#1E5B50]">{formatBRL(viewingTx.valor)}</strong>
                  </div>
                )}
              </div>
            </div>

            {isTesoureira && (
              <div className="p-3.5 rounded-[10px] border border-[#E5EBE7] space-y-2">
                <label
                  htmlFor="tx-link-receipt-select"
                  className="block text-xs font-medium text-[#5C6B63]"
                >
                  Vínculo com lançamento financeiro
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <select
                    id="tx-link-receipt-select"
                    value={receiptLinkChoice}
                    onChange={(e) => setReceiptLinkChoice(e.target.value)}
                    className="lumina-input py-2 text-[13px] flex-1"
                  >
                    <option value="">Sem vínculo definido</option>
                    {transactions.map((t) => (
                      <option key={t.id} value={t.id}>
                        {formatDateBR(t.data)} — {t.descricao} ({formatBRL(t.valor)})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleLinkReceipt}
                    className="lumina-btn-primary px-4 py-2 text-[13px] shrink-0"
                  >
                    Salvar vínculo
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E5EBE7]">
              <button
                type="button"
                onClick={() => setViewingReceipt(null)}
                className="lumina-btn-secondary px-4 py-2"
              >
                Fechar
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

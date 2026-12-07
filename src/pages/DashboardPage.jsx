import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  Calendar,
  Plus,
  ChevronRight,
} from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  MONTHS,
  calcDelta,
  formatBRL,
  formatDateBR,
  getGreeting,
  getMonthLabel,
  getPrevMonthId,
} from '../lib/format';
import { PaymentBadge } from '../components/ui/Badge';

export function DashboardPage({ selectedMonth, onSelectMonth }) {
  const { user, isTesoureira } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [membersMap, setMembersMap] = useState({});
  const [pendingCount, setPendingCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [hoveredMonth, setHoveredMonth] = useState(null);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const [dashRes, membersRes, txRes] = await Promise.all([
          api.getDashboard(selectedMonth),
          api.getMembers(),
          api.getTransactions({ month: selectedMonth, transferido: 'false' }).catch(() => ({
            transactions: [],
          })),
        ]);
        if (!active) return;
        const map = {};
        (membersRes.members || []).forEach((m) => {
          map[m.id] = m.nome;
        });
        setMembersMap(map);
        setData(dashRes);
        setPendingCount((txRes.transactions || []).length);
      } catch (err) {
        if (active) showToast(err.message || 'Erro ao carregar visão geral.', 'error');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [selectedMonth, showToast]);

  const summary = data?.summary || { receitas: 0, despesas: 0, saldo: 0 };
  const prevSummary = data?.previousSummary || null;
  const prevId = getPrevMonthId(selectedMonth);
  const dRec = prevSummary ? calcDelta(summary.receitas, prevSummary.receitas) : null;
  const dDesp = prevSummary ? calcDelta(summary.despesas, prevSummary.despesas) : null;
  const dSaldo = prevSummary ? calcDelta(summary.saldo, prevSummary.saldo) : null;
  const prevMonthShort = prevId ? getMonthLabel(prevId).split(' ')[0].toLowerCase() : 'mês anterior';

  const chartData = data?.sixMonths || MONTHS.map((m) => ({ ...m, receitas: 0, despesas: 0 }));
  const maxVal = Math.max(...chartData.map((d) => Math.max(d.receitas || 0, d.despesas || 0)), 1000);
  const chartCeiling = Math.ceil(maxVal / 2000) * 2000;
  const svgW = 620;
  const svgH = 220;
  const padL = 56;
  const padR = 16;
  const padT = 16;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const groupW = plotW / Math.max(chartData.length, 1);

  const catRows = data?.categories || [];
  const recent = data?.recent || [];

  const hoveredItem = hoveredMonth ? chartData.find((d) => d.id === hoveredMonth) : null;

  return (
    <div className="space-y-6">
      {/* Greeting & Period Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-[13px] text-[#5C6B63]">
            {getGreeting()}, {user?.nome}
          </p>
          <h2 className="text-[20px] font-semibold text-[#202D29] tracking-tight mt-0.5">
            Mês de referência:{' '}
            <span className="text-[#1E5B50]">{getMonthLabel(selectedMonth)}</span>
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 bg-white border border-[#E5EBE7] rounded-[10px] px-3 py-1.5">
            <Calendar className="w-4 h-4 text-[#718078]" strokeWidth={1.75} />
            <label htmlFor="dash-month-select" className="sr-only">
              Selecionar período
            </label>
            <select
              id="dash-month-select"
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

          {isTesoureira && (
            <button
              type="button"
              onClick={() => navigate('/lancamentos/novo')}
              className="lumina-btn-primary inline-flex items-center gap-2 px-4 py-2 lumina-focus"
            >
              <Plus className="w-4 h-4" strokeWidth={2} />
              <span>Novo lançamento</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Receitas */}
        <div className="lumina-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#5C6B63]">Receitas do período</span>
            <span className="w-8 h-8 rounded-[8px] bg-[#E3EEE8] text-[#1E5B50] flex items-center justify-center">
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-3 text-[26px] font-semibold text-[#202D29] tracking-tight tabular-nums">
            {loading ? '—' : formatBRL(summary.receitas)}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs">
            {dRec ? (
              <>
                <span className={`font-medium ${dRec.pct >= 0 ? 'text-[#32815D]' : 'text-[#B94C4C]'}`}>
                  {dRec.label}
                </span>
                <span className="text-[#718078]">vs. {prevMonthShort}</span>
              </>
            ) : (
              <span className="text-[#718078]">Sem período anterior para comparar</span>
            )}
          </div>
        </div>

        {/* Despesas */}
        <div className="lumina-card p-5">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-medium text-[#5C6B63]">Despesas do período</span>
            <span className="w-8 h-8 rounded-[8px] bg-[#E5F0F3] text-[#15566A] flex items-center justify-center">
              <ArrowDownRight className="w-4 h-4" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-3 text-[26px] font-semibold text-[#202D29] tracking-tight tabular-nums">
            {loading ? '—' : formatBRL(summary.despesas)}
          </div>
          <div className="mt-2 flex items-center gap-2 text-xs">
            {dDesp ? (
              <>
                <span className={`font-medium ${dDesp.pct <= 0 ? 'text-[#32815D]' : 'text-[#B7791F]'}`}>
                  {dDesp.label}
                </span>
                <span className="text-[#718078]">vs. {prevMonthShort}</span>
              </>
            ) : (
              <span className="text-[#718078]">Sem período anterior para comparar</span>
            )}
          </div>
        </div>

        {/* Saldo líquido */}
        <div className="lumina-card p-5 border-[#1E5B50]/30 bg-[#FAFBF9] relative overflow-hidden">
          <div className="absolute inset-y-0 left-0 w-1 bg-[#1E5B50]" />
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-[#17483F]">Saldo líquido</span>
            <span className="w-8 h-8 rounded-[8px] bg-[#1E5B50] text-white flex items-center justify-center">
              <Wallet className="w-4 h-4" strokeWidth={1.75} />
            </span>
          </div>
          <div className="mt-3 text-[28px] font-bold text-[#17483F] tracking-tight tabular-nums">
            {loading ? '—' : formatBRL(summary.saldo)}
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-xs">
            <div>
              {dSaldo ? (
                <>
                  <span className={`font-medium ${dSaldo.pct >= 0 ? 'text-[#32815D]' : 'text-[#B94C4C]'}`}>
                    {dSaldo.label}
                  </span>{' '}
                  <span className="text-[#718078]">vs. mês anterior</span>
                </>
              ) : (
                <span className="text-[#718078]">Receitas − Despesas</span>
              )}
            </div>
            {pendingCount > 0 && (
              <button
                type="button"
                onClick={() => navigate('/conciliacao')}
                className="text-[#15566A] hover:underline font-medium lumina-focus rounded"
              >
                {pendingCount} pendente(s)
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Chart + Category Distribution */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* 6-month Cash Flow Chart */}
        <div className="lumina-card p-5 xl:col-span-7 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
            <div>
              <h3 className="text-[15px] font-semibold text-[#202D29]">
                Fluxo financeiro dos últimos 6 meses
              </h3>
              <p className="text-xs text-[#718078] mt-0.5">
                Clique em um mês no gráfico para alternar a referência
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-[#5C6B63]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[#1E5B50]" />
                Receitas
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-[3px] bg-[#15566A]" />
                Despesas
              </span>
            </div>
          </div>

          <div className="min-h-[24px] mb-1 text-xs text-[#5C6B63] tabular-nums">
            {hoveredItem ? (
              <span>
                <strong className="text-[#202D29]">{hoveredItem.label}:</strong> Receitas{' '}
                <span className="text-[#1E5B50] font-semibold">{formatBRL(hoveredItem.receitas)}</span>{' '}
                • Despesas{' '}
                <span className="text-[#B94C4C] font-semibold">{formatBRL(hoveredItem.despesas)}</span>
              </span>
            ) : (
              <span className="text-[#718078]">
                Passe o cursor sobre as barras para inspecionar os valores de cada mês.
              </span>
            )}
          </div>

          <div className="w-full overflow-x-auto flex-1 flex items-center">
            <svg
              viewBox={`0 0 ${svgW} ${svgH}`}
              className="w-full min-w-[460px] h-auto"
              role="img"
              aria-label="Gráfico de receitas e despesas dos últimos seis meses"
            >
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padT + plotH - ratio * plotH;
                const val = Math.round(chartCeiling * ratio);
                const label = val === 0 ? 'R$ 0' : `R$ ${(val / 1000).toFixed(0)}k`;
                return (
                  <g key={ratio}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={svgW - padR}
                      y2={y}
                      stroke="#E5EBE7"
                      strokeDasharray={ratio === 0 ? '0' : '4 4'}
                    />
                    <text x={padL - 8} y={y + 4} textAnchor="end" fill="#718078" fontSize="12">
                      {label}
                    </text>
                  </g>
                );
              })}

              {chartData.map((d, idx) => {
                const cx = padL + idx * groupW + groupW / 2;
                const barW = 18;
                const gap = 5;
                const hRec = (d.receitas / chartCeiling) * plotH;
                const hDesp = (d.despesas / chartCeiling) * plotH;
                const isCurrent = d.id === selectedMonth;
                return (
                  <g
                    key={d.id}
                    className="cursor-pointer"
                    onClick={() => onSelectMonth(d.id)}
                    onMouseEnter={() => setHoveredMonth(d.id)}
                    onMouseLeave={() => setHoveredMonth(null)}
                  >
                    {isCurrent && (
                      <rect
                        x={cx - 28}
                        y={padT}
                        width="56"
                        height={plotH}
                        rx="8"
                        fill="#E3EEE8"
                        opacity="0.5"
                      />
                    )}
                    <rect
                      x={cx - barW - gap / 2}
                      y={padT + plotH - hRec}
                      width={barW}
                      height={Math.max(hRec, 2)}
                      rx="4"
                      fill="#1E5B50"
                    >
                      <title>{`${d.label} — Receitas: ${formatBRL(d.receitas)}`}</title>
                    </rect>
                    <rect
                      x={cx + gap / 2}
                      y={padT + plotH - hDesp}
                      width={barW}
                      height={Math.max(hDesp, 2)}
                      rx="4"
                      fill="#15566A"
                    >
                      <title>{`${d.label} — Despesas: ${formatBRL(d.despesas)}`}</title>
                    </rect>
                    <text
                      x={cx}
                      y={svgH - 10}
                      textAnchor="middle"
                      fill={isCurrent ? '#17483F' : '#5C6B63'}
                      fontWeight={isCurrent ? '600' : '400'}
                      fontSize="12"
                    >
                      {d.short}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        {/* Category Distribution */}
        <div className="lumina-card p-5 xl:col-span-5 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-[15px] font-semibold text-[#202D29]">Distribuição por categoria</h3>
              <p className="text-xs text-[#718078] mt-0.5">{getMonthLabel(selectedMonth)}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/relatorios')}
              className="text-xs font-medium text-[#1E5B50] hover:underline lumina-focus rounded"
            >
              Ver relatório
            </button>
          </div>

          <div className="space-y-3.5 flex-1">
            {catRows.map((c) => (
              <div key={`${c.tipo}-${c.categoria}`}>
                <div className="flex items-center justify-between text-[13px] mb-1.5">
                  <span className="flex items-center gap-2 font-medium text-[#202D29]">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        c.tipo === 'receita' ? 'bg-[#1E5B50]' : 'bg-[#15566A]'
                      }`}
                    />
                    {c.categoria}
                    <span className="text-xs font-normal text-[#718078]">
                      ({c.tipo === 'receita' ? 'Receita' : 'Despesa'})
                    </span>
                  </span>
                  <span className="tabular-nums font-medium text-[#202D29]">
                    {formatBRL(c.valor)}{' '}
                    <span className="text-xs text-[#718078] font-normal">({c.pct}%)</span>
                  </span>
                </div>
                <div className="h-2 rounded-full bg-[#F2F5F3] overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      c.tipo === 'receita' ? 'bg-[#1E5B50]' : 'bg-[#15566A]'
                    }`}
                    style={{ width: `${Math.max(c.pct, 4)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="lumina-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-[#E5EBE7]">
          <div>
            <h3 className="text-[15px] font-semibold text-[#202D29]">Lançamentos recentes</h3>
            <p className="text-xs text-[#718078] mt-0.5">
              Últimas movimentações registradas em {getMonthLabel(selectedMonth)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/lancamentos')}
            className="lumina-btn-secondary px-3 py-1.5 text-[13px] inline-flex items-center gap-1.5 lumina-focus"
          >
            <span>Ver todos</span>
            <ChevronRight className="w-4 h-4" strokeWidth={1.75} />
          </button>
        </div>

        {recent.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-sm font-medium text-[#202D29]">
              Nenhum lançamento detalhado neste mês histórico
            </p>
            <p className="text-xs text-[#718078] mt-1">
              Os totais consolidados acima permanecem preservados para comparação.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#E5EBE7]">
            {recent.map((tx) => {
              const memberName = tx.coletivo
                ? 'Lançamento coletivo'
                : membersMap[tx.membroId] || 'Membro não identificado';
              return (
                <div
                  key={tx.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 hover:bg-[#FAFBF9] transition-colors"
                >
                  <div className="flex items-start sm:items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-[10px] flex items-center justify-center shrink-0 ${
                        tx.tipo === 'receita'
                          ? 'bg-[#E3EEE8] text-[#1E5B50]'
                          : 'bg-[#E5F0F3] text-[#15566A]'
                      }`}
                    >
                      {tx.tipo === 'receita' ? (
                        <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
                      ) : (
                        <ArrowDownRight className="w-4 h-4" strokeWidth={1.75} />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-[14px] font-medium text-[#202D29] truncate">
                        {tx.descricao}
                      </div>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#718078] mt-0.5">
                        <span>{formatDateBR(tx.data)}</span>
                        <span>•</span>
                        <span>{tx.categoria}</span>
                        <span>•</span>
                        <span>{memberName}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-3 pl-12 sm:pl-0">
                    <PaymentBadge method={tx.formaPagamento} />
                    <span
                      className={`text-[14px] font-semibold tabular-nums ${
                        tx.tipo === 'receita' ? 'text-[#32815D]' : 'text-[#B94C4C]'
                      }`}
                    >
                      {tx.tipo === 'receita' ? '+' : '−'} {formatBRL(tx.valor)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, Eye, Pencil } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatBRL, formatDateBR, getInitials } from '../lib/format';
import { Badge } from '../components/ui/Badge';
import { Modal } from '../components/ui/Modal';

export function MembersPage() {
  const { isTesoureira } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('todos');
  const [members, setMembers] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [initialLoaded, setInitialLoaded] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [viewingMember, setViewingMember] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [formNome, setFormNome] = useState('');
  const [formTel, setFormTel] = useState('');
  const [formAtivo, setFormAtivo] = useState(true);
  const [formObs, setFormObs] = useState('');
  const [saving, setSaving] = useState(false);

  const loadMembers = useCallback(async () => {
    setLoading(true);
    try {
      const [mRes] = await Promise.all([
        api.getMembers({
          q: debouncedSearch.trim() || undefined,
          status: statusFilter !== 'todos' ? statusFilter : undefined,
        }),
      ]);
      setMembers(mRes.members || []);
      setTotalCount(mRes.total ?? (mRes.members || []).length);
      setActiveCount(
        mRes.activeCount ?? (mRes.members || []).filter((m) => m.ativo).length
      );
    } catch (err) {
      showToast(err.message || 'Erro ao carregar membros.', 'error');
    } finally {
      setLoading(false);
      setInitialLoaded(true);
    }
  }, [debouncedSearch, statusFilter, showToast]);

  useEffect(() => {
    loadMembers();
  }, [loadMembers]);

  // Lançamentos servem apenas para o histórico exibido; carregam uma única vez
  useEffect(() => {
    let active = true;
    api
      .getTransactions()
      .then((txRes) => {
        if (active) setTransactions(txRes.transactions || []);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  // Debounce da busca para não recarregar a lista a cada tecla
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 250);
    return () => clearTimeout(timer);
  }, [search]);

  const openMemberForm = (member = null) => {
    if (!isTesoureira) return;
    setEditingMember(member);
    setFormNome(member ? member.nome : '');
    setFormTel(member ? member.telefone || '' : '');
    setFormAtivo(member ? Boolean(member.ativo) : true);
    setFormObs(member ? member.obs || '' : '');
    setFormOpen(true);
  };

  const handleSaveMember = async (e) => {
    e.preventDefault();
    if (!formNome.trim()) return;
    setSaving(true);
    try {
      const payload = {
        nome: formNome.trim(),
        telefone: formTel.trim(),
        ativo: formAtivo,
        obs: formObs.trim(),
      };
      if (editingMember) {
        await api.updateMember(editingMember.id, payload);
        showToast('Cadastro do membro atualizado.', 'success');
      } else {
        await api.createMember(payload);
        showToast(`Membro "${payload.nome}" cadastrado com sucesso.`, 'success');
      }
      setFormOpen(false);
      await loadMembers();
    } catch (err) {
      showToast(err.message || 'Não foi possível salvar o membro.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const memberTxs = viewingMember
    ? transactions.filter((t) => t.membroId === viewingMember.id)
    : [];
  const memberTotal = memberTxs.reduce((s, t) => s + t.valor, 0);

  return (
    <div className="space-y-5">
      {/* Header & Counter */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[10px] bg-white border border-[#E5EBE7] text-[13px] font-medium text-[#202D29] tabular-nums">
            <span className="w-2 h-2 rounded-full bg-[#1E5B50]" />
            {totalCount} membros cadastrados{' '}
            <span className="text-[#718078] font-normal">({activeCount} ativos)</span>
          </span>
        </div>

        {isTesoureira && (
          <button
            type="button"
            onClick={() => openMemberForm(null)}
            className="lumina-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 lumina-focus"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            <span>Novo membro</span>
          </button>
        )}
      </div>

      {/* Search & Filter */}
      <div className="lumina-card p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#718078] absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={1.75}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar membro por nome ou telefone..."
            className="lumina-input pl-9 py-2"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="lumina-input sm:w-44 py-2"
          aria-label="Filtrar situação do membro"
        >
          <option value="todos">Todos</option>
          <option value="ativos">Somente ativos</option>
          <option value="inativos">Inativos</option>
        </select>
      </div>

      {/* Members List */}
      {loading && !initialLoaded ? (
        <div className="lumina-card p-10 text-center text-[13px] text-[#718078]">
          Carregando membros...
        </div>
      ) : members.length === 0 ? (
        <div className="lumina-card p-10 text-center">
          <h3 className="text-[15px] font-semibold text-[#202D29]">Nenhum membro encontrado</h3>
          <p className="text-[13px] text-[#718078] mt-1">
            Tente outro nome na busca ou cadastre um novo membro.
          </p>
        </div>
      ) : (
        <div className="lumina-card overflow-hidden">
          <div className="divide-y divide-[#E5EBE7]">
            {members.map((m) => {
              const lastTx = transactions.find((t) => t.membroId === m.id);
              return (
                <div
                  key={m.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[#FAFBF9] transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#E3EEE8] text-[#1E5B50] font-semibold text-[13px] flex items-center justify-center shrink-0">
                      {getInitials(m.nome)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[14px] font-medium text-[#202D29] truncate">
                          {m.nome}
                        </span>
                        <Badge variant={m.ativo ? 'success' : 'neutral'}>
                          {m.ativo ? 'Ativo' : 'Inativo'}
                        </Badge>
                      </div>
                      <div className="text-xs text-[#718078] mt-0.5 flex flex-wrap gap-x-2">
                        <span>{m.telefone || 'Sem telefone'}</span>
                        <span>•</span>
                        <span>
                          {lastTx
                            ? `Último registro: ${formatDateBR(lastTx.data)}`
                            : 'Sem lançamentos recentes'}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pl-[54px] sm:pl-0">
                    <button
                      type="button"
                      onClick={() => setViewingMember(m)}
                      className="lumina-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                      Visualizar
                    </button>
                    {isTesoureira && (
                      <button
                        type="button"
                        onClick={() => openMemberForm(m)}
                        className="lumina-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5"
                      >
                        <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                        Editar
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* View Member History Modal */}
      <Modal
        open={Boolean(viewingMember)}
        onClose={() => setViewingMember(null)}
        title={viewingMember?.nome || 'Membro'}
      >
        {viewingMember && (
          <div className="space-y-4">
            <div className="flex items-center gap-3.5 p-3.5 rounded-[10px] bg-[#FAFBF9] border border-[#E5EBE7]">
              <div className="w-11 h-11 rounded-full bg-[#E3EEE8] text-[#1E5B50] font-semibold flex items-center justify-center text-sm">
                {getInitials(viewingMember.nome)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-[#202D29]">{viewingMember.nome}</div>
                <div className="text-xs text-[#718078]">
                  {viewingMember.telefone || 'Telefone não informado'} • Desde{' '}
                  {formatDateBR(viewingMember.desde)}
                </div>
              </div>
              <Badge variant={viewingMember.ativo ? 'success' : 'neutral'}>
                {viewingMember.ativo ? 'Ativo' : 'Inativo'}
              </Badge>
            </div>

            {viewingMember.obs && (
              <p className="text-[13px] text-[#5C6B63] px-1">{viewingMember.obs}</p>
            )}

            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="text-[13px] font-semibold text-[#202D29]">Contribuições recentes</h4>
                <span className="text-xs text-[#5C6B63] tabular-nums">
                  Total: <strong>{formatBRL(memberTotal)}</strong>
                </span>
              </div>
              {memberTxs.length === 0 ? (
                <p className="text-xs text-[#718078] p-3 border border-[#E5EBE7] rounded-[10px]">
                  Nenhuma contribuição registrada até o momento.
                </p>
              ) : (
                <div className="divide-y divide-[#E5EBE7] border border-[#E5EBE7] rounded-[10px] overflow-hidden">
                  {memberTxs.map((t) => (
                    <div
                      key={t.id}
                      className="px-3.5 py-2.5 flex items-center justify-between text-[13px]"
                    >
                      <div>
                        <div className="font-medium text-[#202D29]">{t.categoria}</div>
                        <div className="text-xs text-[#718078]">
                          {formatDateBR(t.data)} • {t.formaPagamento}
                        </div>
                      </div>
                      <span className="font-semibold text-[#32815D] tabular-nums">
                        {formatBRL(t.valor)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2.5 pt-2 border-t border-[#E5EBE7]">
              <button
                type="button"
                onClick={() => setViewingMember(null)}
                className="lumina-btn-secondary px-4 py-2"
              >
                Fechar
              </button>
              {isTesoureira && (
                <button
                  type="button"
                  onClick={() => {
                    const m = viewingMember;
                    setViewingMember(null);
                    openMemberForm(m);
                  }}
                  className="lumina-btn-primary px-4 py-2 inline-flex items-center gap-1.5"
                >
                  <Pencil className="w-4 h-4" strokeWidth={1.75} />
                  Editar
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Create / Edit Member Modal */}
      <Modal
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingMember ? 'Editar membro' : 'Cadastrar novo membro'}
      >
        <form onSubmit={handleSaveMember} className="space-y-4">
          <div>
            <label htmlFor="m-nome" className="block text-[13px] font-medium text-[#202D29] mb-1.5">
              Nome completo
            </label>
            <input
              id="m-nome"
              required
              value={formNome}
              onChange={(e) => setFormNome(e.target.value)}
              placeholder="Ex.: Fernanda Ribeiro"
              className="lumina-input"
            />
          </div>
          <div>
            <label htmlFor="m-tel" className="block text-[13px] font-medium text-[#202D29] mb-1.5">
              Telefone / WhatsApp <span className="text-[#718078] font-normal">(opcional)</span>
            </label>
            <input
              id="m-tel"
              value={formTel}
              onChange={(e) => setFormTel(e.target.value)}
              placeholder="(11) 99999-0000"
              className="lumina-input"
            />
          </div>
          <div>
            <label htmlFor="m-ativo" className="block text-[13px] font-medium text-[#202D29] mb-1.5">
              Situação
            </label>
            <select
              id="m-ativo"
              value={formAtivo ? 'true' : 'false'}
              onChange={(e) => setFormAtivo(e.target.value === 'true')}
              className="lumina-input"
            >
              <option value="true">Ativo</option>
              <option value="false">Inativo</option>
            </select>
          </div>
          <div>
            <label htmlFor="m-obs" className="block text-[13px] font-medium text-[#202D29] mb-1.5">
              Observação <span className="text-[#718078] font-normal">(opcional)</span>
            </label>
            <input
              id="m-obs"
              value={formObs}
              onChange={(e) => setFormObs(e.target.value)}
              placeholder="Informação breve para evitar confusão de nomes"
              className="lumina-input"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2 border-t border-[#E5EBE7]">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="lumina-btn-secondary px-4 py-2"
            >
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="lumina-btn-primary px-5 py-2">
              {saving
                ? 'Salvando...'
                : editingMember
                  ? 'Salvar alterações'
                  : 'Cadastrar membro'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

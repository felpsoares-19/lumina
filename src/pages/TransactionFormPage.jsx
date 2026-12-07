import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Upload,
  UsersRound,
} from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  CATEGORIES_BY_TYPE,
  MONTHS,
  PAYMENT_METHODS,
  formatBRL,
  formatCurrencyValue,
  formatDateBR,
  formatFileSize,
  maskCurrencyInput,
  parseCurrencyInput,
  readFileAsBase64,
} from '../lib/format';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';

export function TransactionFormPage({ selectedMonth, onSelectMonth }) {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { isTesoureira } = useAuth();
  const { showToast } = useToast();

  const [members, setMembers] = useState([]);
  const [loadingInit, setLoadingInit] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [tipo, setTipo] = useState('receita');
  const [coletivo, setColetivo] = useState(false);
  const [membroId, setMembroId] = useState('');
  const [categoria, setCategoria] = useState('Dízimo');
  const [valorStr, setValorStr] = useState('');
  const [data, setData] = useState('2026-12-05');
  const [formaPagamento, setFormaPagamento] = useState('PIX');
  const [descricao, setDescricao] = useState('');
  const [observacoes, setObservacoes] = useState('');
  const [existingReceiptId, setExistingReceiptId] = useState(null);
  const [receiptFile, setReceiptFile] = useState(null);
  const [receiptPreviewName, setReceiptPreviewName] = useState('');

  const [errors, setErrors] = useState({});
  const [duplicateInfo, setDuplicateInfo] = useState(null);
  const [confirmDuplicate, setConfirmDuplicate] = useState(false);

  // Quick Member Modal
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [newMemberNome, setNewMemberNome] = useState('');
  const [newMemberTel, setNewMemberTel] = useState('');
  const [newMemberObs, setNewMemberObs] = useState('');
  const [newMemberAtivo, setNewMemberAtivo] = useState(true);
  const [savingMember, setSavingMember] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoadingInit(true);
      try {
        const [membersRes, txRes] = await Promise.all([
          api.getMembers(),
          isEditing ? api.getTransactions() : Promise.resolve({ transactions: [] }),
        ]);
        if (!active) return;
        const list = membersRes.members || [];
        setMembers(list);

        if (isEditing) {
          const found = (txRes.transactions || []).find((t) => t.id === id);
          if (!found) {
            showToast('Lançamento não encontrado.', 'error');
            navigate('/lancamentos');
            return;
          }
          setTipo(found.tipo);
          setColetivo(Boolean(found.coletivo || !found.membroId));
          setMembroId(found.membroId || '');
          setCategoria(found.categoria);
          setValorStr(formatCurrencyValue(found.valor));
          setData(found.data);
          setFormaPagamento(found.formaPagamento || 'PIX');
          setDescricao(found.descricao || '');
          setObservacoes(found.observacoes || '');
          setExistingReceiptId(found.comprovanteId || null);
          // Na referência, edição nunca é bloqueada pelo aviso de duplicado
          setConfirmDuplicate(true);
          if (found.comprovanteId) {
            const recRes = await api.getReceipts().catch(() => ({ receipts: [] }));
            const foundRec = (recRes.receipts || []).find((r) => r.id === found.comprovanteId);
            if (foundRec && active) setReceiptPreviewName(foundRec.nome);
          }
        } else {
          const firstActive = list.find((m) => m.ativo);
          if (firstActive) setMembroId(firstActive.id);
        }
      } catch (err) {
        if (active) showToast(err.message || 'Erro ao carregar formulário.', 'error');
      } finally {
        if (active) setLoadingInit(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, isEditing, navigate, showToast]);

  if (!isTesoureira) {
    return (
      <div className="max-w-2xl mx-auto space-y-4">
        <Alert
          type="warning"
          title="Permissão restrita ao perfil Tesoureira"
          description="O perfil Fechamento consulta os registros e realiza a conferência para o PROMESSA MAIS, sem criar ou editar lançamentos."
        />
        <button
          type="button"
          onClick={() => navigate('/lancamentos')}
          className="lumina-btn-secondary px-4 py-2"
        >
          Voltar para Lançamentos
        </button>
      </div>
    );
  }

  const cats = CATEGORIES_BY_TYPE[tipo] || CATEGORIES_BY_TYPE.receita;
  const parsedVal = parseCurrencyInput(valorStr);
  const isAtypicalHigh = !isNaN(parsedVal) && parsedVal >= 5000;
  const isOutsideMonth = Boolean(data && selectedMonth && !data.startsWith(selectedMonth));

  const handleTypeSwitch = (nextType) => {
    setTipo(nextType);
    setCategoria(CATEGORIES_BY_TYPE[nextType][0]);
    setErrors({});
    setDuplicateInfo(null);
    setConfirmDuplicate(false);
  };

  const handleQuickMemberSubmit = async (e) => {
    e.preventDefault();
    if (!newMemberNome.trim()) return;
    setSavingMember(true);
    try {
      const res = await api.createMember({
        nome: newMemberNome.trim(),
        telefone: newMemberTel.trim(),
        ativo: newMemberAtivo,
        obs: newMemberObs.trim(),
      });
      const created = res.member;
      setMembers((prev) => [created, ...prev]);
      if (created.ativo) {
        setMembroId(created.id);
        setColetivo(false);
      }
      setErrors((prev) => ({ ...prev, membroId: undefined }));
      setMemberModalOpen(false);
      setNewMemberNome('');
      setNewMemberTel('');
      setNewMemberObs('');
      setNewMemberAtivo(true);
      showToast(`Membro "${created.nome}" cadastrado com sucesso.`, 'success');
    } catch (err) {
      showToast(err.message || 'Erro ao cadastrar membro.', 'error');
    } finally {
      setSavingMember(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    const val = parseCurrencyInput(valorStr);

    if (isNaN(val) || val <= 0) {
      nextErrors.valorStr = 'Informe um valor maior que R$ 0,00.';
    }
    if (!data) {
      nextErrors.data = 'Selecione a data do lançamento.';
    }
    if (tipo === 'receita' && !coletivo && !membroId) {
      nextErrors.membroId = 'Selecione um membro ou ative a opção de lançamento coletivo.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      showToast('Revise os campos destacados antes de salvar.', 'error');
      return;
    }

    const memberObj = coletivo ? null : members.find((m) => m.id === membroId);
    const resolvedDesc =
      descricao.trim() ||
      (tipo === 'receita'
        ? coletivo
          ? `${categoria} coletiva`
          : `${categoria} — ${memberObj ? memberObj.nome : ''}`
        : `${categoria}${observacoes.trim() ? ' — ' + observacoes.trim().slice(0, 36) : ''}`);

    const payload = {
      tipo,
      coletivo: tipo === 'despesa' ? true : coletivo,
      membroId: tipo === 'receita' && !coletivo ? membroId : null,
      categoria,
      valor: val,
      data,
      formaPagamento,
      descricao: resolvedDesc,
      observacoes: observacoes.trim(),
      comprovanteId: existingReceiptId,
      confirmDuplicate,
    };

    setSubmitting(true);
    try {
      const res = isEditing
        ? await api.updateTransaction(id, payload)
        : await api.createTransaction(payload);

      const savedTx = res.transaction;

      if (receiptFile && savedTx?.id) {
        try {
          const contentBase64 = await readFileAsBase64(receiptFile);
          await api.createReceipt({
            nome: receiptFile.name,
            data,
            tipoArquivo: receiptFile.name.toLowerCase().endsWith('.pdf') ? 'PDF' : 'Imagem',
            tamanho: formatFileSize(receiptFile.size),
            contentBase64,
            lancamentoId: savedTx.id,
          });
        } catch (uploadErr) {
          showToast(
            `Lançamento salvo, mas houve falha ao enviar o comprovante: ${uploadErr.message}`,
            'warning'
          );
        }
      }

      if (res.alerts?.length > 0) {
        showToast(res.alerts[0].message, 'warning');
      } else {
        showToast(
          isEditing ? 'Lançamento atualizado com sucesso.' : 'Lançamento salvo com sucesso.',
          'success'
        );
      }

      const savedMonth = data.slice(0, 7);
      if (MONTHS.some((m) => m.id === savedMonth)) {
        onSelectMonth(savedMonth);
      }
      navigate('/lancamentos');
    } catch (err) {
      if (err instanceof ApiError && err.status === 409 && err.code === 'POSSIBLE_DUPLICATE') {
        setDuplicateInfo(err.data.duplicate || { valor: val, data, descricao: resolvedDesc });
        setConfirmDuplicate(true);
        showToast(
          'Encontramos um lançamento parecido nesta data. Confira o aviso antes de confirmar.',
          'warning'
        );
      } else {
        if (err.data?.errors) {
          setErrors(err.data.errors);
        }
        showToast(err.message || 'Não foi possível salvar o lançamento.', 'error');
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingInit) {
    return (
      <div className="max-w-2xl mx-auto lumina-card p-8 text-center text-[13px] text-[#718078]">
        Carregando formulário...
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-[18px] font-semibold text-[#202D29]">
            {isEditing ? 'Editar lançamento' : 'Registrar novo lançamento'}
          </h2>
          <p className="text-[13px] text-[#5C6B63] mt-0.5">
            Preencha apenas o essencial. Os totais do mês são atualizados automaticamente.
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/lancamentos')}
          className="lumina-btn-ghost px-3 py-2 text-[13px]"
        >
          Voltar
        </button>
      </div>

      <form onSubmit={handleSubmit} className="lumina-card p-5 sm:p-6 space-y-5">
        {/* 1. Tipo: Receita / Despesa */}
        <div>
          <label className="block text-[13px] font-medium text-[#202D29] mb-2">
            Tipo de movimentação
          </label>
          <div className="grid grid-cols-2 gap-2.5 p-1 bg-[#F6F8F6] border border-[#E5EBE7] rounded-[12px]">
            <button
              type="button"
              onClick={() => handleTypeSwitch('receita')}
              className={`py-2.5 px-4 rounded-[9px] text-[14px] font-medium flex items-center justify-center gap-2 transition-all lumina-focus ${
                tipo === 'receita'
                  ? 'bg-[#1E5B50] text-white shadow-xs'
                  : 'text-[#5C6B63] hover:text-[#202D29]'
              }`}
            >
              <ArrowUpRight className="w-4 h-4" strokeWidth={1.75} />
              <span>Receita (Entrada)</span>
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('despesa')}
              className={`py-2.5 px-4 rounded-[9px] text-[14px] font-medium flex items-center justify-center gap-2 transition-all lumina-focus ${
                tipo === 'despesa'
                  ? 'bg-[#15566A] text-white shadow-xs'
                  : 'text-[#5C6B63] hover:text-[#202D29]'
              }`}
            >
              <ArrowDownRight className="w-4 h-4" strokeWidth={1.75} />
              <span>Despesa (Saída)</span>
            </button>
          </div>
        </div>

        {/* 2. Membro ou Entrada Coletiva */}
        {tipo === 'receita' && (
          <div className="space-y-3 p-4 rounded-[10px] bg-[#FAFBF9] border border-[#E5EBE7]">
            <div className="flex items-center justify-between gap-3">
              <div>
                <div className="text-[14px] font-medium text-[#202D29]">
                  Entrada coletiva (ex.: ofertório do culto)
                </div>
                <div className="text-xs text-[#718078]">
                  Ative quando o valor não pertence a um único membro.
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={coletivo}
                onClick={() => {
                  const next = !coletivo;
                  setColetivo(next);
                  if (next && categoria === 'Dízimo') {
                    setCategoria('Oferta');
                  }
                  setErrors((prev) => ({ ...prev, membroId: undefined }));
                  setDuplicateInfo(null);
                  setConfirmDuplicate(false);
                }}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors lumina-focus ${
                  coletivo ? 'bg-[#1E5B50]' : 'bg-[#D2DDD7]'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                    coletivo ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {!coletivo ? (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="tx-membro" className="text-[13px] font-medium text-[#202D29]">
                    Membro
                  </label>
                  <button
                    type="button"
                    onClick={() => setMemberModalOpen(true)}
                    className="text-xs font-medium text-[#1E5B50] hover:underline lumina-focus rounded"
                  >
                    + Cadastrar novo membro
                  </button>
                </div>
                <select
                  id="tx-membro"
                  value={membroId}
                  onChange={(e) => {
                    setMembroId(e.target.value);
                    setErrors((prev) => ({ ...prev, membroId: undefined }));
                    setDuplicateInfo(null);
                    setConfirmDuplicate(false);
                  }}
                  className={`lumina-input ${errors.membroId ? 'lumina-input-error' : ''}`}
                >
                  <option value="">Selecione o membro...</option>
                  {members
                    .filter((m) => m.ativo || m.id === membroId)
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.nome}
                        {!m.ativo ? ' (Inativo)' : ''}
                      </option>
                    ))}
                </select>
                {errors.membroId && (
                  <p className="text-xs text-[#B94C4C] mt-1">{errors.membroId}</p>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2 text-xs text-[#1E5B50] font-medium">
                <UsersRound className="w-4 h-4" strokeWidth={1.75} />
                <span>Este lançamento será registrado como entrada coletiva da congregação.</span>
              </div>
            )}
          </div>
        )}

        {/* 3. Categoria */}
        <div>
          <label className="block text-[13px] font-medium text-[#202D29] mb-2">Categoria</label>
          <div className="flex flex-wrap gap-2">
            {cats.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoria(cat)}
                className={`px-3.5 py-2 rounded-[10px] text-[13px] font-medium border transition-colors lumina-focus ${
                  categoria === cat
                    ? 'bg-[#E3EEE8] border-[#1E5B50] text-[#17483F]'
                    : 'bg-white border-[#D2DDD7] text-[#5C6B63] hover:border-[#9EB3A8]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* 4. Valor e Data */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="tx-valor" className="block text-[13px] font-medium text-[#202D29] mb-1.5">
              Valor
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[14px] font-medium text-[#5C6B63]">
                R$
              </span>
              <input
                id="tx-valor"
                type="text"
                inputMode="numeric"
                value={valorStr}
                onChange={(e) => {
                  setValorStr(maskCurrencyInput(e.target.value));
                  setErrors((prev) => ({ ...prev, valorStr: undefined, valor: undefined }));
                  setDuplicateInfo(null);
                  setConfirmDuplicate(false);
                }}
                placeholder="0,00"
                className={`lumina-input pl-10 text-[16px] font-semibold tabular-nums ${
                  errors.valorStr || errors.valor ? 'lumina-input-error' : ''
                }`}
              />
            </div>
            {errors.valorStr || errors.valor ? (
              <p className="text-xs text-[#B94C4C] mt-1">{errors.valorStr || errors.valor}</p>
            ) : (
              <p className="text-xs text-[#718078] mt-1">
                Digite apenas os números (ex.: 15000 vira 150,00)
              </p>
            )}
          </div>

          <div>
            <label htmlFor="tx-data" className="block text-[13px] font-medium text-[#202D29] mb-1.5">
              Data
            </label>
            <input
              id="tx-data"
              type="date"
              value={data}
              onChange={(e) => {
                setData(e.target.value);
                setErrors((prev) => ({ ...prev, data: undefined }));
                setDuplicateInfo(null);
                setConfirmDuplicate(false);
              }}
              className={`lumina-input ${errors.data ? 'lumina-input-error' : ''}`}
            />
            {errors.data && <p className="text-xs text-[#B94C4C] mt-1">{errors.data}</p>}
          </div>
        </div>

        {/* Non-blocking validation alerts & 409 duplicate confirmation */}
        {isAtypicalHigh && (
          <Alert
            type="warning"
            title="Valor acima da média habitual"
            description="Você informou um valor igual ou superior a R$ 5.000,00. Confira se a vírgula dos centavos está correta antes de salvar."
          />
        )}
        {isOutsideMonth && (
          <Alert
            type="warning"
            title="Data fora do mês em consulta"
            description={`A data informada (${formatDateBR(data)}) pertence a outro mês que não o período selecionado (${selectedMonth}).`}
          />
        )}
        {duplicateInfo && (
          <Alert
            type="warning"
            title="Possível lançamento duplicado"
            description={`Já existe um registro de ${formatBRL(duplicateInfo.valor)} em ${formatDateBR(
              duplicateInfo.data
            )} (${duplicateInfo.descricao || 'mesmo perfil'}). Clique em "Confirmar e salvar" caso seja um segundo lançamento legítimo.`}
          />
        )}

        {/* 5. Forma de pagamento */}
        <div>
          <label className="block text-[13px] font-medium text-[#202D29] mb-2">
            Forma de pagamento
          </label>
          <div className="grid grid-cols-3 gap-2.5">
            {PAYMENT_METHODS.map((pm) => (
              <button
                key={pm}
                type="button"
                onClick={() => setFormaPagamento(pm)}
                className={`py-2.5 px-3 rounded-[10px] text-[13px] font-medium border text-center transition-colors lumina-focus ${
                  formaPagamento === pm
                    ? 'bg-[#E3EEE8] border-[#1E5B50] text-[#17483F]'
                    : 'bg-white border-[#D2DDD7] text-[#5C6B63] hover:border-[#9EB3A8]'
                }`}
              >
                {pm}
              </button>
            ))}
          </div>
        </div>

        {/* 6. Descrição opcional, Observações & Comprovante */}
        <div className="grid grid-cols-1 gap-4">
          {isEditing && (
            <div>
              <label
                htmlFor="tx-desc"
                className="block text-[13px] font-medium text-[#202D29] mb-1.5"
              >
                Descrição
              </label>
              <input
                id="tx-desc"
                type="text"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                className="lumina-input"
              />
            </div>
          )}

          <div>
            <label htmlFor="tx-obs" className="block text-[13px] font-medium text-[#202D29] mb-1.5">
              Observações <span className="text-[#718078] font-normal">(opcional)</span>
            </label>
            <textarea
              id="tx-obs"
              rows={2}
              value={observacoes}
              onChange={(e) => setObservacoes(e.target.value)}
              placeholder="Ex.: Referente ao culto de domingo à noite ou número do envelope..."
              className="lumina-input resize-none"
            />
          </div>

          <div>
            <label className="block text-[13px] font-medium text-[#202D29] mb-1.5">
              Anexar comprovante <span className="text-[#718078] font-normal">(opcional)</span>
            </label>
            <label className="flex items-center justify-between gap-3 px-4 py-3 rounded-[10px] border border-dashed border-[#B9C8C0] bg-[#FAFBF9] hover:border-[#1E5B50] cursor-pointer transition-colors">
              <span className="flex items-center gap-2.5 text-[13px] text-[#5C6B63] min-w-0">
                <Upload className="w-4 h-4 text-[#1E5B50] shrink-0" strokeWidth={1.75} />
                <span className="truncate">
                  {receiptPreviewName || 'Selecionar foto ou PDF do comprovante'}
                </span>
              </span>
              <span className="text-xs font-medium text-[#1E5B50] shrink-0">
                {receiptPreviewName ? 'Trocar' : 'Escolher arquivo'}
              </span>
              <input
                type="file"
                accept=".pdf,.png,.jpg,.jpeg"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setReceiptFile(file);
                    setReceiptPreviewName(file.name);
                  }
                }}
              />
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-3 border-t border-[#E5EBE7]">
          <button
            type="button"
            onClick={() => navigate('/lancamentos')}
            className="lumina-btn-secondary px-5 py-2.5 lumina-focus"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="lumina-btn-primary px-6 py-2.5 lumina-focus inline-flex items-center justify-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4" strokeWidth={1.75} />
            <span>
              {submitting
                ? 'Salvando...'
                : isEditing
                  ? 'Salvar alterações'
                  : confirmDuplicate
                    ? 'Confirmar e salvar'
                    : 'Salvar lançamento'}
            </span>
          </button>
        </div>
      </form>

      {/* Quick Add Member Modal */}
      <Modal
        open={memberModalOpen}
        onClose={() => setMemberModalOpen(false)}
        title="Cadastrar novo membro"
      >
        <form onSubmit={handleQuickMemberSubmit} className="space-y-4">
          <div>
            <label htmlFor="qm-nome" className="block text-[13px] font-medium text-[#202D29] mb-1.5">
              Nome completo
            </label>
            <input
              id="qm-nome"
              required
              value={newMemberNome}
              onChange={(e) => setNewMemberNome(e.target.value)}
              placeholder="Ex.: Fernanda Ribeiro"
              className="lumina-input"
            />
          </div>
          <div>
            <label htmlFor="qm-tel" className="block text-[13px] font-medium text-[#202D29] mb-1.5">
              Telefone / WhatsApp <span className="text-[#718078] font-normal">(opcional)</span>
            </label>
            <input
              id="qm-tel"
              value={newMemberTel}
              onChange={(e) => setNewMemberTel(e.target.value)}
              placeholder="(11) 99999-0000"
              className="lumina-input"
            />
          </div>
          <div>
            <label
              htmlFor="qm-situacao"
              className="block text-[13px] font-medium text-[#202D29] mb-1.5"
            >
              Situação
            </label>
            <select
              id="qm-situacao"
              value={newMemberAtivo ? 'ativo' : 'inativo'}
              onChange={(e) => setNewMemberAtivo(e.target.value === 'ativo')}
              className="lumina-input"
            >
              <option value="ativo">Ativo</option>
              <option value="inativo">Inativo</option>
            </select>
          </div>
          <div>
            <label htmlFor="qm-obs" className="block text-[13px] font-medium text-[#202D29] mb-1.5">
              Observação <span className="text-[#718078] font-normal">(opcional)</span>
            </label>
            <input
              id="qm-obs"
              value={newMemberObs}
              onChange={(e) => setNewMemberObs(e.target.value)}
              placeholder="Informação breve para evitar confusão de nomes"
              className="lumina-input"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2 border-t border-[#E5EBE7]">
            <button
              type="button"
              onClick={() => setMemberModalOpen(false)}
              className="lumina-btn-secondary px-4 py-2"
            >
              Cancelar
            </button>
            <button type="submit" disabled={savingMember} className="lumina-btn-primary px-5 py-2">
              {savingMember ? 'Salvando...' : 'Cadastrar membro'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

import React, { useCallback, useEffect, useState } from 'react';
import { Upload, Search, FileText, Link2, Eye } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { formatBRL, formatDateBR, formatFileSize, readFileAsBase64 } from '../lib/format';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';

export function ReceiptsPage() {
  const { user, isTesoureira } = useAuth();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [linkFilter, setLinkFilter] = useState('todos');
  const [receipts, setReceipts] = useState([]);
  const [allCount, setAllCount] = useState({ total: 0, linked: 0, unlinked: 0 });
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [viewingReceipt, setViewingReceipt] = useState(null);
  const [selectedTxId, setSelectedTxId] = useState('');
  const [savingLink, setSavingLink] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, allRecRes, txRes] = await Promise.all([
        api.getReceipts({
          q: search.trim() || undefined,
          linked: linkFilter !== 'todos' ? linkFilter : undefined,
        }),
        api.getReceipts(),
        api.getTransactions(),
      ]);
      const all = allRecRes.receipts || [];
      const unlinked = all.filter((r) => !r.lancamentoId).length;
      setAllCount({
        total: all.length,
        linked: all.length - unlinked,
        unlinked,
      });
      setReceipts(recRes.receipts || []);
      setTransactions(txRes.transactions || []);
    } catch (err) {
      showToast(err.message || 'Erro ao carregar comprovantes.', 'error');
    } finally {
      setLoading(false);
    }
  }, [search, linkFilter, showToast]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleFilesUpload = async (files) => {
    if (!isTesoureira || !files || files.length === 0) return;
    setUploading(true);
    let uploaded = 0;
    try {
      for (const file of Array.from(files)) {
        const contentBase64 = await readFileAsBase64(file);
        await api.createReceipt({
          nome: file.name,
          data: new Date().toISOString().slice(0, 10),
          tipoArquivo: file.name.toLowerCase().endsWith('.pdf') ? 'PDF' : 'Imagem',
          tamanho: formatFileSize(file.size),
          contentBase64,
          lancamentoId: null,
        });
        uploaded += 1;
      }
      showToast(`${uploaded} comprovante(s) enviado(s) para a central.`, 'success');
      await loadData();
    } catch (err) {
      showToast(err.message || 'Erro ao enviar comprovante.', 'error');
    } finally {
      setUploading(false);
    }
  };

  const openReceiptModal = (receipt) => {
    setViewingReceipt(receipt);
    setSelectedTxId(receipt.lancamentoId || '');
  };

  const handleSaveLink = async () => {
    if (!viewingReceipt || !isTesoureira) return;
    setSavingLink(true);
    try {
      await api.linkReceipt(viewingReceipt.id, selectedTxId || null);
      showToast(
        selectedTxId
          ? 'Comprovante vinculado ao lançamento.'
          : 'Vínculo removido do comprovante.',
        selectedTxId ? 'success' : 'info'
      );
      setViewingReceipt(null);
      await loadData();
    } catch (err) {
      showToast(err.message || 'Erro ao salvar vínculo.', 'error');
    } finally {
      setSavingLink(false);
    }
  };

  const txMap = {};
  transactions.forEach((t) => {
    txMap[t.id] = t;
  });

  const viewingLinkedTx = viewingReceipt?.lancamentoId ? txMap[viewingReceipt.lancamentoId] : null;
  const isImagePreview =
    viewingReceipt?.contentBase64 && viewingReceipt.contentBase64.startsWith('data:image/');

  return (
    <div className="space-y-5">
      {/* Upload Dropzone (Tesoureira only) */}
      {isTesoureira ? (
        <label
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFilesUpload(e.dataTransfer.files);
          }}
          className={`lumina-card p-6 border-2 border-dashed ${
            dragging
              ? 'border-[#1E5B50] bg-[#E3EEE8]/35'
              : 'border-[#B9C8C0] bg-[#FAFBF9] hover:border-[#1E5B50] hover:bg-[#E3EEE8]/25'
          } transition-colors flex flex-col items-center justify-center text-center cursor-pointer`}
        >
          <div className="w-11 h-11 rounded-full bg-[#E3EEE8] text-[#1E5B50] flex items-center justify-center mb-3">
            <Upload className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <div className="text-[14px] font-semibold text-[#202D29]">
            {uploading
              ? 'Enviando comprovantes...'
              : 'Clique para enviar ou arraste os comprovantes aqui'}
          </div>
          <p className="text-xs text-[#718078] mt-1">
            Aceita arquivos PDF, JPG ou PNG (comprovantes PIX, boletos pagos e atas de ofertório)
          </p>
          <span className="mt-3 lumina-btn-secondary px-4 py-1.5 text-[13px] inline-block">
            Selecionar arquivos
          </span>
          <input
            type="file"
            multiple
            accept=".pdf,.png,.jpg,.jpeg"
            className="sr-only"
            disabled={uploading}
            onChange={(e) => {
              handleFilesUpload(e.target.files);
              e.target.value = '';
            }}
          />
        </label>
      ) : (
        <Alert
          type="info"
          title="Modo de consulta de comprovantes"
          description="Você está conectado(a) como perfil Fechamento. O envio e a vinculação de novos comprovantes são feitos pela Tesoureira."
        />
      )}

      {/* Search & Filter */}
      <div className="lumina-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 text-[#718078] absolute left-3 top-1/2 -translate-y-1/2"
            strokeWidth={1.75}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome do arquivo, data (dd/mm/aaaa) ou lançamento..."
            className="lumina-input pl-9 py-2"
          />
        </div>
        <select
          value={linkFilter}
          onChange={(e) => setLinkFilter(e.target.value)}
          className="lumina-input sm:w-52 py-2"
          aria-label="Filtrar vínculo"
        >
          <option value="todos">Todos ({allCount.total})</option>
          <option value="vinculados">Vinculados ({allCount.linked})</option>
          <option value="sem-vinculo">Sem vínculo ({allCount.unlinked})</option>
        </select>
      </div>

      {/* Receipts List */}
      {loading ? (
        <div className="lumina-card p-10 text-center text-[13px] text-[#718078]">
          Carregando comprovantes...
        </div>
      ) : receipts.length === 0 ? (
        <div className="lumina-card p-10 text-center">
          <h3 className="text-[15px] font-semibold text-[#202D29]">Nenhum comprovante localizado</h3>
          <p className="text-[13px] text-[#718078] mt-1">
            Envie um novo arquivo acima ou ajuste os filtros da busca.
          </p>
        </div>
      ) : (
        <div className="lumina-card divide-y divide-[#E5EBE7] overflow-hidden">
          {receipts.map((r) => {
            const linkedTx = r.lancamentoId ? txMap[r.lancamentoId] : null;
            return (
              <div
                key={r.id}
                className="px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3 hover:bg-[#FAFBF9] transition-colors"
              >
                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0 ${
                      r.tipoArquivo === 'PDF'
                        ? 'bg-[#E5F0F3] text-[#15566A]'
                        : 'bg-[#E3EEE8] text-[#1E5B50]'
                    }`}
                  >
                    <FileText className="w-5 h-5" strokeWidth={1.75} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[14px] font-medium text-[#202D29] truncate">{r.nome}</div>
                    <div className="text-xs text-[#718078] mt-0.5">
                      {r.tipoArquivo} • {r.tamanho} • Data: {formatDateBR(r.data)}
                    </div>
                    <div className="mt-1.5">
                      {linkedTx ? (
                        <button
                          type="button"
                          onClick={() => openReceiptModal(r)}
                          className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-[#E3EEE8] text-[#17483F] font-medium hover:bg-[#d4e5dc]"
                        >
                          <Link2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                          <span>
                            Vinculado: {linkedTx.descricao} ({formatBRL(linkedTx.valor)})
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openReceiptModal(r)}
                          className="inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full bg-[#FDF5E6] text-[#B7791F] font-medium hover:bg-[#faebd0]"
                        >
                          <span>
                            {isTesoureira
                              ? 'Sem lançamento associado — clique para vincular'
                              : 'Sem lançamento associado'}
                          </span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openReceiptModal(r)}
                    className="lumina-btn-secondary px-3.5 py-1.5 text-xs inline-flex items-center gap-1.5"
                  >
                    <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                    Visualizar
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Receipt Preview & Link Modal */}
      <Modal
        open={Boolean(viewingReceipt)}
        onClose={() => setViewingReceipt(null)}
        title="Visualização do comprovante"
      >
        {viewingReceipt && (
          <div className="space-y-4">
            <div className="rounded-[12px] border border-[#E5EBE7] bg-[#FAFBF9] p-6 text-center space-y-3">
              {isImagePreview ? (
                <img
                  src={viewingReceipt.contentBase64}
                  alt={viewingReceipt.nome}
                  className="max-h-60 mx-auto rounded-[8px] border border-[#E5EBE7] object-contain bg-white"
                />
              ) : (
                <div className="w-12 h-12 rounded-[10px] bg-[#E3EEE8] text-[#1E5B50] flex items-center justify-center mx-auto">
                  <FileText className="w-5 h-5" strokeWidth={1.75} />
                </div>
              )}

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
                  <span className="text-[#718078]">Registro:</span> {viewingReceipt.id.toUpperCase()}
                </div>
                {viewingLinkedTx && (
                  <div>
                    <span className="text-[#718078]">Valor conferido:</span>{' '}
                    <strong className="text-[#1E5B50]">{formatBRL(viewingLinkedTx.valor)}</strong>
                  </div>
                )}
              </div>
            </div>

            <div className="p-3.5 rounded-[10px] border border-[#E5EBE7] space-y-2">
              <label htmlFor="link-tx-select" className="block text-xs font-medium text-[#5C6B63]">
                Vínculo com lançamento financeiro
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  id="link-tx-select"
                  disabled={!isTesoureira}
                  value={selectedTxId}
                  onChange={(e) => setSelectedTxId(e.target.value)}
                  className="lumina-input py-2 text-[13px] flex-1"
                >
                  <option value="">Sem vínculo definido</option>
                  {transactions.map((t) => (
                    <option key={t.id} value={t.id}>
                      {formatDateBR(t.data)} — {t.descricao} ({formatBRL(t.valor)})
                    </option>
                  ))}
                </select>
                {isTesoureira && (
                  <button
                    type="button"
                    disabled={savingLink}
                    onClick={handleSaveLink}
                    className="lumina-btn-primary px-4 py-2 text-[13px] shrink-0"
                  >
                    {savingLink ? 'Salvando...' : 'Salvar vínculo'}
                  </button>
                )}
              </div>
            </div>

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

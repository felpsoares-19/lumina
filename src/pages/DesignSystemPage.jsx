import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Copy, FileCheck, Plus } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Badge, PaymentBadge } from '../components/ui/Badge';
import { Alert } from '../components/ui/Alert';
import { Modal } from '../components/ui/Modal';

const TOKENS = [
  { name: 'Background principal', hex: '#F6F8F6', role: 'Fundo da aplicação' },
  { name: 'Superfícies e cards', hex: '#FFFFFF', role: 'Cards, modais e tabelas' },
  { name: 'Verde principal', hex: '#1E5B50', role: 'Ação primária e identidade' },
  { name: 'Verde escuro', hex: '#17483F', role: 'Hover e ênfase de saldo' },
  { name: 'Verde suave', hex: '#E3EEE8', role: 'Item ativo e badges de receita' },
  { name: 'Azul-petróleo', hex: '#15566A', role: 'Despesas e contraste complementar' },
  { name: 'Azul suave', hex: '#E5F0F3', role: 'Fundos informativos e badges' },
  { name: 'Texto principal', hex: '#202D29', role: 'Títulos e valores numéricos' },
  { name: 'Texto secundário', hex: '#718078', role: 'Rótulos e textos auxiliares' },
  { name: 'Bordas', hex: '#E5EBE7', role: 'Divisores e contornos sutis' },
  { name: 'Sucesso', hex: '#32815D', role: 'Confirmações e entradas' },
  { name: 'Alerta', hex: '#B7791F', role: 'Pendências e avisos não bloqueantes' },
  { name: 'Erro', hex: '#B94C4C', role: 'Validações e falhas críticas' },
];

export function DesignSystemPage() {
  const { showToast } = useToast();
  const { isTesoureira } = useAuth();
  const navigate = useNavigate();
  const [btnLoading, setBtnLoading] = useState(false);
  const [sampleModalOpen, setSampleModalOpen] = useState(false);

  const copyToken = (hex) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(hex).catch(() => {});
    }
    showToast(`Cor ${hex} copiada.`, 'info');
  };

  return (
    <div className="space-y-6">
      {/* Principles */}
      <div className="lumina-card p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#1E5B50]">
              Direção Estética • Light Minimalism + Modern Financial SaaS
            </span>
            <h2 className="text-[20px] font-semibold text-[#202D29] mt-1">
              Sistema de Design Lumina
            </h2>
            <p className="text-[13px] text-[#5C6B63] mt-1 max-w-2xl">
              Construído para transmitir confiança, organização e tranquilidade à tesouraria da
              igreja — sem gradientes chamativos, sem sombras pesadas e com máxima legibilidade
              financeira.
            </p>
          </div>
          <div className="flex flex-wrap gap-2 text-xs">
            <span className="px-3 py-1.5 rounded-[10px] bg-[#FAFBF9] border border-[#E5EBE7]">
              Raio padrão: <strong>10–14 px</strong>
            </span>
            <span className="px-3 py-1.5 rounded-[10px] bg-[#FAFBF9] border border-[#E5EBE7]">
              Ícones: <strong>Lineares (1.75px)</strong>
            </span>
            <span className="px-3 py-1.5 rounded-[10px] bg-[#FAFBF9] border border-[#E5EBE7]">
              Números: <strong>Tabular Nums</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Color Palette */}
      <div className="lumina-card p-6 space-y-4">
        <div>
          <h3 className="text-[16px] font-semibold text-[#202D29]">1. Paleta de Cores</h3>
          <p className="text-xs text-[#718078] mt-0.5">
            Verde como identidade principal; azul-petróleo como apoio equilibrado. Clique em qualquer
            swatch para copiar o código.
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {TOKENS.map((t) => (
            <button
              key={t.hex}
              type="button"
              onClick={() => copyToken(t.hex)}
              className="text-left rounded-[10px] border border-[#E5EBE7] overflow-hidden hover:border-[#1E5B50] transition-colors lumina-focus bg-white"
            >
              <div className="h-14 w-full border-b border-[#E5EBE7]" style={{ backgroundColor: t.hex }} />
              <div className="p-2.5">
                <div className="text-[12px] font-semibold text-[#202D29] truncate">{t.name}</div>
                <div className="text-xs font-mono text-[#5C6B63] mt-0.5 flex items-center justify-between">
                  <span>{t.hex}</span>
                  <Copy className="w-3.5 h-3.5 text-[#718078]" strokeWidth={1.75} />
                </div>
                <div className="text-xs text-[#718078] mt-1 truncate">{t.role}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Typography */}
      <div className="lumina-card p-6 space-y-4">
        <h3 className="text-[16px] font-semibold text-[#202D29]">2. Escala Tipográfica</h3>
        <div className="divide-y divide-[#E5EBE7]">
          <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <span className="text-xs text-[#718078] w-44 shrink-0">Valor KPI • 28px Bold</span>
            <span className="text-[28px] font-bold text-[#17483F] tabular-nums tracking-tight">
              R$ 6.270,00
            </span>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <span className="text-xs text-[#718078] w-44 shrink-0">Título de Página • 20px Semi</span>
            <span className="text-[20px] font-semibold text-[#202D29] tracking-tight">
              Visão geral da tesouraria
            </span>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <span className="text-xs text-[#718078] w-44 shrink-0">Título de Card • 15px Semi</span>
            <span className="text-[15px] font-semibold text-[#202D29]">
              Distribuição por categoria
            </span>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <span className="text-xs text-[#718078] w-44 shrink-0">Corpo / Tabela • 14px Reg</span>
            <span className="text-[14px] text-[#202D29]">
              Dízimo mensal registrado via PIX sem divergências.
            </span>
          </div>
          <div className="py-3 flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <span className="text-xs text-[#718078] w-44 shrink-0">Auxiliar / Label • 12px Med</span>
            <span className="text-xs font-medium text-[#5C6B63]">
              Mês de referência: Dezembro 2026
            </span>
          </div>
        </div>
      </div>

      {/* Components Showcase */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Buttons & Badges */}
        <div className="lumina-card p-6 space-y-5">
          <h3 className="text-[16px] font-semibold text-[#202D29]">3. Botões e Badges</h3>
          <div className="space-y-3">
            <div className="text-xs font-medium text-[#718078]">
              Hierarquia de botões (incluindo loading e disabled)
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <button type="button" className="lumina-btn-primary px-4 py-2 lumina-focus">
                Primário
              </button>
              <button type="button" className="lumina-btn-secondary px-4 py-2 lumina-focus">
                Secundário
              </button>
              <button type="button" className="lumina-btn-ghost px-4 py-2 lumina-focus">
                Fantasma
              </button>
              <button type="button" disabled className="lumina-btn-primary px-4 py-2">
                Desabilitado
              </button>
              <button
                type="button"
                onClick={() => {
                  setBtnLoading(true);
                  setTimeout(() => setBtnLoading(false), 1200);
                }}
                className="lumina-btn-primary px-4 py-2 inline-flex items-center gap-2 lumina-focus"
              >
                {btnLoading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin-slow" />
                    <span>Salvando...</span>
                  </>
                ) : (
                  'Testar Loading'
                )}
              </button>
            </div>
          </div>

          <div className="space-y-2.5 pt-2 border-t border-[#E5EBE7]">
            <div className="text-xs font-medium text-[#718078]">Badges de status e pagamento</div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="receita">Receita</Badge>
              <Badge variant="despesa">Despesa</Badge>
              <PaymentBadge method="PIX" />
              <PaymentBadge method="Dinheiro" />
              <PaymentBadge method="Boleto" />
              <Badge variant="success">Transferido</Badge>
              <Badge variant="warning">Pendente</Badge>
              <Badge variant="error">Erro de leitura</Badge>
            </div>
          </div>
        </div>

        {/* Form States */}
        <div className="lumina-card p-6 space-y-4">
          <h3 className="text-[16px] font-semibold text-[#202D29]">
            4. Campos de Formulário e Estados
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#202D29] mb-1">Padrão / Focus</label>
              <input type="text" placeholder="Ex.: Dízimo mensal" className="lumina-input" />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#202D29] mb-1">Select</label>
              <select className="lumina-input">
                <option>PIX</option>
                <option>Dinheiro</option>
                <option>Boleto</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#202D29] mb-1">Estado de erro</label>
              <input type="text" defaultValue="0,00" className="lumina-input lumina-input-error" />
              <p className="text-xs text-[#B94C4C] mt-1">Informe um valor acima de zero.</p>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#718078] mb-1">Desabilitado</label>
              <input
                type="text"
                disabled
                defaultValue="Ofertório coletivo"
                className="lumina-input"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Alerts, Toasts, Modal & Empty State */}
      <div className="lumina-card p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-[16px] font-semibold text-[#202D29]">
            5. Alertas, Feedbacks e Estado Vazio
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => showToast('Lançamento salvo com sucesso.', 'success')}
              className="lumina-btn-secondary px-3 py-1.5 text-xs"
            >
              Toast Sucesso
            </button>
            <button
              type="button"
              onClick={() => showToast('Não foi possível conectar ao servidor.', 'error')}
              className="lumina-btn-secondary px-3 py-1.5 text-xs"
            >
              Toast Erro
            </button>
            <button
              type="button"
              onClick={() => setSampleModalOpen(true)}
              className="lumina-btn-secondary px-3 py-1.5 text-xs"
            >
              Abrir Modal
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <Alert
            type="success"
            title="Conferência concluída"
            description="Todos os valores do período batem com os comprovantes."
          />
          <Alert
            type="warning"
            title="Atenção no fechamento"
            description="Há 2 lançamentos aguardando transferência para o sistema oficial."
          />
          <Alert
            type="error"
            title="Falha na importação"
            description="O arquivo selecionado excede o tamanho máximo permitido."
          />
        </div>

        <div className="p-8 rounded-[12px] border border-dashed border-[#D2DDD7] bg-[#FAFBF9] text-center">
          <div className="w-10 h-10 rounded-full bg-[#E3EEE8] text-[#1E5B50] flex items-center justify-center mx-auto mb-2.5">
            <FileCheck className="w-5 h-5" strokeWidth={1.75} />
          </div>
          <div className="text-[14px] font-semibold text-[#202D29]">
            Exemplo de Estado Vazio (Empty State)
          </div>
          <p className="text-xs text-[#718078] mt-1 max-w-md mx-auto">
            Quando ainda não há dados cadastrados em uma visão, apresentamos uma orientação clara e
            um único botão de ação.
          </p>
          {isTesoureira && (
            <button
              type="button"
              onClick={() => navigate('/lancamentos/novo')}
              className="lumina-btn-primary px-4 py-2 text-[13px] mt-3 inline-flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" strokeWidth={2} />
              Criar primeiro lançamento
            </button>
          )}
        </div>
      </div>

      <Modal
        open={sampleModalOpen}
        onClose={() => setSampleModalOpen(false)}
        title="Exemplo de Modal Lumina"
      >
        <p className="text-[13px] text-[#5C6B63]">
          Modais possuem cabeçalho limpo, fechamento por Esc ou clique externo e ações claras no
          rodapé.
        </p>
        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={() => setSampleModalOpen(false)}
            className="lumina-btn-primary px-4 py-2"
          >
            Entendi
          </button>
        </div>
      </Modal>
    </div>
  );
}

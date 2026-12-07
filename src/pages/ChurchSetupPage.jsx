import React, { useState } from 'react';
import { Church, KeyRound, ArrowRight, Copy, Check } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LuminaLogo } from '../components/ui/LuminaLogo';
import { Alert } from '../components/ui/Alert';

// Tela exibida quando o usuário autenticado ainda não pertence a um
// espaço de igreja: criar um novo (gera o código de acesso) ou entrar
// em um espaço existente com o código compartilhado pela tesouraria.
export function ChurchSetupPage() {
  const { user, createChurch, joinChurch } = useAuth();
  const { showToast } = useToast();

  const [mode, setMode] = useState('create'); // 'create' | 'join'
  const [nome, setNome] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    if (nome.trim().length < 2) {
      setError('Informe o nome da igreja.');
      return;
    }
    setLoading(true);
    try {
      const updated = await createChurch(nome.trim());
      showToast(`Espaço "${updated.churchNome}" criado. Compartilhe o código de acesso.`, 'success');
    } catch (err) {
      setError(err.message || 'Não foi possível criar o espaço da igreja.');
    } finally {
      setLoading(false);
    }
  };

  const handleJoin = async (e) => {
    e.preventDefault();
    setError('');
    if (!code.trim()) {
      setError('Informe o código de acesso.');
      return;
    }
    setLoading(true);
    try {
      const updated = await joinChurch(code.trim());
      showToast(`Você entrou no espaço "${updated.churchNome}".`, 'success');
    } catch (err) {
      setError(err.message || 'Não foi possível entrar no espaço da igreja.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="lumina-app min-h-screen flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[460px] space-y-5">
        <div className="text-center space-y-2.5">
          <div className="flex justify-center">
            <LuminaLogo className="w-11 h-11" />
          </div>
          <div>
            <h1 className="text-[20px] font-semibold text-[#202D29] tracking-tight">
              Espaço da igreja
            </h1>
            <p className="text-[13px] text-[#5C6B63]">
              {user?.nome}, crie o espaço da sua igreja ou entre em um existente com o código de
              acesso.
            </p>
          </div>
        </div>

        <div className="lumina-card p-6 sm:p-7 space-y-5">
          <div className="grid grid-cols-2 gap-2.5 p-1 bg-[#F6F8F6] border border-[#E5EBE7] rounded-[12px]">
            <button
              type="button"
              onClick={() => {
                setMode('create');
                setError('');
              }}
              className={`py-2 px-3 rounded-[9px] text-[13px] font-medium transition-all lumina-focus ${
                mode === 'create'
                  ? 'bg-[#1E5B50] text-white shadow-xs'
                  : 'text-[#5C6B63] hover:text-[#202D29]'
              }`}
            >
              Criar espaço
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('join');
                setError('');
              }}
              className={`py-2 px-3 rounded-[9px] text-[13px] font-medium transition-all lumina-focus ${
                mode === 'join'
                  ? 'bg-[#1E5B50] text-white shadow-xs'
                  : 'text-[#5C6B63] hover:text-[#202D29]'
              }`}
            >
              Entrar com código
            </button>
          </div>

          {error && <Alert type="error" title="Não foi possível continuar" description={error} />}

          {mode === 'create' ? (
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label
                  htmlFor="church-nome"
                  className="block text-[13px] font-medium text-[#202D29] mb-1.5"
                >
                  Nome da igreja
                </label>
                <div className="relative">
                  <Church
                    className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.75}
                  />
                  <input
                    id="church-nome"
                    type="text"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex.: Igreja Evangélica Esperança"
                    className="lumina-input pl-10"
                  />
                </div>
                <p className="text-xs text-[#718078] mt-1.5">
                  Você receberá um código de acesso para convidar quem cuida do fechamento.
                </p>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full lumina-btn-primary py-2.5 px-4 flex items-center justify-center gap-2 lumina-focus"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin-slow" />
                ) : (
                  <>
                    <span>Criar espaço da igreja</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleJoin} className="space-y-4">
              <div>
                <label
                  htmlFor="church-code"
                  className="block text-[13px] font-medium text-[#202D29] mb-1.5"
                >
                  Código de acesso
                </label>
                <div className="relative">
                  <KeyRound
                    className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.75}
                  />
                  <input
                    id="church-code"
                    type="text"
                    value={code}
                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                    placeholder="Ex.: A1B2C3D4"
                    className="lumina-input pl-10 tracking-widest uppercase"
                  />
                </div>
                <p className="text-xs text-[#718078] mt-1.5">
                  Peça o código à pessoa que criou o espaço da igreja no Lumina.
                </p>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full lumina-btn-primary py-2.5 px-4 flex items-center justify-center gap-2 lumina-focus"
              >
                {loading ? (
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin-slow" />
                ) : (
                  <>
                    <span>Entrar no espaço</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

// Cartão com o código de acesso, exibido no app para quem criou o espaço
export function AccessCodeCard({ code }) {
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  if (!code) return null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      showToast('Código de acesso copiado.', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast('Não foi possível copiar o código.', 'error');
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 p-3.5 rounded-[10px] border border-[#1E5B50]/25 bg-[#E3EEE8]/40">
      <div className="min-w-0">
        <div className="text-xs font-medium text-[#17483F]">Código de acesso do espaço</div>
        <div className="text-[16px] font-bold text-[#17483F] tracking-widest mt-0.5">{code}</div>
      </div>
      <button
        type="button"
        onClick={copy}
        className="lumina-btn-secondary px-3 py-1.5 text-xs inline-flex items-center gap-1.5 shrink-0"
      >
        {copied ? (
          <Check className="w-3.5 h-3.5" strokeWidth={1.75} />
        ) : (
          <Copy className="w-3.5 h-3.5" strokeWidth={1.75} />
        )}
        {copied ? 'Copiado' : 'Copiar'}
      </button>
    </div>
  );
}

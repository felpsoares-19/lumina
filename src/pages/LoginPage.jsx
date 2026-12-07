import React, { useState } from 'react';
import { Lock, Mail, ShieldCheck, UserCheck, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LuminaLogo } from '../components/ui/LuminaLogo';
import { Alert } from '../components/ui/Alert';

export function LoginPage() {
  const { login, demoLogin } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoadingRole, setDemoLoadingRole] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !senha) {
      setError('Informe seu e-mail e senha para entrar.');
      return;
    }
    setLoading(true);
    try {
      const user = await login(email.trim(), senha);
      showToast(`Bem-vindo(a), ${user.nome}.`, 'success');
    } catch (err) {
      setError(err.message || 'Não foi possível entrar. Verifique e-mail e senha.');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (role) => {
    setError('');
    setDemoLoadingRole(role);
    try {
      const user = await demoLogin(role);
      showToast(`Acesso rápido iniciado como ${user.nome}.`, 'success');
    } catch (err) {
      setError(err.message || 'Erro ao iniciar acesso de demonstração.');
    } finally {
      setDemoLoadingRole(null);
    }
  };

  return (
    <div className="lumina-app min-h-screen flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[440px] space-y-5">
        {/* Brand Header */}
        <div className="text-center space-y-2.5">
          <div className="flex justify-center">
            <LuminaLogo className="w-11 h-11" />
          </div>
          <div>
            <h1 className="text-[22px] font-semibold text-[#202D29] tracking-tight">Lumina</h1>
            <p className="text-[13px] text-[#5C6B63]">
              Gestão Financeira Eclesiástica • Igreja Evangélica Esperança
            </p>
          </div>
        </div>

        {/* Main Card */}
        <div className="lumina-card p-6 sm:p-7 space-y-5">
          <div>
            <h2 className="text-[16px] font-semibold text-[#202D29]">Entrar na tesouraria</h2>
            <p className="text-xs text-[#718078] mt-0.5">
              Acesse com suas credenciais ou escolha um perfil de demonstração abaixo.
            </p>
          </div>

          {error && <Alert type="error" title="Acesso não autorizado" description={error} />}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-[13px] font-medium text-[#202D29] mb-1.5">
                E-mail
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2"
                  strokeWidth={1.75}
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tesoureira@lumina.local"
                  className="lumina-input pl-10"
                />
              </div>
            </div>

            <div>
              <label htmlFor="login-senha" className="block text-[13px] font-medium text-[#202D29] mb-1.5">
                Senha
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2"
                  strokeWidth={1.75}
                />
                <input
                  id="login-senha"
                  type="password"
                  autoComplete="current-password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  className="lumina-input pl-10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || demoLoadingRole !== null}
              className="w-full lumina-btn-primary py-2.5 px-4 flex items-center justify-center gap-2 lumina-focus"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin-slow" />
                  <span>Entrando...</span>
                </>
              ) : (
                <>
                  <span>Entrar</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </>
              )}
            </button>
          </form>

          <div className="relative py-1">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E5EBE7]" />
            </div>
            <div className="relative flex justify-center">
              <span className="bg-white px-3 text-xs text-[#718078] font-medium">
                Acesso rápido de demonstração
              </span>
            </div>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              disabled={loading || demoLoadingRole !== null}
              onClick={() => handleDemoLogin('tesoureira')}
              className="w-full p-3 rounded-[10px] border border-[#D2DDD7] bg-[#FAFBF9] hover:border-[#1E5B50] hover:bg-[#E3EEE8]/40 transition-colors text-left flex items-center justify-between gap-3 lumina-focus disabled:opacity-60"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-[8px] bg-[#E3EEE8] text-[#1E5B50] flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#202D29] truncate">
                    Entrar como Tesoureira (Maria Clara)
                  </div>
                  <div className="text-xs text-[#718078] truncate">
                    Registra lançamentos, membros e comprovantes
                  </div>
                </div>
              </div>
              {demoLoadingRole === 'tesoureira' ? (
                <span className="w-4 h-4 border-2 border-[#1E5B50]/30 border-t-[#1E5B50] rounded-full animate-spin-slow shrink-0" />
              ) : (
                <ArrowRight className="w-4 h-4 text-[#5C6B63] shrink-0" strokeWidth={1.75} />
              )}
            </button>

            <button
              type="button"
              disabled={loading || demoLoadingRole !== null}
              onClick={() => handleDemoLogin('fechamento')}
              className="w-full p-3 rounded-[10px] border border-[#D2DDD7] bg-[#FAFBF9] hover:border-[#15566A] hover:bg-[#E5F0F3]/50 transition-colors text-left flex items-center justify-between gap-3 lumina-focus disabled:opacity-60"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-[8px] bg-[#E5F0F3] text-[#15566A] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" strokeWidth={1.75} />
                </span>
                <div className="min-w-0">
                  <div className="text-[13px] font-semibold text-[#202D29] truncate">
                    Entrar como Fechamento (Lucas Andrade)
                  </div>
                  <div className="text-xs text-[#718078] truncate">
                    Confere transferências ao PROMESSA MAIS e fecha o mês
                  </div>
                </div>
              </div>
              {demoLoadingRole === 'fechamento' ? (
                <span className="w-4 h-4 border-2 border-[#15566A]/30 border-t-[#15566A] rounded-full animate-spin-slow shrink-0" />
              ) : (
                <ArrowRight className="w-4 h-4 text-[#5C6B63] shrink-0" strokeWidth={1.75} />
              )}
            </button>
          </div>
        </div>

        <p className="text-center text-xs text-[#718078]">
          Perfis com permissões separadas para preservar a rastreabilidade da tesouraria.
        </p>
      </div>
    </div>
  );
}

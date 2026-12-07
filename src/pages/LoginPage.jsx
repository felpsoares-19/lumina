import React, { useState } from 'react';
import { Lock, Mail, User, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { LuminaLogo } from '../components/ui/LuminaLogo';
import { Alert } from '../components/ui/Alert';

export function LoginPage() {
  const { login, register } = useAuth();
  const { showToast } = useToast();
  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [role, setRole] = useState('tesoureira');
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const switchMode = (next) => {
    setMode(next);
    setError('');
    setFieldErrors({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});

    if (mode === 'login') {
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
      return;
    }

    const nextErrors = {};
    if (nome.trim().length < 2) nextErrors.nome = 'Informe seu nome completo.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) nextErrors.email = 'Informe um e-mail válido.';
    if (senha.length < 8) nextErrors.senha = 'A senha deve ter pelo menos 8 caracteres.';
    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setLoading(true);
    try {
      const user = await register({ nome: nome.trim(), email: email.trim(), senha, role });
      showToast(`Conta criada. Bem-vindo(a), ${user.nome}.`, 'success');
    } catch (err) {
      if (err.data?.errors) {
        setFieldErrors(err.data.errors);
      }
      setError(err.message || 'Não foi possível criar a conta.');
    } finally {
      setLoading(false);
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
          {/* Mode Toggle */}
          <div className="grid grid-cols-2 gap-2.5 p-1 bg-[#F6F8F6] border border-[#E5EBE7] rounded-[12px]">
            <button
              type="button"
              onClick={() => switchMode('login')}
              className={`py-2 px-3 rounded-[9px] text-[13px] font-medium transition-all lumina-focus ${
                mode === 'login'
                  ? 'bg-[#1E5B50] text-white shadow-xs'
                  : 'text-[#5C6B63] hover:text-[#202D29]'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              onClick={() => switchMode('register')}
              className={`py-2 px-3 rounded-[9px] text-[13px] font-medium transition-all lumina-focus ${
                mode === 'register'
                  ? 'bg-[#1E5B50] text-white shadow-xs'
                  : 'text-[#5C6B63] hover:text-[#202D29]'
              }`}
            >
              Criar conta
            </button>
          </div>

          <div>
            <h2 className="text-[16px] font-semibold text-[#202D29]">
              {mode === 'login' ? 'Entrar na tesouraria' : 'Criar conta da tesouraria'}
            </h2>
            <p className="text-xs text-[#718078] mt-0.5">
              {mode === 'login'
                ? 'Acesse com seu e-mail e senha cadastrados.'
                : 'Cadastre o acesso para a pessoa responsável pela tesouraria ou pelo fechamento.'}
            </p>
          </div>

          {error && (
            <Alert
              type="error"
              title={mode === 'login' ? 'Acesso não autorizado' : 'Não foi possível cadastrar'}
              description={error}
            />
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-nome"
                  className="block text-[13px] font-medium text-[#202D29] mb-1.5"
                >
                  Nome completo
                </label>
                <div className="relative">
                  <User
                    className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                    strokeWidth={1.75}
                  />
                  <input
                    id="auth-nome"
                    type="text"
                    autoComplete="name"
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    placeholder="Ex.: Maria Clara"
                    className={`lumina-input pl-10 ${fieldErrors.nome ? 'lumina-input-error' : ''}`}
                  />
                </div>
                {fieldErrors.nome && (
                  <p className="text-xs text-[#B94C4C] mt-1">{fieldErrors.nome}</p>
                )}
              </div>
            )}

            <div>
              <label
                htmlFor="login-email"
                className="block text-[13px] font-medium text-[#202D29] mb-1.5"
              >
                E-mail
              </label>
              <div className="relative">
                <Mail
                  className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.75}
                />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@igreja.com.br"
                  className={`lumina-input pl-10 ${fieldErrors.email ? 'lumina-input-error' : ''}`}
                />
              </div>
              {fieldErrors.email && (
                <p className="text-xs text-[#B94C4C] mt-1">{fieldErrors.email}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="login-senha"
                className="block text-[13px] font-medium text-[#202D29] mb-1.5"
              >
                Senha
              </label>
              <div className="relative">
                <Lock
                  className="w-4 h-4 text-[#718078] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                  strokeWidth={1.75}
                />
                <input
                  id="login-senha"
                  type="password"
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder={mode === 'register' ? 'Mínimo de 8 caracteres' : '••••••••'}
                  className={`lumina-input pl-10 ${fieldErrors.senha ? 'lumina-input-error' : ''}`}
                />
              </div>
              {fieldErrors.senha && (
                <p className="text-xs text-[#B94C4C] mt-1">{fieldErrors.senha}</p>
              )}
            </div>

            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-role"
                  className="block text-[13px] font-medium text-[#202D29] mb-1.5"
                >
                  Perfil de acesso
                </label>
                <select
                  id="auth-role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className={`lumina-input ${fieldErrors.role ? 'lumina-input-error' : ''}`}
                >
                  <option value="tesoureira">
                    Tesoureira — registra lançamentos, membros e comprovantes
                  </option>
                  <option value="fechamento">
                    Fechamento — confere transferências e fecha o mês
                  </option>
                </select>
                {fieldErrors.role && (
                  <p className="text-xs text-[#B94C4C] mt-1">{fieldErrors.role}</p>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full lumina-btn-primary py-2.5 px-4 flex items-center justify-center gap-2 lumina-focus"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin-slow" />
                  <span>{mode === 'login' ? 'Entrando...' : 'Criando conta...'}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'login' ? 'Entrar' : 'Criar conta'}</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-xs text-[#718078]">
          Perfis com permissões separadas para preservar a rastreabilidade da tesouraria.
        </p>
      </div>
    </div>
  );
}

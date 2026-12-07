import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Users,
  FileCheck,
  FileBarChart,
  Scale,
  Palette,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';
import { getInitials } from '../lib/format';
import { LuminaLogo } from './ui/LuminaLogo';
import { Badge } from './ui/Badge';
import { AccessCodeCard } from '../pages/ChurchSetupPage';

const NAV_ITEMS = [
  { id: 'dashboard', path: '/', label: 'Visão geral', Icon: LayoutDashboard },
  { id: 'lancamentos', path: '/lancamentos', label: 'Lançamentos', Icon: ArrowLeftRight },
  { id: 'membros', path: '/membros', label: 'Membros', Icon: Users },
  { id: 'comprovantes', path: '/comprovantes', label: 'Comprovantes', Icon: FileCheck },
  { id: 'relatorios', path: '/relatorios', label: 'Relatórios', Icon: FileBarChart },
];

const SECONDARY_ITEMS = [
  { id: 'conciliacao', path: '/conciliacao', label: 'Conciliação Mensal', Icon: Scale, tag: 'Proposta' },
  { id: 'design-system', path: '/design-system', label: 'Sistema de Design', Icon: Palette },
];

function getPageMeta(pathname) {
  if (pathname === '/' || pathname === '/dashboard') {
    return {
      id: 'dashboard',
      title: 'Visão geral',
      context: 'Resumo financeiro e fluxo recente da tesouraria',
    };
  }
  if (pathname === '/lancamentos/novo') {
    return {
      id: 'novo',
      title: 'Novo lançamento',
      context: 'Registro guiado de entradas, ofertório ou despesas',
    };
  }
  if (pathname.startsWith('/lancamentos/') && pathname.endsWith('/editar')) {
    return {
      id: 'editar',
      title: 'Editar lançamento',
      context: 'Atualização de registro financeiro com trilha de auditoria',
    };
  }
  if (pathname.startsWith('/lancamentos')) {
    return {
      id: 'lancamentos',
      title: 'Lançamentos',
      context: 'Consulta e administração de receitas e despesas',
    };
  }
  if (pathname.startsWith('/membros')) {
    return {
      id: 'membros',
      title: 'Membros',
      context: 'Cadastro e acompanhamento de dizimistas e ofertantes',
    };
  }
  if (pathname.startsWith('/comprovantes')) {
    return {
      id: 'comprovantes',
      title: 'Comprovantes',
      context: 'Central de anexos e vinculação aos lançamentos',
    };
  }
  if (pathname.startsWith('/relatorios')) {
    return {
      id: 'relatorios',
      title: 'Relatórios',
      context: 'Prestação de contas por período e exportação',
    };
  }
  if (pathname.startsWith('/conciliacao')) {
    return {
      id: 'conciliacao',
      title: 'Conciliação Mensal',
      context: 'Proposta de fechamento e conferência com o PROMESSA MAIS',
    };
  }
  if (pathname.startsWith('/design-system')) {
    return {
      id: 'design-system',
      title: 'Sistema de Design',
      context: 'Tokens visuais, tipografia e biblioteca de componentes Lumina',
    };
  }
  return {
    id: 'dashboard',
    title: 'Visão geral',
    context: 'Resumo financeiro e fluxo recente da tesouraria',
  };
}

export function Layout({ children }) {
  const { user, logout, isTesoureira } = useAuth();
  const [accessCode, setAccessCode] = useState(null);

  useEffect(() => {
    let active = true;
    if (user?.churchId) {
      api
        .getChurch()
        .then((info) => {
          if (active) setAccessCode(info.church?.accessCode || null);
        })
        .catch(() => {});
    } else {
      setAccessCode(null);
    }
    return () => {
      active = false;
    };
  }, [user?.churchId]);
  const location = useLocation();
  const navigate = useNavigate();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  const meta = getPageMeta(location.pathname);
  const roleLabel = user?.role === 'fechamento' ? 'Fechamento' : 'Tesoureira';
  const roleBadgeVariant = user?.role === 'fechamento' ? 'despesa' : 'receita';

  const handleNav = (path) => {
    setMobileNavOpen(false);
    navigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderSidebarContent = (isMobile = false) => {
    const collapsed = !isMobile && sidebarCollapsed;
    const isTxActive = location.pathname.startsWith('/lancamentos');

    const renderNavButton = (item, activeOverride = false) => {
      const active =
        activeOverride ||
        (item.path === '/'
          ? location.pathname === '/' || location.pathname === '/dashboard'
          : location.pathname.startsWith(item.path));
      const Icon = item.Icon;

      return (
        <button
          key={item.id}
          type="button"
          onClick={() => handleNav(item.path)}
          title={item.label}
          className={`w-full flex items-center ${
            collapsed ? 'justify-center px-2' : 'justify-between px-3'
          } py-2.5 rounded-[10px] text-[14px] font-medium transition-colors lumina-focus ${
            active
              ? 'bg-[#E3EEE8] text-[#17483F]'
              : 'text-[#5C6B63] hover:bg-[#F6F8F6] hover:text-[#202D29]'
          }`}
        >
          <span className="flex items-center gap-3 min-w-0">
            <span className={active ? 'text-[#1E5B50]' : 'text-[#718078]'}>
              <Icon className="w-[18px] h-[18px] shrink-0" strokeWidth={1.75} />
            </span>
            {!collapsed && <span className="truncate">{item.label}</span>}
          </span>
          {!collapsed && item.tag && (
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#E5F0F3] text-[#15566A] font-medium">
              {item.tag}
            </span>
          )}
        </button>
      );
    };

    return (
      <div className="flex flex-col h-full bg-white border-r border-[#E5EBE7]">
        {/* Brand Header */}
        <div
          className={`flex items-center ${
            collapsed ? 'justify-center px-3' : 'justify-between px-4'
          } h-16 border-b border-[#E5EBE7]`}
        >
          <button
            type="button"
            onClick={() => handleNav('/')}
            className="flex items-center gap-2.5 text-left lumina-focus rounded-[8px]"
          >
            <LuminaLogo />
            {!collapsed && (
              <div className="leading-tight">
                <div className="text-[16px] font-semibold tracking-tight text-[#202D29]">Lumina</div>
                <div className="text-xs text-[#718078]">Tesouraria Eclesiástica</div>
              </div>
            )}
          </button>

          {!isMobile ? (
            !collapsed && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(true)}
                title="Recolher menu"
                aria-label="Recolher menu"
                className="p-1.5 rounded-[8px] text-[#718078] hover:bg-[#F6F8F6] hover:text-[#202D29] lumina-focus"
              >
                <PanelLeftClose className="w-4 h-4" strokeWidth={1.75} />
              </button>
            )
          ) : (
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="p-1.5 rounded-[8px] text-[#5C6B63] hover:bg-[#F6F8F6] lumina-focus"
              aria-label="Fechar menu"
            >
              <X className="w-4 h-4" strokeWidth={1.75} />
            </button>
          )}
        </div>

        {collapsed && (
          <div className="px-2 pt-3 flex justify-center">
            <button
              type="button"
              onClick={() => setSidebarCollapsed(false)}
              title="Expandir menu"
              aria-label="Expandir menu"
              className="p-2 rounded-[8px] text-[#718078] hover:bg-[#F6F8F6] hover:text-[#202D29] lumina-focus"
            >
              <PanelLeftOpen className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        )}

        {/* Main Navigation */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto" aria-label="Navegação principal">
          {!collapsed && (
            <div className="px-3 pb-1.5 text-xs font-medium text-[#718078] uppercase tracking-wider">
              Gestão
            </div>
          )}
          {NAV_ITEMS.map((item) =>
            renderNavButton(item, item.id === 'lancamentos' && isTxActive)
          )}

          <div className="my-4 border-t border-[#E5EBE7]" />
          {!collapsed && (
            <div className="px-3 pb-1.5 text-xs font-medium text-[#718078] uppercase tracking-wider">
              Planejamento &amp; Base
            </div>
          )}
          {SECONDARY_ITEMS.map((item) => renderNavButton(item))}
        </nav>

        {/* Active Profile Footer + Logout */}
        <div className="p-3 border-t border-[#E5EBE7] space-y-2">
          {!collapsed && accessCode && (
            <AccessCodeCard code={accessCode} />
          )}
          <div
            className={`flex items-center ${
              collapsed ? 'justify-center' : 'gap-3 px-2.5'
            } py-2 rounded-[10px] bg-[#FAFBF9] border border-[#E5EBE7]`}
          >
            <div className="w-8 h-8 rounded-full bg-[#E3EEE8] text-[#1E5B50] flex items-center justify-center text-xs font-semibold shrink-0">
              {getInitials(user?.nome)}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <div className="text-[13px] font-medium text-[#202D29] truncate">
                  {user?.nome || 'Usuária'}
                </div>
                <div className="text-xs text-[#718078] truncate">
                  {roleLabel} • {user?.churchNome || 'Igreja'}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={logout}
            title="Sair"
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-2' : 'justify-center gap-2 px-3'
            } py-2 rounded-[10px] text-[13px] font-medium text-[#5C6B63] border border-[#E5EBE7] hover:bg-[#FCECEC]/60 hover:text-[#B94C4C] hover:border-[#B94C4C]/30 transition-colors lumina-focus`}
          >
            <LogOut className="w-4 h-4 shrink-0" strokeWidth={1.75} />
            {!collapsed && <span>Sair</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="lumina-app min-h-screen flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          sidebarCollapsed ? 'w-[76px]' : 'w-[256px]'
        } sticky top-0 h-screen no-print`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Slide-over Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-40 lg:hidden no-print">
          <div
            className="fixed inset-0 bg-[#202D29]/35"
            onClick={() => setMobileNavOpen(false)}
          />
          <aside className="relative z-50 w-[272px] max-w-[85vw] h-full">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 bg-[#F6F8F6]/90 backdrop-blur-sm border-b border-[#E5EBE7] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 -ml-1 rounded-[10px] bg-white border border-[#E5EBE7] text-[#202D29] lumina-focus"
              aria-label="Abrir menu de navegação"
            >
              <Menu className="w-5 h-5" strokeWidth={1.75} />
            </button>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-[16px] sm:text-[18px] font-semibold text-[#202D29] truncate">
                  {meta.title}
                </h1>
                {meta.id === 'conciliacao' && <Badge variant="despesa">Proposta Futura</Badge>}
              </div>
              <p className="hidden sm:block text-xs text-[#718078] truncate">{meta.context}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:flex items-center gap-2 px-2.5 py-1 rounded-[10px] bg-white border border-[#E5EBE7] text-xs">
              <span className="font-medium text-[#202D29] max-w-[140px] truncate">{user?.nome}</span>
              <Badge variant={roleBadgeVariant}>{roleLabel}</Badge>
            </div>

            <button
              type="button"
              onClick={() => handleNav('/design-system')}
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[10px] text-xs font-medium border transition-colors lumina-focus ${
                meta.id === 'design-system'
                  ? 'bg-[#E3EEE8] border-[#1E5B50] text-[#17483F]'
                  : 'bg-white border-[#E5EBE7] text-[#5C6B63] hover:text-[#202D29]'
              }`}
            >
              <Palette className="w-4 h-4" strokeWidth={1.75} />
              <span className="hidden xl:inline">Design System</span>
            </button>

            {isTesoureira &&
              meta.id !== 'novo' &&
              meta.id !== 'editar' &&
              meta.id !== 'dashboard' &&
              meta.id !== 'lancamentos' && (
                <button
                  type="button"
                  onClick={() => handleNav('/lancamentos/novo')}
                  className="lumina-btn-primary px-3.5 py-1.5 text-[13px] inline-flex items-center gap-1.5 lumina-focus"
                >
                  <Plus className="w-4 h-4" strokeWidth={2} />
                  <span className="hidden sm:inline">Novo lançamento</span>
                </button>
              )}

            <button
              type="button"
              onClick={logout}
              title="Sair da conta"
              className="lumina-btn-secondary px-2.5 py-1.5 text-xs inline-flex items-center gap-1.5 text-[#5C6B63] hover:text-[#B94C4C] lumina-focus"
            >
              <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1280px] w-full mx-auto pb-24 lg:pb-10">
          {children}
        </main>

        {/* Mobile Bottom Quick Nav */}
        <nav
          className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-[#E5EBE7] px-2 py-1.5 flex items-center justify-around no-print"
          aria-label="Navegação rápida mobile"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              item.path === '/'
                ? location.pathname === '/' || location.pathname === '/dashboard'
                : location.pathname.startsWith(item.path);
            const Icon = item.Icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.path)}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-[8px] text-[12px] min-w-[56px] ${
                  active ? 'text-[#1E5B50] font-semibold' : 'text-[#718078]'
                }`}
              >
                <Icon className="w-[18px] h-[18px]" strokeWidth={1.75} />
                <span className="truncate max-w-[68px]">{item.label.split(' ')[0]}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

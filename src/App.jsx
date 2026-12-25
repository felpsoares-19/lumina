import React, { useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { Layout } from './components/Layout';
import { LuminaLogo } from './components/ui/LuminaLogo';
import { Footer } from './components/ui/Footer';
import { LoginPage } from './pages/LoginPage';
import { ChurchSetupPage } from './pages/ChurchSetupPage';
import { PrivacyPage } from './pages/PrivacyPage';
import { DashboardPage } from './pages/DashboardPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { TransactionFormPage } from './pages/TransactionFormPage';
import { MembersPage } from './pages/MembersPage';
import { ReceiptsPage } from './pages/ReceiptsPage';
import { ReportsPage } from './pages/ReportsPage';
import { ReconciliationPage } from './pages/ReconciliationPage';
import { DesignSystemPage } from './pages/DesignSystemPage';

function AppRoutes() {
  const { user, loading } = useAuth();
  const [selectedMonth, setSelectedMonth] = useState('2026-12');
  const location = useLocation();

  // Página pública de privacidade/termos (acessível sem login)
  if (location.pathname === '/privacidade') {
    return <PrivacyPage />;
  }

  if (loading) {
    return (
      <div className="lumina-app min-h-screen flex flex-col items-center justify-center gap-3 p-6">
        <LuminaLogo className="w-10 h-10" />
        <p className="text-[13px] text-[#5C6B63]">Carregando sessão da tesouraria...</p>
      </div>
    );
  }

  if (!user) {
    return <LoginPage />;
  }

  // Sem vínculo com um espaço de igreja: criar ou entrar com código
  if (!user.churchId) {
    return <ChurchSetupPage />;
  }

  return (
    <Layout>
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage selectedMonth={selectedMonth} onSelectMonth={setSelectedMonth} />
          }
        />
        <Route
          path="/dashboard"
          element={
            <DashboardPage selectedMonth={selectedMonth} onSelectMonth={setSelectedMonth} />
          }
        />
        <Route
          path="/lancamentos"
          element={
            <TransactionsPage selectedMonth={selectedMonth} onSelectMonth={setSelectedMonth} />
          }
        />
        <Route
          path="/lancamentos/novo"
          element={
            <TransactionFormPage selectedMonth={selectedMonth} onSelectMonth={setSelectedMonth} />
          }
        />
        <Route
          path="/lancamentos/:id/editar"
          element={
            <TransactionFormPage selectedMonth={selectedMonth} onSelectMonth={setSelectedMonth} />
          }
        />
        <Route path="/membros" element={<MembersPage />} />
        <Route path="/comprovantes" element={<ReceiptsPage />} />
        <Route path="/relatorios" element={<ReportsPage />} />
        <Route
          path="/conciliacao"
          element={
            <ReconciliationPage selectedMonth={selectedMonth} onSelectMonth={setSelectedMonth} />
          }
        />
        <Route path="/design-system" element={<DesignSystemPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Layout>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <div className="flex flex-col min-h-screen">
            <AppRoutes />
            <Footer />
          </div>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

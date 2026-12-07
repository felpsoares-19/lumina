import React from 'react';

// Captura erros de render e exibe a mensagem na tela em vez de uma
// página branca — essencial para diagnosticar problemas em produção.
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    // Sem telemetria; o usuário pode copiar a mensagem da tela.
    console.error('Erro de render:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="lumina-app min-h-screen flex flex-col items-center justify-center p-6">
          <div className="lumina-card p-6 max-w-lg w-full space-y-3">
            <h1 className="text-[16px] font-semibold text-[#202D29]">
              Algo deu errado no app
            </h1>
            <p className="text-[13px] text-[#5C6B63]">
              A mensagem abaixo ajuda a identificar o problema — copie e envie ao
              suporte se persistir.
            </p>
            <pre className="text-xs bg-[#FAFBF9] border border-[#E5EBE7] rounded-[10px] p-3 overflow-auto max-h-48 whitespace-pre-wrap text-[#B94C4C]">
              {String(this.state.error?.message || this.state.error)}
            </pre>
            <button
              type="button"
              onClick={() => {
                this.setState({ error: null });
                window.location.href = '/';
              }}
              className="lumina-btn-primary w-full py-2.5"
            >
              Recarregar o app
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

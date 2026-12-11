import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Erro no aplicativo:", error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-background text-foreground">
          <div className="w-full max-w-sm text-center space-y-4">
            <div className="mx-auto w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-orange-600" />
            </div>
            <h1 className="text-lg font-bold">Algo deu errado</h1>
            <p className="text-sm text-muted-foreground">
              O aplicativo encontrou um problema ao carregar. Seus dados continuam salvos.{this.state.error?.message ? ` Detalhe: ${this.state.error.message}` : ""}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold flex items-center justify-center gap-2 select-none"
            >
              <RefreshCw className="w-4 h-4" /> Recarregar
            </button>
            <button
              type="button"
              onClick={() => { window.location.assign(`${import.meta.env.BASE_URL}#/`); }}
              className="w-full h-11 rounded-xl border text-sm font-medium select-none"
            >
              Voltar ao início
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
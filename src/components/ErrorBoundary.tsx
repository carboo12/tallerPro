import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface EBState {
  hasError: boolean;
  error: Error | null;
}

interface EBProps {
  children: React.ReactNode;
}

class ErrorBoundaryClass extends React.Component<EBProps, EBState> {
  constructor(props: EBProps) {
    super(props);
    (this as any).state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): EBState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error("[ErrorBoundary]", error, info.componentStack);
  }

  render() {
    const st = (this as any).state as EBState;
    const pr = (this as any).props as EBProps;
    if (!st.hasError) return pr.children;
    return (
      <div className="min-h-screen bg-[#0b0f19] text-slate-100 flex items-center justify-center p-8">
        <div className="max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 rounded-2xl bg-rose-600/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto">
            <AlertTriangle className="w-10 h-10" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">Algo salio mal</h1>
            <p className="text-sm text-slate-400 mt-2">Ocurrio un error inesperado. Los datos estan seguros.</p>
          </div>
          {st.error && (
            <div className="bg-slate-900/80 border border-white/10 rounded-xl p-4 text-left">
              <p className="text-xs font-mono text-rose-300 break-words">{st.error.message}</p>
            </div>
          )}
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-sm transition shadow-lg shadow-indigo-600/30"
          >
            <RefreshCw className="w-4 h-4" />
            Recargar Aplicacion
          </button>
        </div>
      </div>
    );
  }
}

export const ErrorBoundary: React.FC<EBProps> = ({ children }) => {
  return <ErrorBoundaryClass>{children}</ErrorBoundaryClass>;
};

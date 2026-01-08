
import React, { ErrorInfo, ReactNode } from 'react';

interface Props {
  // Children are optional React components to be wrapped
  children?: ReactNode;
  theme?: 'gold' | 'silver';
}

interface State {
  hasError: boolean;
  error: Error | null;
}

/**
 * ErrorBoundary component to catch and handle frontend crashes gracefully.
 * Extending React.Component with Props and State interfaces ensures proper inheritance of setState and props.
 */
class ErrorBoundary extends React.Component<Props, State> {
  // Explicit state initialization
  public state: State = {
    hasError: false,
    error: null
  };

  // Static method required by React to update state after an error is thrown
  public static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  // Lifecycle method for side-effects after an error is caught
  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log the error to an error reporting service for telemetry
    console.error('Uncaught error:', error, errorInfo);
  }

  // Arrow function ensures 'this' context points to the class instance for setState access
  private handleReset = () => {
    // Accessing setState from the base React.Component class
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  public render() {
    // Destructuring state and props from 'this' which is guaranteed by React.Component inheritance
    if (this.state.hasError) {
      const isGold = this.props.theme === 'gold';
      const bgClass = isGold ? "bg-[#451a03]" : "bg-[#cbd5e1]";
      const textColor = isGold ? "text-amber-50" : "text-slate-900";
      const cardBg = isGold ? "bg-amber-950/80 border-amber-900" : "bg-white/80 border-slate-300";

      return (
        <div className={`fixed inset-0 z-[500] flex items-center justify-center p-8 transition-colors duration-700 ${bgClass}`}>
          <div className={`${cardBg} w-full max-w-xl p-12 rounded-[3rem] border-2 shadow-3xl backdrop-blur-3xl text-center brushed-metal animate-in zoom-in-95 duration-500`}>
            <div className={`w-20 h-20 rounded-3xl mx-auto mb-8 flex items-center justify-center ${isGold ? 'bg-amber-500 text-amber-950' : 'bg-slate-700 text-white shadow-xl'}`}>
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><path d="M12 9v4"/><path d="M12 17h.01"/></svg>
            </div>
            <h1 className={`text-3xl font-black uppercase tracking-tighter mb-4 ${textColor}`}>Neural Link Interrupted</h1>
            <p className={`text-sm opacity-60 mb-8 leading-relaxed font-medium ${isGold ? 'text-amber-100' : 'text-slate-700'}`}>
              The network encountered an unexpected synchronization error. Our automated telemetry has logged the event.
            </p>
            <div className="flex flex-col gap-3">
              <button 
                onClick={this.handleReset}
                className={`w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all transform hover:scale-[1.02] active:scale-95 ${isGold ? 'bg-amber-500 text-amber-950 hover:bg-amber-400' : 'bg-slate-700 text-white hover:bg-slate-800 shadow-xl'}`}
              >
                Re-initialize Core Node
              </button>
              <button 
                onClick={() => window.location.href = '/'}
                className={`w-full py-4 rounded-2xl font-black text-[10px] uppercase tracking-widest transition-all border ${isGold ? 'bg-white/5 border-white/10 text-amber-500 hover:bg-white/10' : 'bg-slate-100 border-slate-300 text-slate-500 hover:bg-slate-200'}`}
              >
                Return to Primary Relay
              </button>
            </div>
            {this.state.error && (
              <details className="mt-8 text-left opacity-20 hover:opacity-100 transition-opacity">
                <summary className="text-[8px] font-black uppercase tracking-widest cursor-pointer mb-2">Technical Telemetry</summary>
                <pre className="text-[10px] p-4 bg-black/40 rounded-xl overflow-auto max-h-32 no-scrollbar font-mono">
                  {this.state.error.message}
                </pre>
              </details>
            )}
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

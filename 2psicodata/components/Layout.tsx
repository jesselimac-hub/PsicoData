import React from 'react';
import { BrainCircuit } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeView: string;
  onNavigate: (view: any) => void;
}

const Layout: React.FC<LayoutProps> = ({ children, activeView, onNavigate }) => {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-slate-900 via-[#0f172a] to-black text-white selection:bg-brand-500 selection:text-white overflow-x-hidden">
      {/* Background Blobs */}
      <div className="fixed top-0 left-0 w-full h-full overflow-hidden -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-brand-500/20 rounded-full blur-[128px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-purple-500/20 rounded-full blur-[128px] animate-pulse delay-1000"></div>
      </div>

      {/* Header */}
      <nav className="fixed top-0 w-full z-50 glass-panel border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            
            {/* Logo Area with Partnership */}
            <div className="flex items-center gap-4">
              {/* PsicoData Logo */}
              <div className="flex items-center gap-2 cursor-pointer group" onClick={() => onNavigate('LANDING')}>
                <div className="p-2 bg-brand-500/20 rounded-lg border border-brand-500/30 group-hover:bg-brand-500/30 transition-colors">
                  <BrainCircuit className="w-6 h-6 text-brand-500" />
                </div>
                <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400 hidden sm:block">
                  PsicoData
                </span>
              </div>

              {/* Partnership Divider */}
              <div className="h-8 w-[1px] bg-white/10 mx-1"></div>

              {/* CST Medicina do Trabalho Badge (CSS Recreation) */}
              <div className="bg-white/95 px-3 py-1.5 rounded-md flex flex-col items-center justify-center shadow-lg shadow-emerald-500/10 hover:scale-105 transition-transform duration-300 cursor-default select-none border border-white/20">
                  <span className="text-[#009146] font-black text-xl leading-none tracking-tighter font-sans">CST</span>
                  <span className="text-[#009146] text-[5px] font-bold uppercase tracking-widest leading-none mt-[1px]">Medicina do Trabalho</span>
              </div>
            </div>

            <div className="flex gap-4">
              {activeView !== 'DASHBOARD' && activeView !== 'LOGIN' && (
                 <button 
                  onClick={() => onNavigate('LOGIN')}
                  className="text-sm text-slate-400 hover:text-white transition-colors"
                >
                  Área RH
                </button>
              )}
               {activeView === 'DASHBOARD' && (
                 <button 
                  onClick={() => onNavigate('LANDING')}
                  className="text-sm text-red-400 hover:text-red-300 transition-colors"
                >
                  Sair
                </button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="pt-24 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-[calc(100vh-6rem)] flex flex-col items-center justify-center">
        {children}
      </main>

      {/* Footer */}
      <footer className="w-full text-center py-6 text-slate-600 text-sm">
        <p>© 2024 PsicoData x CST. Dados protegidos e anonimizados. LGPD Compliant.</p>
      </footer>
    </div>
  );
};

export default Layout;
import React, { useState, useEffect } from 'react';
import { Lock, ShieldCheck, Loader2 } from 'lucide-react';
import { saveSession, checkSession } from '../services/storageService';

interface LoginProps {
  onSuccess: () => void;
}

const Login: React.FC<LoginProps> = ({ onSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(true);

  // Check for existing valid session on mount
  useEffect(() => {
    const verifySession = async () => {
      // Small delay to ensure smooth transition/animation if needed, 
      // but primarily checks localStorage synchronously
      const isValid = checkSession();
      if (isValid) {
        onSuccess();
      } else {
        // Minimum loading time for better UX (prevents instant flash)
        setTimeout(() => setChecking(false), 500);
      }
    };
    verifySession();
  }, [onSuccess]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Allow any email, but require a simple password for "security" simulation
    // For this demo, we'll accept any password that is at least 4 chars
    if (email && password.length >= 4) {
      saveSession(email); // Saves session with the specific email
      onSuccess();
    } else {
      setError('Por favor, insira um e-mail válido e uma senha com pelo menos 4 caracteres.');
    }
  };

  if (checking) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4 animate-in fade-in duration-500">
        <div className="relative">
          <div className="absolute inset-0 bg-brand-500/20 blur-xl rounded-full"></div>
          <Loader2 className="w-12 h-12 text-brand-500 animate-spin relative z-10" />
        </div>
        <p className="text-slate-400 text-sm font-medium animate-pulse">Verificando credenciais criptografadas...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md animate-in slide-in-from-bottom-4 duration-500">
      <div className="glass-panel p-8 rounded-2xl shadow-2xl border border-white/10 relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none"></div>

        <div className="text-center mb-8 relative z-10">
          <div className="inline-flex p-3 bg-brand-500/10 rounded-xl mb-4 border border-brand-500/20 shadow-lg shadow-brand-500/10">
            <Lock className="w-8 h-8 text-brand-500" />
          </div>
          <h2 className="text-2xl font-bold text-white tracking-tight">Portal RH</h2>
          <p className="text-slate-400 mt-2 text-sm">Acesso seguro aos dashboards estratégicos</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Email Corporativo</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3.5 rounded-xl glass-input text-white placeholder-slate-500 transition-all focus:ring-2 focus:ring-brand-500/50"
              placeholder="admin@psicodata.com"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Senha de Acesso</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3.5 rounded-xl glass-input text-white placeholder-slate-500 transition-all focus:ring-2 focus:ring-brand-500/50"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-red-400 text-sm">
              <ShieldCheck className="w-4 h-4" />
              {error}
            </div>
          )}

          <button 
            type="submit"
            className="w-full py-3.5 px-4 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-bold rounded-xl shadow-lg shadow-brand-500/25 transition-all hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2"
          >
            Acessar Dashboard
          </button>
        </form>
        
        <div className="mt-8 pt-6 border-t border-white/5 text-center">
          <p className="text-xs text-slate-500 flex items-center justify-center gap-1">
            <ShieldCheck className="w-3 h-3" />
            Sessão segura ativa por 2 horas
          </p>
          <p className="text-[10px] text-slate-600 mt-2 font-mono">
            Demo: admin@psicodata.com / admin
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
import React, { useState, useEffect } from 'react';
import Layout from './components/Layout';
import Survey from './components/Survey';
import Dashboard from './components/Dashboard';
import Login from './components/Login';
import { ViewState } from './types';
import { CheckCircle2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { checkSession, clearSession } from './services/storageService';

// Configuração do Cliente (Simulação)
const CLIENT_NAME = "TCL Tecnologias e Construções LTDA";
const PARTNER_NAME = "CST Medicina do Trabalho";

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('LANDING');
  const [currentHrEmail, setCurrentHrEmail] = useState<string | null>(null);
  const [targetCompanyEmail, setTargetCompanyEmail] = useState('');

  useEffect(() => {
    // Check session on mount
    const email = checkSession();
    if (email) {
      setCurrentHrEmail(email);
      setView('DASHBOARD');
    }
  }, []);

  const handleNavigate = (targetView: ViewState) => {
    // If navigating from Dashboard to Landing, assume it's a Logout action
    if (view === 'DASHBOARD' && targetView === 'LANDING') {
      clearSession();
      setCurrentHrEmail(null);
    }
    setView(targetView);
  };

  const handleLoginSuccess = () => {
    const email = checkSession();
    if (email) {
      setCurrentHrEmail(email);
      setView('DASHBOARD');
    }
  };

  const startSurvey = () => {
    if (!targetCompanyEmail) {
      alert("Por favor, insira o e-mail do RH/Empresa para continuar.");
      return;
    }
    setView('SURVEY');
  };

  const renderContent = () => {
    switch (view) {
      case 'LANDING':
        return (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-4xl px-6 mx-auto pt-12"
          >
            <div className="inline-block mb-4 px-4 py-1.5 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-sm font-medium">
              Psicologia Organizacional & Data Science
            </div>
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 tracking-tight">
              Sua voz importa para um ambiente <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-500">mais saudável.</span>
            </h1>
            <p className="text-lg text-slate-400 mb-4 leading-relaxed max-w-2xl mx-auto">
              O PsicoData, em parceria com a <strong>{PARTNER_NAME}</strong>, ajuda a <strong>{CLIENT_NAME}</strong> a entender os níveis de satisfação e estresse. 
            </p>
            <p className="text-lg text-slate-400 mb-8 leading-relaxed">
              O PsicoData ajuda a <strong>{CLIENT_NAME}</strong> a entender os níveis de satisfação e estresse. 
              Sua participação é 100% anônima, segura e leva menos de 1 minuto.
            </p>

            <div className="max-w-md mx-auto mb-8">
              <label className="block text-sm font-medium text-slate-400 mb-2 text-left">Código da Empresa (E-mail do RH)</label>
              <input 
                type="email" 
                value={targetCompanyEmail}
                onChange={(e) => setTargetCompanyEmail(e.target.value)}
                placeholder="ex: rh@empresa.com.br"
                className="w-full p-4 rounded-xl bg-slate-800/50 border border-white/10 text-white focus:outline-none focus:border-brand-500 transition-colors"
              />
              <p className="text-xs text-slate-500 mt-2 text-left">Insira o e-mail do RH responsável para direcionar sua avaliação.</p>
            </div>

            <button 
              onClick={startSurvey}
              className="group relative inline-flex items-center justify-center px-8 py-4 bg-white text-slate-900 font-bold rounded-full text-lg shadow-[0_0_20px_rgba(255,255,255,0.3)] hover:shadow-[0_0_30px_rgba(255,255,255,0.5)] transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={!targetCompanyEmail}
            >
              Começar Avaliação
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <div className="mt-8 flex justify-center gap-8 text-sm text-slate-500">
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-emerald-500"/> 100% Anônimo</span>
              <span className="flex items-center gap-1"><CheckCircle2 className="w-4 h-4 text-emerald-500"/> Dados Criptografados</span>
            </div>
          </motion.div>
        );

      case 'SURVEY':
        return <Survey companyName={CLIENT_NAME} hrEmail={targetCompanyEmail} onComplete={() => setView('SUCCESS')} onCancel={() => setView('LANDING')} />;

      case 'SUCCESS':
        return (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-center max-w-lg"
          >
            <div className="w-24 h-24 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-12 h-12 text-emerald-500" />
            </div>
            <h2 className="text-3xl font-bold text-white mb-4">Obrigado pela colaboração!</h2>
            <p className="text-slate-400 mb-8">
              Seus dados foram enviados com sucesso e anonimizados. Agradecemos por ajudar a construir um ambiente de trabalho melhor na {CLIENT_NAME}.
            </p>
            <div className="bg-white/5 border border-white/10 p-6 rounded-xl text-left mb-8">
              <h4 className="text-white font-semibold mb-2">Importante:</h4>
              <p className="text-sm text-slate-400">
                Se você está se sentindo sobrecarregado, lembre-se que temos canais de apoio disponíveis. Entre em contato com o RH para saber mais sobre o Programa de Apoio ao Colaborador.
              </p>
            </div>
            <button 
              onClick={() => setView('LANDING')}
              className="text-brand-400 hover:text-brand-300 font-medium transition-colors"
            >
              Voltar ao início
            </button>
          </motion.div>
        );

      case 'LOGIN':
        return <Login onSuccess={handleLoginSuccess} />;

      case 'DASHBOARD':
        return <Dashboard companyName={CLIENT_NAME} hrEmail={currentHrEmail || ''} onLogout={() => handleNavigate('LANDING')} />;
    }
  };

  return (
    <Layout activeView={view} onNavigate={handleNavigate}>
      {renderContent()}
    </Layout>
  );
};

export default App;
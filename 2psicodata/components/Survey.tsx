import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QUESTIONS } from '../constants';
import { Sector, SurveyResponse } from '../types';
import { saveResponse } from '../services/storageService';
import { ChevronRight, CheckCircle2, AlertCircle, Building2, ShieldCheck } from 'lucide-react';

interface SurveyProps {
  companyName: string;
  hrEmail: string;
  onComplete: () => void;
  onCancel: () => void;
}

const Survey: React.FC<SurveyProps> = ({ companyName, hrEmail, onComplete, onCancel }) => {
  const [step, setStep] = useState(0);
  const [selectedSector, setSelectedSector] = useState<Sector | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Calculate total steps: 1 (Sector) + Questions
  const totalSteps = 1 + QUESTIONS.length;
  const progress = ((step + 1) / totalSteps) * 100;

  const handleSectorSelect = (sector: Sector) => {
    setSelectedSector(sector);
    setStep(prev => prev + 1);
  };

  const handleAnswer = (score: number) => {
    // Current question index is step - 1 (because step 0 is sector)
    const questionIndex = step - 1;
    const question = QUESTIONS[questionIndex];
    setAnswers(prev => ({ ...prev, [question.id]: score }));

    if (step < totalSteps - 1) {
      setTimeout(() => setStep(prev => prev + 1), 250); // Slight delay for better UX
    } else {
      handleSubmit(score); // Pass the last score to include it
    }
  };

  const handleSubmit = async (lastScore: number) => {
    if (!selectedSector) return;
    setIsSubmitting(true);

    const finalAnswers = { ...answers, [QUESTIONS[QUESTIONS.length - 1].id]: lastScore };
    
    // Calculate risk
    const scores = Object.values(finalAnswers) as number[];
    const avg = scores.reduce((a, b) => a + b, 0) / scores.length;

    const payload: SurveyResponse = {
      id: crypto.randomUUID(),
      sector: selectedSector,
      answers: finalAnswers,
      timestamp: new Date().toISOString(),
      riskScore: Number(avg.toFixed(2))
    };

    await saveResponse(payload, hrEmail);
    setIsSubmitting(false);
    onComplete();
  };

  const handleBack = () => {
    if (step > 0) {
      setStep(prev => prev - 1);
    }
  };

  return (
    <div className="w-full max-w-2xl">
      {/* Modern Company Badge */}
      <div className="flex justify-center mb-8">
        <div className="relative group">
          <div className="absolute inset-0 bg-brand-500 rounded-full blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
          <div className="relative bg-slate-900/80 backdrop-blur-xl border border-white/10 px-6 py-2 rounded-full flex items-center gap-3 shadow-xl">
             <div className="p-1.5 bg-brand-500/20 rounded-full border border-brand-500/30">
               <Building2 className="w-3.5 h-3.5 text-brand-400" />
             </div>
             <div className="h-4 w-[1px] bg-white/10"></div>
             <div className="flex flex-col">
               <span className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold leading-none mb-0.5">Colaborador</span>
               <span className="text-sm font-bold text-white tracking-tight leading-none">{companyName}</span>
             </div>
             <div className="ml-2 pl-3 border-l border-white/10 hidden sm:flex items-center gap-1.5 text-xs text-emerald-400/80">
                <ShieldCheck className="w-3 h-3" />
                <span>Seguro</span>
             </div>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="mb-8 w-full bg-slate-800 rounded-full h-2 overflow-hidden">
        <motion.div 
          className="bg-brand-500 h-full rounded-full shadow-[0_0_10px_rgba(99,102,241,0.5)]"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      <div className="glass-panel p-8 rounded-2xl shadow-2xl relative overflow-hidden border-t border-white/10">
        {/* Decorative top gradient */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-brand-500 to-transparent opacity-50"></div>

        <AnimatePresence mode="wait">
          {/* STEP 0: SECTOR SELECTION */}
          {step === 0 && (
            <motion.div
              key="sector-step"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-white">Qual é o seu setor?</h2>
                <p className="text-slate-400">Esta informação é usada apenas para estatísticas de grupo. Sua resposta é 100% anônima.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {Object.values(Sector).map((sector) => (
                  <button
                    key={sector}
                    onClick={() => handleSectorSelect(sector)}
                    className="p-4 rounded-xl border border-white/10 hover:border-brand-500 hover:bg-brand-500/10 transition-all text-left text-slate-200 font-medium group flex items-center justify-between"
                  >
                    {sector}
                    <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-brand-500" />
                  </button>
                ))}
              </div>
            </motion.div>
          )}

          {/* QUESTIONS STEPS */}
          {step > 0 && step <= totalSteps && (
            <motion.div
              key={`question-${step}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              {isSubmitting ? (
                <div className="flex flex-col items-center justify-center py-12 space-y-4">
                  <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-slate-300">Anonimizando e salvando dados...</p>
                </div>
              ) : (
                <>
                  <div className="space-y-2">
                    <span className="text-brand-500 text-sm font-semibold tracking-wider uppercase flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-brand-500 animate-pulse"></span>
                      {QUESTIONS[step - 1].category}
                    </span>
                    <h2 className="text-2xl font-bold text-white leading-relaxed">
                      {QUESTIONS[step - 1].text}
                    </h2>
                  </div>

                  <div className="grid grid-cols-5 gap-2 sm:gap-4">
                    {[1, 2, 3, 4, 5].map((score) => (
                      <button
                        key={score}
                        onClick={() => handleAnswer(score)}
                        className={`
                          group relative p-4 rounded-xl border border-white/10 transition-all
                          hover:bg-brand-500 hover:border-brand-500 hover:scale-105
                          flex flex-col items-center justify-center gap-2
                        `}
                      >
                        <span className="text-xl sm:text-2xl font-bold text-slate-300 group-hover:text-white transition-colors">
                          {score}
                        </span>
                        <span className="text-[10px] sm:text-xs text-slate-500 group-hover:text-white/80 uppercase font-medium tracking-wide">
                          {score === 1 ? 'Nunca' : score === 5 ? 'Sempre' : ''}
                        </span>
                      </button>
                    ))}
                  </div>
                  
                  <div className="flex justify-between items-center text-xs text-slate-500 pt-4 border-t border-white/5">
                    <span>1 = Discordo totalmente / Nunca</span>
                    <span>5 = Concordo totalmente / Sempre</span>
                  </div>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      
      <div className="mt-6 flex justify-between items-center px-4">
        {step > 0 && !isSubmitting ? (
          <button 
            onClick={handleBack}
            className="text-slate-400 hover:text-white text-sm transition-colors flex items-center gap-1"
          >
            <ChevronRight className="w-4 h-4 rotate-180" />
            Voltar
          </button>
        ) : (
          <div></div> // Spacer
        )}

        <button 
          onClick={onCancel}
          className="text-slate-500 hover:text-slate-300 text-sm transition-colors"
        >
          Cancelar avaliação
        </button>
      </div>
    </div>
  );
};

export default Survey;
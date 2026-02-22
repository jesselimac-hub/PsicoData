import { Question, Sector, SurveyResponse } from './types';

export const QUESTIONS: Question[] = [
  {
    id: 1,
    text: "Com que frequência você sente que tem tarefas demais para o tempo disponível?",
    category: "Carga de Trabalho"
  },
  {
    id: 2,
    text: "Você tem autonomia para decidir como realizar o seu trabalho?",
    category: "Autonomia"
  },
  {
    id: 3,
    text: "Você sente que recebe apoio suficiente da sua liderança imediata?",
    category: "Suporte Social"
  },
  {
    id: 4,
    text: "Com que frequência o trabalho afeta negativamente seu sono ou descanso?",
    category: "Estresse"
  },
  {
    id: 5,
    text: "Você se sente confortável para expressar suas opiniões sem medo de represálias?",
    category: "Suporte Social"
  },
  {
    id: 6,
    text: "Sua liderança direta oferece feedback construtivo e apoio para o seu desenvolvimento?",
    category: "Liderança"
  },
  {
    id: 7,
    text: "O ambiente de trabalho é respeitoso e livre de comportamentos hostis?",
    category: "Clima Organizacional"
  },
  {
    id: 8,
    text: "Você se sente seguro(a) para relatar dificuldades ou erros sem medo de julgamento?",
    category: "Segurança Psicológica"
  }
];

// Start with empty data as requested
export const INITIAL_DATA: SurveyResponse[] = [];
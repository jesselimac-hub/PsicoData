export enum Sector {
  FINANCEIRO = 'Financeiro',
  VENDAS = 'Vendas',
  TI = 'Tecnologia (TI)',
  RH = 'Recursos Humanos',
  OPERACIONAL = 'Operacional',
  MARKETING = 'Marketing'
}

export interface Question {
  id: number;
  text: string;
  category: 'Carga de Trabalho' | 'Autonomia' | 'Suporte Social' | 'Estresse' | 'Liderança' | 'Clima Organizacional' | 'Segurança Psicológica';
}

export interface SurveyResponse {
  id: string; // Random anonymous ID for internal checking only
  sector: Sector;
  answers: Record<number, number>; // questionId -> score (1-5)
  timestamp: string;
  riskScore: number; // Calculated average
}

export interface AggregatedData {
  sector: Sector;
  avgRisk: number;
  responseCount: number;
  highRiskCount: number;
}

export type ViewState = 'LANDING' | 'SURVEY' | 'SUCCESS' | 'LOGIN' | 'DASHBOARD';
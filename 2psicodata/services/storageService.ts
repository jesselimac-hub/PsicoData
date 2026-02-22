import { SurveyResponse, AggregatedData, Sector } from '../types';
import { INITIAL_DATA, QUESTIONS } from '../constants';

const STORAGE_KEY_PREFIX = 'psicodata_responses_';
const SESSION_KEY = 'psicodata_session';
const SESSION_DURATION = 1000 * 60 * 60 * 2; // 2 hours

const getStorageKey = (hrEmail: string) => `${STORAGE_KEY_PREFIX}${hrEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;

export const saveResponse = async (response: SurveyResponse, hrEmail: string): Promise<void> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 800));

  const key = getStorageKey(hrEmail);
  const existing = getResponses(hrEmail);
  const updated = [...existing, response];
  localStorage.setItem(key, JSON.stringify(updated));
};

export const getResponses = (hrEmail: string): SurveyResponse[] => {
  const key = getStorageKey(hrEmail);
  const data = localStorage.getItem(key);
  if (!data) {
    // Return empty array for new emails (no initial seed data for new accounts to keep them clean)
    // Or we could seed it if requested, but "separate databases" implies clean slate usually.
    // Let's return empty to respect "separate databases".
    return [];
  }
  return JSON.parse(data);
};

export const clearAllData = (hrEmail: string): void => {
  const key = getStorageKey(hrEmail);
  localStorage.setItem(key, JSON.stringify([]));
};

export const getAggregatedData = (
  hrEmail: string, 
  categoryFilter: string = 'Todas',
  startDate?: string,
  endDate?: string
): AggregatedData[] => {
  const responses = getResponses(hrEmail);
  const map = new Map<Sector, { totalRisk: number; count: number; highRiskCount: number }>();

  // Initialize all sectors
  Object.values(Sector).forEach(sector => {
    map.set(sector, { totalRisk: 0, count: 0, highRiskCount: 0 });
  });

  // Identify relevant question IDs based on filter
  const targetQuestionIds = categoryFilter === 'Todas'
    ? QUESTIONS.map(q => q.id)
    : QUESTIONS.filter(q => q.category === categoryFilter).map(q => q.id);

  responses.forEach(r => {
    // Date Filtering
    if (startDate && new Date(r.timestamp) < new Date(startDate)) return;
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // Include the entire end day
      if (new Date(r.timestamp) > end) return;
    }

    const current = map.get(r.sector);
    if (current) {
        // Filter answers to only those in the target category
        const scores: number[] = [];
        targetQuestionIds.forEach(id => {
            if (r.answers[id] !== undefined) {
                scores.push(r.answers[id]);
            }
        });

        // Only count this response if it has answers for the selected category
        if (scores.length > 0) {
            const avg = scores.reduce((sum, val) => sum + val, 0) / scores.length;
            current.totalRisk += avg;
            current.count += 1;
            if (avg >= 4.0) {
                current.highRiskCount += 1;
            }
        }
    }
  });

  return Array.from(map.entries()).map(([sector, data]) => ({
    sector,
    avgRisk: data.count > 0 ? Number((data.totalRisk / data.count).toFixed(2)) : 0,
    responseCount: data.count,
    highRiskCount: data.highRiskCount
  }));
};

// Check if a specific sector is critical
export const isCritical = (sectorData: AggregatedData): boolean => {
  return sectorData.avgRisk >= 4.0 || (sectorData.responseCount > 0 && (sectorData.highRiskCount / sectorData.responseCount) > 0.4);
};

// --- Session Management ---

export const saveSession = (email: string) => {
  const expiry = new Date().getTime() + SESSION_DURATION;
  localStorage.setItem(SESSION_KEY, JSON.stringify({ email, expiry }));
};

export const checkSession = (): string | null => {
  const session = localStorage.getItem(SESSION_KEY);
  if (!session) return null;
  try {
    const { email, expiry } = JSON.parse(session);
    if (new Date().getTime() < expiry) {
      return email;
    }
    return null;
  } catch {
    return null;
  }
};

export const clearSession = () => {
  localStorage.removeItem(SESSION_KEY);
};
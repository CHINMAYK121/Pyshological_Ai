
export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  text: string;
  timestamp: number;
  emotionEmoji?: string;
}

export interface Session {
  id: string;
  date: string;
  messages: Message[];
  analysis?: AnalysisResult;
}

export interface AnalysisResult {
  sentimentScore: number; // -100 to 100
  emotionalTone: number; // 0 to 100 (Sad -> Happy)
  authenticity: number; // 0 to 100
  analytical: number; // 0 to 100
  severity: 'low' | 'medium' | 'high' | 'critical';
  summary: string;
  flaggedKeywords: string[];
}

export interface AssessmentQuestion {
  id: number;
  question: string;
  options: string[];
}

export interface AssessmentAnswer {
  questionId: number;
  question: string;
  answer: string;
}

export enum AppState {
  LOGIN = 'LOGIN',
  TERMS = 'TERMS',
  LIWC_INTRO = 'LIWC_INTRO',
  LIWC_TEST = 'LIWC_TEST',
  MAIN_APP = 'MAIN_APP' // Contains Chat, Dashboard, History
}

export interface UserProfile {
  name: string;
  email: string;
  baselineAnalysis?: AnalysisResult;
  assessmentAnswers?: AssessmentAnswer[];
}

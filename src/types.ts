export type QuestionType = 'rating' | 'select' | 'text';

export type Choice = { 
  id: string; 
  label: string; 
};

export type Question = {
  id: string;
  type: QuestionType;
  prompt: string;
  required: boolean;
  helpText?: string;
  choices?: Choice[];    // rating scale options
};

export type Survey = {
  id: string;
  title: string;
  questions: Question[];
  status: 'draft' | 'published' | 'scheduled';
  audience?: string;
  scheduledDate?: string; // ISO date string for scheduled surveys
};

export type ToastType = 'success' | 'error' | 'info';

export type Toast = {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
};

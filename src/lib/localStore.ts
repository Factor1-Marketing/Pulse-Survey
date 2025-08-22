import { Survey } from '../types';

const STORAGE_KEYS = {
  SURVEYS: 'hr-pulse-surveys',
  VERSION: 'hr-pulse-version'
} as const;

const CURRENT_VERSION = '1.0.0';

// Initialize with seed data if no data exists
const seedData = (): { surveys: Survey[] } => {
  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  const nextWeek = new Date(now);
  nextWeek.setDate(now.getDate() + 7);

  const surveys: Survey[] = [
    {
      id: 'survey-1703123456789',
      title: 'Employee Engagement Survey Q4 2024',
      questions: [
        {
          id: 'q1',
          type: 'rating',
          prompt: 'I would recommend Culture Amp as a great place to work',
          required: true,
          choices: [
            { id: '1', label: 'Strongly disagree' },
            { id: '2', label: 'Disagree' },
            { id: '3', label: 'Neither agree nor disagree' },
            { id: '4', label: 'Agree' },
            { id: '5', label: 'Strongly agree' }
          ]
        },
        {
          id: 'q2',
          type: 'select',
          prompt: 'How often do you feel stressed at work?',
          required: true,
          choices: [
            { id: '1', label: 'Never' },
            { id: '2', label: 'Rarely' },
            { id: '3', label: 'Sometimes' },
            { id: '4', label: 'Often' },
            { id: '5', label: 'Always' }
          ]
        },
        {
          id: 'q3',
          type: 'text',
          prompt: 'What would make your work experience better?',
          required: false,
          charLimit: 500
        }
      ],
      status: 'published',
      audience: 'All employees'
    },
    {
      id: 'survey-1703123456790',
      title: 'Remote Work Satisfaction Survey',
      questions: [
        {
          id: 'q1',
          type: 'rating',
          prompt: 'I have the necessary tools and equipment to work effectively from home',
          required: true,
          choices: [
            { id: '1', label: 'Strongly disagree' },
            { id: '2', label: 'Disagree' },
            { id: '3', label: 'Neither agree nor disagree' },
            { id: '4', label: 'Agree' },
            { id: '5', label: 'Strongly agree' }
          ]
        },
        {
          id: 'q2',
          type: 'rating',
          prompt: 'I feel connected to my team while working remotely',
          required: true,
          choices: [
            { id: '1', label: 'Strongly disagree' },
            { id: '2', label: 'Disagree' },
            { id: '3', label: 'Neither agree nor disagree' },
            { id: '4', label: 'Agree' },
            { id: '5', label: 'Strongly agree' }
          ]
        }
      ],
      status: 'scheduled',
      scheduledDate: tomorrow.toISOString(),
      audience: 'Remote employees'
    },
    {
      id: 'survey-1703123456791',
      title: 'Leadership Effectiveness Assessment',
      questions: [
        {
          id: 'q1',
          type: 'rating',
          prompt: 'My manager provides clear direction and expectations',
          required: true,
          choices: [
            { id: '1', label: 'Strongly disagree' },
            { id: '2', label: 'Disagree' },
            { id: '3', label: 'Neither agree nor disagree' },
            { id: '4', label: 'Agree' },
            { id: '5', label: 'Strongly agree' }
          ]
        },
        {
          id: 'q2',
          type: 'rating',
          prompt: 'My manager supports my professional development',
          required: true,
          choices: [
            { id: '1', label: 'Strongly disagree' },
            { id: '2', label: 'Disagree' },
            { id: '3', label: 'Neither agree nor disagree' },
            { id: '4', label: 'Agree' },
            { id: '5', label: 'Strongly agree' }
          ]
        },
        {
          id: 'q3',
          type: 'text',
          prompt: 'What specific feedback would you give to improve leadership effectiveness?',
          required: false,
          charLimit: 300
        }
      ],
      status: 'scheduled',
      scheduledDate: nextWeek.toISOString(),
      audience: 'All employees'
    },
    {
      id: 'survey-1703123456792',
      title: 'Benefits and Compensation Review',
      questions: [
        {
          id: 'q1',
          type: 'rating',
          prompt: 'I am satisfied with my current compensation package',
          required: true,
          choices: [
            { id: '1', label: 'Strongly disagree' },
            { id: '2', label: 'Disagree' },
            { id: '3', label: 'Neither agree nor disagree' },
            { id: '4', label: 'Agree' },
            { id: '5', label: 'Strongly agree' }
          ]
        },
        {
          id: 'q2',
          type: 'select',
          prompt: 'Which benefit would you like to see improved?',
          required: true,
          choices: [
            { id: '1', label: 'Health insurance' },
            { id: '2', label: 'Retirement plans' },
            { id: '3', label: 'Paid time off' },
            { id: '4', label: 'Professional development' },
            { id: '5', label: 'Other' }
          ]
        }
      ],
      status: 'draft',
      audience: 'Full-time employees'
    },
    {
      id: 'survey-1703123456793',
      title: 'Company Culture Assessment',
      questions: [
        {
          id: 'q1',
          type: 'rating',
          prompt: 'Our company values align with my personal values',
          required: true,
          choices: [
            { id: '1', label: 'Strongly disagree' },
            { id: '2', label: 'Disagree' },
            { id: '3', label: 'Neither agree nor disagree' },
            { id: '4', label: 'Agree' },
            { id: '5', label: 'Strongly agree' }
          ]
        },
        {
          id: 'q2',
          type: 'rating',
          prompt: 'I feel included and valued in our workplace culture',
          required: true,
          choices: [
            { id: '1', label: 'Strongly disagree' },
            { id: '2', label: 'Disagree' },
            { id: '3', label: 'Neither agree nor disagree' },
            { id: '4', label: 'Agree' },
            { id: '5', label: 'Strongly agree' }
          ]
        }
      ],
      status: 'draft',
      audience: 'All employees'
    }
  ];

  return {
    surveys
  };
};

export const localStore = {
  // Version management
  getVersion(): string | null {
    return localStorage.getItem(STORAGE_KEYS.VERSION);
  },

  setVersion(): void {
    localStorage.setItem(STORAGE_KEYS.VERSION, CURRENT_VERSION);
  },

  // Survey management
  getSurveys(): Survey[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SURVEYS);
      console.log('🔍 Debug: localStorage data:', data);
      if (!data) {
        console.log('🔍 Debug: No data found, seeding with default data');
        const seed = seedData();
        this.setSurveys(seed.surveys);
        return seed.surveys;
      }
      const surveys = JSON.parse(data);
      console.log('🔍 Debug: Loaded surveys:', surveys.length, surveys);
      return surveys;
    } catch (error) {
      console.error('Error loading surveys from localStorage:', error);
      return [];
    }
  },

  setSurveys(surveys: Survey[]): void {
    try {
      console.log('🔍 Debug: Saving surveys to localStorage:', surveys.length, surveys);
      localStorage.setItem(STORAGE_KEYS.SURVEYS, JSON.stringify(surveys));
      console.log('🔍 Debug: Surveys saved successfully');
    } catch (error) {
      console.error('Error saving surveys to localStorage:', error);
    }
  },

  addSurvey(survey: Survey): void {
    const surveys = this.getSurveys();
    surveys.push(survey);
    this.setSurveys(surveys);
  },

  updateSurvey(updatedSurvey: Survey): void {
    const surveys = this.getSurveys();
    const index = surveys.findIndex(s => s.id === updatedSurvey.id);
    if (index !== -1) {
      surveys[index] = updatedSurvey;
      this.setSurveys(surveys);
    }
  },

  deleteSurvey(surveyId: string): void {
    const surveys = this.getSurveys();
    const filtered = surveys.filter(s => s.id !== surveyId);
    this.setSurveys(filtered);
  },

  // Initialize storage
  initialize(): void {
    const version = this.getVersion();
    if (!version || version !== CURRENT_VERSION) {
      // Clear old data and seed with new data
      localStorage.removeItem(STORAGE_KEYS.SURVEYS);
      this.setVersion();
      
      // Seed data will be loaded on first access
      const seed = seedData();
      this.setSurveys(seed.surveys);
    }
  }
};

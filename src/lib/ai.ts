import { Question, QuestionType } from '../types';

// Local phrase banks for generating content
const HR_PHRASES = {
  engagement: [
    'employee satisfaction', 'workplace culture', 'team collaboration', 'professional growth',
    'work-life balance', 'company values', 'leadership effectiveness', 'communication',
    'recognition and rewards', 'career development', 'organizational commitment',
    'job satisfaction', 'employee retention', 'workplace environment'
  ],
  
  productivity: [
    'work efficiency', 'goal achievement', 'performance metrics', 'resource utilization',
    'process improvement', 'quality standards', 'innovation', 'problem solving',
    'time management', 'project delivery', 'team productivity', 'operational excellence'
  ],
  
  leadership: [
    'management effectiveness', 'decision making', 'vision and strategy', 'team building',
    'mentoring and coaching', 'conflict resolution', 'change management', 'stakeholder communication',
    'performance feedback', 'leadership development', 'organizational alignment'
  ],
  
  culture: [
    'company values', 'diversity and inclusion', 'ethical practices', 'social responsibility',
    'employee well-being', 'organizational trust', 'collaborative environment', 'innovation culture',
    'learning organization', 'employee engagement', 'workplace satisfaction'
  ]
};

const RATING_PROMPTS = [
  'I feel valued and appreciated at work',
  'My manager provides clear direction and feedback',
  'I have the resources I need to do my job effectively',
  'I see opportunities for growth and development',
  'I feel connected to the company\'s mission and values',
  'My work contributes meaningfully to the organization',
  'I receive recognition for my contributions',
  'I feel supported in maintaining work-life balance',
  'Communication within my team is effective',
  'I trust the leadership of this organization',
  'My opinions and ideas are heard and considered',
  'I feel safe to express concerns or disagreements',
  'The company invests in employee development',
  'I understand how my role contributes to company goals',
  'I would recommend this company as a great place to work'
];

const SELECT_PROMPTS = [
  'What is your primary reason for joining this company?',
  'Which aspect of your job do you find most challenging?',
  'How do you prefer to receive feedback from your manager?',
  'What type of professional development would you like to pursue?',
  'Which communication channel do you prefer for team updates?',
  'What motivates you most in your current role?',
  'How do you typically prefer to work on projects?',
  'Which benefit would you value most?',
  'What is your preferred work arrangement?',
  'How do you like to celebrate team achievements?'
];

const TEXT_PROMPTS = [
  'Please describe your experience with the company culture.',
  'What suggestions do you have for improving our workplace?',
  'Tell us about a time when you felt most engaged at work.',
  'What challenges do you face in your current role?',
  'How can we better support your professional growth?',
  'Describe your ideal work environment.',
  'What would make you more productive in your role?',
  'Share your thoughts on our communication practices.',
  'What additional resources would help you succeed?',
  'How do you prefer to receive recognition for your work?'
];



// Deterministic random number generator
class SeededRandom {
  private seed: number;

  constructor(seed: number) {
    this.seed = seed;
  }

  next(): number {
    this.seed = (this.seed * 9301 + 49297) % 233280;
    return this.seed / 233280;
  }

  nextInt(min: number, max: number): number {
    return Math.floor(this.next() * (max - min + 1)) + min;
  }

  choice<T>(array: T[]): T {
    return array[this.nextInt(0, array.length - 1)];
  }

  shuffle<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = this.nextInt(0, i);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}

// Generate a seed from string input
const generateSeed = (input: string): number => {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    const char = input.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash);
};

export const aiGenerator = {
  // Generate a survey title based on the idea
  generateTitle(idea: string, seed?: number): string {
    const random = new SeededRandom(seed || generateSeed(idea));
    
    const prefixes = [
      'Employee', 'Team', 'Workplace', 'Organizational', 'Company', 'Staff'
    ];
    
    const suffixes = [
      'Survey', 'Pulse Check', 'Feedback', 'Assessment', 'Review', 'Check-in'
    ];
    
    const themes = [
      'Engagement', 'Satisfaction', 'Culture', 'Experience', 'Well-being', 'Development'
    ];
    
    const prefix = random.choice(prefixes);
    const theme = random.choice(themes);
    const suffix = random.choice(suffixes);
    
    return `${prefix} ${theme} ${suffix}`;
  },

  // Generate questions based on type and idea
  generateQuestions(
    idea: string, 
    type: QuestionType, 
    count: number = 3, 
    seed?: number
  ): Omit<Question, 'id'>[] {
    const random = new SeededRandom(seed || generateSeed(idea));
    const questions: Omit<Question, 'id'>[] = [];
    
    // Extract key themes from the idea
    const ideaLower = idea.toLowerCase();
    let theme: keyof typeof HR_PHRASES = 'engagement';
    
    if (ideaLower.includes('productivity') || ideaLower.includes('efficiency')) {
      theme = 'productivity';
    } else if (ideaLower.includes('leadership') || ideaLower.includes('management')) {
      theme = 'leadership';
    } else if (ideaLower.includes('culture') || ideaLower.includes('values')) {
      theme = 'culture';
    }
    
    const availablePrompts = this.getPromptsForType(type);
    const shuffledPrompts = random.shuffle([...availablePrompts]);
    
    for (let i = 0; i < Math.min(count, shuffledPrompts.length); i++) {
      const question: Omit<Question, 'id'> = {
        type,
        prompt: shuffledPrompts[i],
        required: random.next() > 0.3, // 70% chance of being required
        helpText: random.next() > 0.7 ? this.generateHelpText(type, random) : undefined
      };
      
      if (type === 'rating') {
        question.choices = [
          { id: '1', label: 'Strongly disagree' },
          { id: '2', label: 'Disagree' },
          { id: '3', label: 'Neither agree nor disagree' },
          { id: '4', label: 'Agree' },
          { id: '5', label: 'Strongly agree' }
        ];
      } else if (type === 'select') {
        question.choices = this.generateSelectChoices(question.prompt, random);
      } else if (type === 'text') {
        // Text questions don't need choices
        question.choices = undefined;
      }
      
      questions.push(question);
    }
    
    return questions;
  },

  getPromptsForType(type: QuestionType): string[] {
    if (type === 'select') {
      return SELECT_PROMPTS;
    } else if (type === 'text') {
      return TEXT_PROMPTS;
    }
    return RATING_PROMPTS;
  },

  generateHelpText(type: QuestionType, random: SeededRandom): string {
    const helpTexts = [
      'Please rate your level of agreement with this statement.',
      'Consider your overall experience when responding.',
      'Be honest about your current feelings on this topic.'
    ];
    
    return random.choice(helpTexts);
  },

  generateSelectChoices(prompt: string, random: SeededRandom): { id: string; label: string }[] {
    const promptLower = prompt.toLowerCase();
    let choices: string[] = [];
    
    // Generate contextually appropriate choices based on the prompt
    if (promptLower.includes('reason for joining')) {
      choices = ['Career growth opportunities', 'Company culture', 'Compensation and benefits', 'Work-life balance', 'Professional development'];
    } else if (promptLower.includes('challenging')) {
      choices = ['Time management', 'Technical skills', 'Communication', 'Workload', 'Team collaboration'];
    } else if (promptLower.includes('feedback')) {
      choices = ['One-on-one meetings', 'Email', 'Performance reviews', 'Team meetings', 'Instant messaging'];
    } else if (promptLower.includes('development')) {
      choices = ['Technical training', 'Leadership skills', 'Industry certifications', 'Mentoring programs', 'Cross-functional projects'];
    } else if (promptLower.includes('communication')) {
      choices = ['Email', 'Slack/Teams', 'Video calls', 'In-person meetings', 'Project management tools'];
    } else if (promptLower.includes('motivates')) {
      choices = ['Recognition and rewards', 'Career advancement', 'Learning new skills', 'Making an impact', 'Team collaboration'];
    } else if (promptLower.includes('work on projects')) {
      choices = ['Independently', 'In small teams', 'Cross-functional teams', 'With a mentor', 'Remote collaboration'];
    } else if (promptLower.includes('benefit')) {
      choices = ['Health insurance', 'Flexible work hours', 'Professional development budget', 'Remote work options', 'Performance bonuses'];
    } else if (promptLower.includes('work arrangement')) {
      choices = ['Fully remote', 'Hybrid (part-time office)', 'Fully in-office', 'Flexible schedule', 'Compressed workweek'];
    } else if (promptLower.includes('celebrate')) {
      choices = ['Team lunch/dinner', 'Recognition in meetings', 'Gift cards', 'Time off', 'Team building activities'];
    } else {
      // Default choices for generic questions
      choices = ['Option 1', 'Option 2', 'Option 3', 'Option 4', 'Option 5'];
    }
    
    // Randomly select 3-5 choices
    const numChoices = random.nextInt(3, 5);
    const shuffledChoices = random.shuffle([...choices]);
    const selectedChoices = shuffledChoices.slice(0, numChoices);
    
    return selectedChoices.map((choice, index) => ({
      id: (index + 1).toString(),
      label: choice
    }));
  },

  // Simulate AI generation delay
  async generateWithDelay<T>(
    generator: () => T,
    delay: number = 1000
  ): Promise<T> {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(generator());
      }, delay);
    });
  }
};

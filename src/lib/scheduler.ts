import { Survey } from '../types';

export class SurveyScheduler {
  private static instance: SurveyScheduler;
  private intervalId: NodeJS.Timeout | null = null;
  private onSurveyPublish: ((survey: Survey) => void) | null = null;

  private constructor() {}

  static getInstance(): SurveyScheduler {
    if (!SurveyScheduler.instance) {
      SurveyScheduler.instance = new SurveyScheduler();
    }
    return SurveyScheduler.instance;
  }

  start(onSurveyPublish: (survey: Survey) => void): void {
    this.onSurveyPublish = onSurveyPublish;
    
    // Check every minute for surveys that need to be published
    this.intervalId = setInterval(() => {
      this.checkScheduledSurveys();
    }, 60000); // Check every minute

    // Also check immediately on start
    this.checkScheduledSurveys();
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    this.onSurveyPublish = null;
  }

  private checkScheduledSurveys(): void {
    if (!this.onSurveyPublish) return;

    try {
      const surveysData = localStorage.getItem('hr-pulse-surveys');
      if (!surveysData) return;

      const surveys: Survey[] = JSON.parse(surveysData);
      const now = new Date();
      let hasChanges = false;

      const updatedSurveys = surveys.map(survey => {
        if (survey.status === 'scheduled' && survey.scheduledDate) {
          const scheduledTime = new Date(survey.scheduledDate);
          
          // If scheduled time has passed, publish the survey
          if (scheduledTime <= now) {
            hasChanges = true;
            const publishedSurvey = {
              ...survey,
              status: 'published' as const,
              scheduledDate: undefined
            };
            
            // Notify the callback
            this.onSurveyPublish!(publishedSurvey);
            
            return publishedSurvey;
          }
        }
        return survey;
      });

      // Save updated surveys if any were published
      if (hasChanges) {
        localStorage.setItem('hr-pulse-surveys', JSON.stringify(updatedSurveys));
      }
    } catch (error) {
      console.error('Error checking scheduled surveys:', error);
    }
  }

  // Manual check for immediate updates
  checkNow(): void {
    this.checkScheduledSurveys();
  }
}

export const surveyScheduler = SurveyScheduler.getInstance();

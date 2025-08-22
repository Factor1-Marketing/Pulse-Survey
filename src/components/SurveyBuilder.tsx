import React, { useState } from 'react';
import { Survey, Toast } from '../types';
import QuestionEditor from './QuestionEditor';
import SurveyPreview from './SurveyPreview';
import AIPanel from './AIPanel';
import ScheduleModal from './ScheduleModal';
import { 
  PlusIcon, 
  EyeIcon, 
  CalendarIcon,
  ArrowLeftIcon,
  ChartBarIcon,
  ListBulletIcon,
  PencilIcon,
  DocumentDuplicateIcon,
  CheckCircleIcon,
  ClockIcon,
  TrashIcon,
  ArrowPathIcon,
  BookmarkIcon
} from '@heroicons/react/24/outline';

interface SurveyBuilderProps {
  surveys: Survey[];
  onUpdateSurveys: (surveys: Survey[]) => void;
  onAddToast: (type: Toast['type'], message: string) => void;
  editingSurvey?: Survey | null;
  onFinishEditing?: () => void;
  onSwitchToSurveyList?: () => void;
}

const SurveyBuilder: React.FC<SurveyBuilderProps> = ({
  surveys,
  onUpdateSurveys,
  onAddToast,
  editingSurvey = null,
  onFinishEditing,
  onSwitchToSurveyList
}) => {
  const [currentSurvey, setCurrentSurvey] = useState<Survey | null>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [isAIMode, setIsAIMode] = useState(false);
  const [currentView, setCurrentView] = useState<'main' | 'questionType' | 'builder' | 'success'>('main');
  const [successData, setSuccessData] = useState<{type: 'posted' | 'scheduled' | 'cleared' | 'saved', title: string, scheduledDate?: string} | null>(null);

  // Handle editing survey
  React.useEffect(() => {
    if (editingSurvey) {
      setCurrentSurvey(editingSurvey);
      setIsCreating(true);
      setIsAIMode(false); // When editing, don't show AI panel
      setCurrentView('builder');
    }
  }, [editingSurvey]);

  // Handle AI generation
  const handleAIGeneration = (title?: string, questions?: any[]) => {
    if (!currentSurvey) return;

    const updates: Partial<Survey> = {};
    
    if (title) {
      updates.title = title;
    }
    
    if (questions && questions.length > 0) {
      const newQuestions = questions.map((q, index) => ({
        ...q,
        id: `q-${Date.now()}-${index}`
      }));
      
      updates.questions = [...currentSurvey.questions, ...newQuestions];
    }

    setCurrentSurvey({ ...currentSurvey, ...updates });
  };

  // Start creating a new survey
  const startCreating = (aiMode: boolean = false) => {
    const newSurvey: Survey = {
      id: `survey-${Date.now()}`,
      title: '',
      questions: [],
      status: 'draft'
    };
    setCurrentSurvey(newSurvey);
    setIsCreating(true);
    setIsAIMode(aiMode);
    
    // If not AI mode, show question type options
    if (!aiMode) {
      setCurrentView('questionType');
    } else {
      setCurrentView('builder');
    }
  };

  // Save survey as draft
  const saveDraft = () => {
    if (!currentSurvey) return;

    if (!currentSurvey.title.trim()) {
      onAddToast('error', 'Please enter a survey title');
      return;
    }

    if (currentSurvey.questions.length === 0) {
      onAddToast('error', 'Please add at least one question');
      return;
    }

    console.log('🔍 Debug: Saving draft survey:', currentSurvey);
    const updatedSurveys = surveys.filter(s => s.id !== currentSurvey.id);
    updatedSurveys.push({ ...currentSurvey, status: 'draft' });
    console.log('🔍 Debug: Updated surveys array:', updatedSurveys.length, updatedSurveys);
    onUpdateSurveys(updatedSurveys);
    onAddToast('success', editingSurvey ? 'Survey updated successfully' : 'Survey saved as draft');
    
    // Show success view with View All Surveys button instead of resetting immediately
    if (editingSurvey && onFinishEditing) {
      onFinishEditing();
    } else {
      setSuccessData({
        type: 'saved',
        title: currentSurvey.title
      });
      setCurrentView('success');
    }
  };

  // Schedule survey
  const scheduleSurvey = (date: string, time: string) => {
    if (!currentSurvey) return;

    if (!currentSurvey.title.trim()) {
      onAddToast('error', 'Please enter a survey title');
      return;
    }

    if (currentSurvey.questions.length === 0) {
      onAddToast('error', 'Please add at least one question');
      return;
    }

    const scheduledDateTime = `${date}T${time}:00`;
    const updatedSurveys = surveys.filter(s => s.id !== currentSurvey.id);
    updatedSurveys.push({ 
      ...currentSurvey, 
      status: 'scheduled',
      scheduledDate: scheduledDateTime
    });
    onUpdateSurveys(updatedSurveys);
    onAddToast('success', 'Survey scheduled successfully');
    
    // Show success view instead of resetting immediately
    if (editingSurvey && onFinishEditing) {
      onFinishEditing();
    } else {
      setSuccessData({
        type: 'scheduled',
        title: currentSurvey.title,
        scheduledDate: scheduledDateTime
      });
      setCurrentView('success');
    }
  };

  // Post now (publish immediately)
  const postNow = () => {
    if (!currentSurvey) return;

    if (!currentSurvey.title.trim()) {
      onAddToast('error', 'Please enter a survey title');
      return;
    }

    if (currentSurvey.questions.length === 0) {
      onAddToast('error', 'Please add at least one question');
      return;
    }

    console.log('🔍 Debug: Publishing survey:', currentSurvey);
    const updatedSurveys = surveys.filter(s => s.id !== currentSurvey.id);
    updatedSurveys.push({ 
      ...currentSurvey, 
      status: 'published'
    });
    console.log('🔍 Debug: Updated surveys array after publish:', updatedSurveys.length, updatedSurveys);
    onUpdateSurveys(updatedSurveys);
    onAddToast('success', 'Survey posted now');
    
    // Show success view instead of resetting immediately
    if (editingSurvey && onFinishEditing) {
      onFinishEditing();
    } else {
      setSuccessData({
        type: 'posted',
        title: currentSurvey.title
      });
      setCurrentView('success');
    }
  };

  // Add question to current survey
  const addQuestion = () => {
    if (!currentSurvey || currentSurvey.questions.length === 0) return;

    // Get the type of the first question to maintain consistency
    const firstQuestionType = currentSurvey.questions[0].type;

    let newQuestion: any = {
      id: `q-${Date.now()}`,
      type: firstQuestionType,
      prompt: '',
      required: true
    };

    // Set default choices based on question type
    if (firstQuestionType === 'rating') {
      newQuestion.choices = [
        { id: '1', label: 'Strongly disagree' },
        { id: '2', label: 'Disagree' },
        { id: '3', label: 'Neither agree nor disagree' },
        { id: '4', label: 'Agree' },
        { id: '5', label: 'Strongly agree' }
      ];
    } else if (firstQuestionType === 'select') {
      newQuestion.choices = [
        { id: '1', label: 'Option 1' },
        { id: '2', label: 'Option 2' }
      ];
    }
    // For 'text' type, no choices are needed

    setCurrentSurvey({
      ...currentSurvey,
      questions: [...currentSurvey.questions, newQuestion]
    });
  };

  // Add specific question type
  const addQuestionType = (type: 'rating' | 'select' | 'text') => {
    if (!currentSurvey) return;

    let newQuestion: any = {
      id: `q-${Date.now()}`,
      type: type,
      prompt: '',
      required: true
    };

    // Set default choices based on question type
    if (type === 'rating') {
      newQuestion.choices = [
        { id: '1', label: 'Strongly disagree' },
        { id: '2', label: 'Disagree' },
        { id: '3', label: 'Neither agree nor disagree' },
        { id: '4', label: 'Agree' },
        { id: '5', label: 'Strongly agree' }
      ];
    } else if (type === 'select') {
      newQuestion.choices = [
        { id: '1', label: 'Option 1' },
        { id: '2', label: 'Option 2' }
      ];
    }
    // For 'text' type, no choices are needed

    // Update survey with new question and go to builder
    setCurrentSurvey(prevSurvey => ({
      ...prevSurvey!,
      questions: [newQuestion] // Only one question of the selected type
    }));
    setCurrentView('builder');
  };

  // Update question
  const updateQuestion = (questionId: string, updatedQuestion: any) => {
    if (!currentSurvey) return;

    setCurrentSurvey({
      ...currentSurvey,
      questions: currentSurvey.questions.map(q => 
        q.id === questionId ? { ...q, ...updatedQuestion } : q
      )
    });
  };

  // Delete question
  const deleteQuestion = (questionId: string) => {
    if (!currentSurvey) return;

    setCurrentSurvey({
      ...currentSurvey,
      questions: currentSurvey.questions.filter(q => q.id !== questionId)
    });
  };

  // Update survey title
  const updateTitle = (title: string) => {
    if (!currentSurvey) return;
    setCurrentSurvey({ ...currentSurvey, title });
  };

  // Clear all survey fields
  const clearAllSurveyFields = () => {
    if (!currentSurvey) return;
    
    // Show success view with create survey again option
    setSuccessData({
      type: 'cleared',
      title: 'All fields cleared'
    });
    setCurrentView('success');
    onAddToast('success', 'All fields cleared');
  };

  // Create new survey again (restart the creation process)
  const createSurveyAgain = () => {
    setSuccessData(null);
    setCurrentSurvey(null);
    setIsCreating(false);
    setIsPreviewMode(false);
    setIsAIMode(false);
    setCurrentView('main');
  };



  // Show success view after posting or scheduling
  if (currentView === 'success' && successData) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            {successData.type === 'posted' ? (
              <CheckCircleIcon className="h-12 w-12 text-green-600" />
            ) : successData.type === 'scheduled' ? (
              <ClockIcon className="h-12 w-12 text-blue-600" />
            ) : successData.type === 'saved' ? (
              <BookmarkIcon className="h-12 w-12 text-orange-600" />
            ) : (
              <ArrowPathIcon className="h-12 w-12 text-purple-600" />
            )}
          </div>
          
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            {successData.type === 'posted' 
              ? 'Survey Posted Successfully!' 
              : successData.type === 'scheduled' 
              ? 'Survey Scheduled Successfully!'
              : successData.type === 'saved'
              ? 'Survey Saved as Draft!'
              : 'All Fields Cleared!'}
          </h2>
          
          {successData.type !== 'cleared' && (
            <div className="bg-gray-50 rounded-lg p-6 mb-8 max-w-md mx-auto">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Survey Details</h3>
              <p className="text-gray-700 mb-2">
                <span className="font-medium">Title:</span> {successData.title}
              </p>
              {successData.type === 'posted' ? (
                <p className="text-green-600 font-medium">
                  Status: Published and Live
                </p>
              ) : successData.type === 'scheduled' ? (
                <p className="text-blue-600 font-medium">
                  Scheduled for: {new Date(successData.scheduledDate!).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })} at {new Date(successData.scheduledDate!).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit'
                  })}
                </p>
              ) : (
                <p className="text-orange-600 font-medium">
                  Status: Saved as Draft
                </p>
              )}
            </div>
          )}
          
          <div className="space-y-4">
            <p className="text-gray-600 mb-6">
              {successData.type === 'posted' 
                ? 'Your survey is now live and ready to collect responses!' 
                : successData.type === 'scheduled'
                ? 'Your survey will be automatically published at the scheduled time.'
                : successData.type === 'saved'
                ? 'Your survey has been saved as a draft. You can view it in your survey list or create a new one.'
                : 'Your survey form has been reset. You can now start creating a new survey from scratch.'
              }
            </p>
            
            <div className="flex justify-center">
              {successData.type === 'saved' ? (
                <button
                  onClick={() => {
                    setSuccessData(null);
                    setCurrentView('main');
                    if (onSwitchToSurveyList) {
                      onSwitchToSurveyList();
                    }
                  }}
                  className="btn-primary flex items-center justify-center space-x-2"
                >
                  <ListBulletIcon className="h-5 w-5" />
                  <span>View All Surveys</span>
                </button>
              ) : (
                <button
                  onClick={createSurveyAgain}
                  className="btn-primary flex items-center justify-center space-x-2"
                >
                  <PlusIcon className="h-5 w-5" />
                  <span>Create Survey Again</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (currentView === 'main') {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Create New Survey</h2>
          <p className="text-gray-600">Choose how you'd like to create your survey</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Create Your Own Survey */}
          <div className="card text-center hover:shadow-md transition-shadow duration-200">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <PlusIcon className="text-white text-2xl" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Create Your Own Survey</h3>
            <p className="text-gray-600 mb-6">
              Design a custom survey from scratch with your own questions
            </p>
            <button 
              onClick={() => startCreating(false)}
              className="w-full btn-primary"
            >
              Start Creating
            </button>
          </div>

          {/* AI-Generated Survey */}
          <div className="card text-center hover:shadow-md transition-shadow duration-200">
            <div className="w-16 h-16 bg-accent rounded-full flex items-center justify-center mx-auto mb-4">
              <DocumentDuplicateIcon className="text-white text-2xl" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">AI-Generated Survey</h3>
            <p className="text-gray-600 mb-6">
              Let AI create a professional survey based on your goals and requirements
            </p>
            <button 
              onClick={() => startCreating(true)}
              className="w-full bg-accent hover:bg-green-600 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200"
            >
              Generate with AI
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Show question type selection screen
  if (currentView === 'questionType') {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4 mb-6">
          <button 
            onClick={() => {
              setCurrentView('main');
              setIsCreating(false);
              setCurrentSurvey(null);
            }}
            className="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </button>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Choose Question Type</h2>
            <p className="text-gray-600">Select the type of question you want to start with</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Rating Scale */}
          <div className="card text-center hover:shadow-md transition-shadow duration-200 cursor-pointer" onClick={() => addQuestionType('rating')}>
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <ChartBarIcon className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Rating Scale</h3>
            <p className="text-gray-600 mb-6">
              Questions with rating scales (1-5, Strongly disagree to Strongly agree)
            </p>
            <div className="text-sm text-gray-500">
              <p>• Likert scale questions</p>
              <p>• Satisfaction ratings</p>
              <p>• Agreement levels</p>
            </div>
          </div>

          {/* Select */}
          <div className="card text-center hover:shadow-md transition-shadow duration-200 cursor-pointer" onClick={() => addQuestionType('select')}>
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <ListBulletIcon className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Select</h3>
            <p className="text-gray-600 mb-6">
              Single choice questions with 2-6 customizable options
            </p>
            <div className="text-sm text-gray-500">
              <p>• Multiple choice</p>
              <p>• Preference selection</p>
              <p>• Category selection</p>
            </div>
          </div>

          {/* Free Text */}
          <div className="card text-center hover:shadow-md transition-shadow duration-200 cursor-pointer" onClick={() => addQuestionType('text')}>
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <PencilIcon className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-4">Free Text</h3>
            <p className="text-gray-600 mb-6">
              Open-ended questions for detailed responses
            </p>
            <div className="text-sm text-gray-500">
              <p>• Open-ended responses</p>
              <p>• Detailed feedback</p>
              <p>• Custom input</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className={isAIMode ? "grid grid-cols-1 lg:grid-cols-3 gap-6" : "space-y-6"}>
        {/* Main Builder Area */}
        <div className={isAIMode ? "lg:col-span-2 space-y-6" : "space-y-6"}>
          {/* Header Actions */}
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              {!editingSurvey && (
                <button 
                  onClick={() => {
                    if (isAIMode) {
                      setCurrentView('main');
                      setIsCreating(false);
                      setCurrentSurvey(null);
                    } else {
                      setCurrentView('questionType');
                    }
                  }}
                  className="text-red-500 hover:text-red-700 p-2 rounded-lg hover:bg-red-50"
                >
                  <ArrowLeftIcon className="h-5 w-5" />
                </button>
              )}
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingSurvey ? 'Edit Survey' : 'Create Survey'}
                </h2>
                <p className="text-gray-600">
                  {editingSurvey ? 'Update your survey questions and settings' : 'Build your survey questions and settings'}
                </p>
              </div>
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setIsPreviewMode(!isPreviewMode)}
                className="btn-secondary flex items-center space-x-2"
              >
                <EyeIcon className="h-4 w-4" />
                <span>Preview</span>
              </button>
            </div>
          </div>

          {isPreviewMode ? (
            <SurveyPreview survey={currentSurvey!} />
          ) : (
            <>
              {/* Survey Title */}
              <div className="card">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Survey Title
                </label>
                <input
                  type="text"
                  value={currentSurvey?.title || ''}
                  onChange={(e) => updateTitle(e.target.value)}
                  placeholder="Enter survey title..."
                  className="input-field"
                  maxLength={60}
                />
                <p className="text-sm text-gray-500 mt-1">
                  {currentSurvey?.title.length || 0}/60 characters
                </p>
              </div>

              {/* Questions */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-lg font-semibold text-gray-900">Question</h3>
                </div>

                {currentSurvey?.questions.map((question, index) => (
                  <QuestionEditor
                    key={question.id}
                    question={question}
                    index={index}
                    onUpdate={(updates) => updateQuestion(question.id, updates)}
                    onDelete={() => deleteQuestion(question.id)}
                    onChangeType={() => setCurrentView('questionType')}
                  />
                ))}

                {currentSurvey?.questions.length === 0 && (
                  <div className="card text-center py-12">
                    <DocumentDuplicateIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No question yet</h3>
                    <p className="mt-1 text-sm text-gray-500">
                      Please select a question type to get started.
                    </p>
                  </div>
                )}

                {/* Add Question Button */}
                {currentSurvey?.questions.length > 0 && currentSurvey?.questions.length < 20 && (
                  <div className="flex justify-center pt-4">
                    <button
                      onClick={addQuestion}
                      className="btn-secondary flex items-center space-x-2"
                    >
                      <PlusIcon className="h-4 w-4" />
                      <span>Add Question</span>
                    </button>
                  </div>
                )}

                {/* Question limit message */}
                {currentSurvey?.questions.length >= 20 && (
                  <div className="text-center py-4">
                    <p className="text-sm text-gray-500">
                      Maximum of 20 questions reached
                    </p>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-end space-x-3 pt-6 border-t border-gray-200">
                {editingSurvey && onFinishEditing && (
                  <button
                    onClick={onFinishEditing}
                    className="btn-secondary"
                  >
                    Cancel
                  </button>
                )}
                <button
                  onClick={saveDraft}
                  className="btn-secondary"
                >
                  {editingSurvey ? 'Update Draft' : 'Save Draft'}
                </button>
                <button
                  onClick={clearAllSurveyFields}
                  className="btn-secondary flex items-center space-x-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <TrashIcon className="h-4 w-4" />
                  <span>Clear All</span>
                </button>
                <button
                  onClick={postNow}
                  className="btn-primary"
                >
                  Post Now
                </button>
                <button
                  onClick={() => setIsScheduleModalOpen(true)}
                  className="btn-primary flex items-center space-x-2"
                >
                  <CalendarIcon className="h-4 w-4" />
                  <span>Schedule</span>
                </button>
              </div>
            </>
          )}
        </div>

        {/* AI Panel - Only show when in AI mode */}
        {isAIMode && (
          <div className="lg:col-span-1">
            <AIPanel
              onGenerate={handleAIGeneration}
              currentQuestions={currentSurvey?.questions || []}
              onClearAll={clearAllSurveyFields}
            />
          </div>
        )}
      </div>

      {/* Schedule Modal */}
      <ScheduleModal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        onSchedule={scheduleSurvey}
        surveyTitle={currentSurvey?.title || ''}
      />
    </>
  );
};

export default SurveyBuilder;

import React, { useState } from 'react';
import { Question, QuestionType } from '../types';
import { Switch } from '@headlessui/react';
import { 
  TrashIcon, 
  ChevronUpIcon, 
  ChevronDownIcon
} from '@heroicons/react/24/outline';

interface QuestionEditorProps {
  question: Question;
  index: number;
  onUpdate: (updates: Partial<Question>) => void;
  onDelete: () => void;
  onChangeType?: () => void;
}

const QuestionEditor: React.FC<QuestionEditorProps> = ({
  question,
  index,
  onUpdate,
  onDelete,
  onChangeType
}) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const questionTypes: { value: QuestionType; label: string; description: string }[] = [
    {
      value: 'rating',
      label: 'Rating scale',
      description: '5-point Likert scale'
    },
    {
      value: 'select',
      label: 'Select',
      description: 'Single choice with 2-6 options'
    },
    {
      value: 'text',
      label: 'Free text',
      description: 'Open-ended responses'
    }
  ];

  // Show only the selected question type
  const availableQuestionTypes = questionTypes.filter(type => type.value === question.type);

  const handleTypeChange = (type: QuestionType) => {
    const updates: Partial<Question> = { type };
    
    // Set default choices for rating scale
    if (type === 'rating') {
      updates.choices = [
        { id: '1', label: 'Strongly disagree' },
        { id: '2', label: 'Disagree' },
        { id: '3', label: 'Neither agree nor disagree' },
        { id: '4', label: 'Agree' },
        { id: '5', label: 'Strongly agree' }
      ];
    }
    
    // Set default choices for select
    if (type === 'select') {
      updates.choices = [
        { id: '1', label: 'Option 1' },
        { id: '2', label: 'Option 2' }
      ];
    }
    
    // Clear choices for text questions (they don't need choices)
    if (type === 'text') {
      updates.choices = undefined;
    }
    
    onUpdate(updates);
  };

  const updateChoice = (choiceId: string, label: string) => {
    if (!question.choices) return;
    
    onUpdate({
      choices: question.choices.map(choice =>
        choice.id === choiceId ? { ...choice, label } : choice
      )
    });
  };

  return (
    <div className="card">
      {/* Question Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <span className="text-sm font-medium text-gray-500">Q{index + 1}</span>
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-gray-400 hover:text-gray-600"
          >
            {isExpanded ? (
              <ChevronUpIcon className="h-5 w-5" />
            ) : (
              <ChevronDownIcon className="h-5 w-5" />
            )}
          </button>
        </div>
        <button
          onClick={onDelete}
          className="text-red-500 hover:text-red-700"
          title="Delete question"
        >
          <TrashIcon className="h-5 w-5" />
        </button>
      </div>

      {isExpanded && (
        <div className="space-y-4">
          {/* Question Prompt */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Question
            </label>
            <textarea
              value={question.prompt}
              onChange={(e) => onUpdate({ prompt: e.target.value })}
              placeholder="Enter your question..."
              className="input-field min-h-[80px] resize-none"
            />
          </div>

          {/* Question Type */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-sm font-medium text-gray-700">
                Question type
              </label>
              {onChangeType && (
                <button
                  onClick={onChangeType}
                  className="text-sm text-primary hover:text-primary/80 underline"
                >
                  Change type
                </button>
              )}
            </div>
            <div className="p-3 rounded-lg border border-primary bg-primary/5">
              <div className="flex items-center">
                <div className="flex items-center justify-center w-4 h-4 border-2 rounded-full mr-3">
                  <div className="w-2 h-2 bg-primary rounded-full" />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">
                    {availableQuestionTypes[0]?.label}
                  </div>
                  <div className="text-sm text-gray-500">
                    {availableQuestionTypes[0]?.description}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Question Type Specific Options */}
          {question.type === 'rating' && question.choices && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating Options
              </label>
              <div className="space-y-2">
                {question.choices.map((choice, choiceIndex) => (
                  <div key={choice.id} className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500 w-8">{choiceIndex + 1}.</span>
                    <input
                      type="text"
                      value={choice.label}
                      onChange={(e) => updateChoice(choice.id, e.target.value)}
                      className="flex-1 input-field text-sm"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {question.type === 'select' && question.choices && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Select Options
                </label>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => {
                      if (question.choices && question.choices.length < 6) {
                        const newId = (question.choices.length + 1).toString();
                        onUpdate({
                          choices: [...question.choices, { id: newId, label: `Option ${newId}` }]
                        });
                      }
                    }}
                    disabled={question.choices && question.choices.length >= 6}
                    className="text-xs bg-primary text-white px-2 py-1 rounded hover:bg-primary/80 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Add Option
                  </button>
                  <button
                    onClick={() => {
                      if (question.choices && question.choices.length > 2) {
                        onUpdate({
                          choices: question.choices.slice(0, -1)
                        });
                      }
                    }}
                    disabled={question.choices && question.choices.length <= 2}
                    className="text-xs bg-gray-500 text-white px-2 py-1 rounded hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Remove
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                {question.choices.map((choice, choiceIndex) => (
                  <div key={choice.id} className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500 w-8">{choiceIndex + 1}.</span>
                    <input
                      type="text"
                      value={choice.label}
                      onChange={(e) => updateChoice(choice.id, e.target.value)}
                      className="flex-1 input-field text-sm"
                      placeholder={`Option ${choiceIndex + 1}`}
                    />
                  </div>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Minimum 2 options, maximum 6 options
              </p>
            </div>
          )}





          {/* Question Settings */}
          <div className="space-y-3 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <label className="text-sm font-medium text-gray-700">
                  Required
                </label>
                <p className="text-xs text-gray-500">
                  Respondents must answer this question
                </p>
              </div>
              <Switch
                checked={question.required}
                onChange={(checked) => onUpdate({ required: checked })}
                className={`${
                  question.required ? 'bg-primary' : 'bg-gray-200'
                } relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2`}
              >
                <span
                  className={`${
                    question.required ? 'translate-x-6' : 'translate-x-1'
                  } inline-block h-4 w-4 transform rounded-full bg-white transition-transform`}
                />
              </Switch>
            </div>


          </div>
        </div>
      )}
    </div>
  );
};

export default QuestionEditor;

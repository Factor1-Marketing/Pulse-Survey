import React, { useState } from 'react';
import { Survey, Question } from '../types';
import { RadioGroup } from '@headlessui/react';

interface SurveyPreviewProps {
  survey: Survey;
}

const SurveyPreview: React.FC<SurveyPreviewProps> = ({ survey }) => {
  const [responses, setResponses] = useState<Record<string, any>>({});

  const handleResponseChange = (questionId: string, value: any) => {
    setResponses(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const renderQuestion = (question: Question, index: number) => {
    const questionId = question.id;
    const currentResponse = responses[questionId];

    return (
      <div key={questionId} className="mb-8">
        <div className="mb-4">
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {index + 1}. {question.prompt}
            {question.required && <span className="text-red-500 ml-1">*</span>}
          </h3>
          {question.helpText && (
            <p className="text-sm text-gray-600 mb-3">{question.helpText}</p>
          )}
        </div>

        {(question.type === 'rating' || question.type === 'select') && question.choices && (
          <RadioGroup value={currentResponse} onChange={(value) => handleResponseChange(questionId, value)}>
            <div className="space-y-3">
              {question.choices.map((choice) => (
                <RadioGroup.Option
                  key={choice.id}
                  value={choice.id}
                  className={({ checked }) =>
                    `flex items-center p-3 rounded-lg border cursor-pointer transition-colors ${
                      checked
                        ? 'border-primary bg-primary/5'
                        : 'border-gray-200 hover:border-gray-300'
                    }`
                  }
                >
                  {({ checked }) => (
                    <>
                      <div className="flex items-center justify-center w-4 h-4 border-2 rounded-full mr-3">
                        {checked && (
                          <div className="w-2 h-2 bg-primary rounded-full" />
                        )}
                      </div>
                      <RadioGroup.Label className="text-sm font-medium text-gray-900">
                        {choice.label}
                      </RadioGroup.Label>
                    </>
                  )}
                </RadioGroup.Option>
              ))}
            </div>
          </RadioGroup>
        )}

        {question.type === 'text' && (
          <textarea
            value={currentResponse || ''}
            onChange={(e) => handleResponseChange(questionId, e.target.value)}
            placeholder="Type your response here..."
            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none"
            rows={4}
          />
        )}


      </div>
    );
  };

  if (!survey.title) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">Survey Preview</h3>
        <p className="text-gray-600">Add a title and questions to see the preview</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Survey Header */}
      <div className="text-center mb-8 pb-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">{survey.title}</h1>
        <p className="text-gray-600">
          Please complete all required questions marked with an asterisk (*)
        </p>
      </div>

      {/* Questions */}
      <div className="space-y-6">
        {survey.questions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600">No questions added yet</p>
          </div>
        ) : (
          survey.questions.map((question, index) => renderQuestion(question, index))
        )}
      </div>

      {/* Submit Button (Demo) */}
      {survey.questions.length > 0 && (
        <div className="mt-8 pt-6 border-t border-gray-200">
          <button
            className="w-full btn-primary"
            onClick={() => alert('This is a preview. In a real survey, responses would be submitted.')}
          >
            Submit Survey
          </button>
        </div>
      )}
    </div>
  );
};

export default SurveyPreview;

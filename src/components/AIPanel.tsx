import React, { useState } from 'react';
import { Question, QuestionType } from '../types';
import { aiGenerator } from '../lib/ai';
import { 
  SparklesIcon, 
  DocumentTextIcon
} from '@heroicons/react/24/outline';

interface AIPanelProps {
  onGenerate: (title?: string, questions?: Omit<Question, 'id'>[]) => void;
  currentQuestions: Question[];
  onClearAll?: () => void;
}

const AIPanel: React.FC<AIPanelProps> = ({ onGenerate, currentQuestions, onClearAll }) => {
  const [idea, setIdea] = useState('');
  const [selectedType, setSelectedType] = useState<QuestionType>('rating');
  const [isGenerating, setIsGenerating] = useState(false);
  const [replaceMode, setReplaceMode] = useState(false);

  const questionTypes: { value: QuestionType; label: string; icon: any }[] = [
    {
      value: 'rating',
      label: 'Rating Scale',
      icon: DocumentTextIcon
    },
    {
      value: 'select',
      label: 'Select',
      icon: DocumentTextIcon
    },
    {
      value: 'text',
      label: 'Free Text',
      icon: DocumentTextIcon
    }
  ];

  const generateTitle = async () => {
    if (!idea.trim()) return;

    setIsGenerating(true);
    try {
      const title = await aiGenerator.generateWithDelay(() => 
        aiGenerator.generateTitle(idea)
      );
      onGenerate(title);
    } catch (error) {
      console.error('Error generating title:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateQuestions = async () => {
    if (!idea.trim()) return;

    setIsGenerating(true);
    try {
      const questions = await aiGenerator.generateWithDelay(() => 
        aiGenerator.generateQuestions(idea, selectedType, 3)
      );
      
      if (replaceMode) {
        onGenerate(undefined, questions);
      } else {
        onGenerate(undefined, questions);
      }
    } catch (error) {
      console.error('Error generating questions:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const generateAll = async () => {
    if (!idea.trim()) return;

    setIsGenerating(true);
    try {
      const [title, questions] = await Promise.all([
        aiGenerator.generateWithDelay(() => aiGenerator.generateTitle(idea)),
        aiGenerator.generateWithDelay(() => aiGenerator.generateQuestions(idea, selectedType, 3))
      ]);
      
      onGenerate(title, questions);
    } catch (error) {
      console.error('Error generating content:', error);
    } finally {
      setIsGenerating(false);
    }
  };

  const clearAll = () => {
    setIdea('');
    setSelectedType('rating');
    setReplaceMode(false);
    // Also clear the survey fields if onClearAll is provided
    if (onClearAll) {
      onClearAll();
    }
  };

  return (
    <div className="card">
      <div className="flex items-center space-x-2 mb-4">
        <SparklesIcon className="h-5 w-5 text-accent" />
        <h3 className="text-lg font-semibold text-gray-900">Generate with AI</h3>
      </div>

      {/* Idea Input */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Describe your survey idea
        </label>
        <textarea
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder="e.g., Survey focusing on work-life balance and career development..."
          className="input-field min-h-[100px] resize-none"
        />
      </div>

      {/* Question Type Selection */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Question Type
        </label>
        <div className="space-y-2">
          {questionTypes.map((type) => (
            <button
              key={type.value}
              onClick={() => setSelectedType(type.value)}
              className={`w-full flex items-center p-3 rounded-lg border transition-colors ${
                selectedType === type.value
                  ? 'border-primary bg-primary/5'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <type.icon className="h-4 w-4 mr-2 text-gray-500" />
              <span className="text-sm font-medium text-gray-900">{type.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Replace vs Append Toggle */}
      {currentQuestions.length > 0 && (
        <div className="mb-4">
          <label className="flex items-center space-x-2">
            <input
              type="checkbox"
              checked={replaceMode}
              onChange={(e) => setReplaceMode(e.target.checked)}
              className="rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span className="text-sm text-gray-700">Replace existing questions</span>
          </label>
        </div>
      )}

      {/* Generate Buttons */}
      <div className="space-y-2">
        <button
          onClick={generateTitle}
          className="w-full btn-secondary flex items-center justify-center space-x-2"
        >
          <SparklesIcon className="h-4 w-4" />
          <span>Generate Title</span>
        </button>

        <button
          onClick={generateQuestions}
          className="w-full btn-secondary flex items-center justify-center space-x-2"
        >
          <SparklesIcon className="h-4 w-4" />
          <span>Generate Questions</span>
        </button>

        <button
          onClick={generateAll}
          className="w-full btn-primary flex items-center justify-center space-x-2"
        >
          <SparklesIcon className="h-4 w-4" />
          <span>Generate All</span>
        </button>

        <button
          onClick={clearAll}
          className="w-full btn-secondary flex items-center justify-center space-x-2 border-gray-300 text-gray-700 hover:bg-gray-50"
        >
          <span>Clear</span>
        </button>
      </div>

      {/* Loading State */}
      {isGenerating && (
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <div className="flex items-center space-x-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
            <span className="text-sm text-blue-700">Generating content...</span>
          </div>
        </div>
      )}

      {/* Tips */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-900 mb-2">Tips for better results:</h4>
        <ul className="text-xs text-gray-600 space-y-1">
          <li>• Be specific about your survey goals</li>
          <li>• Mention target audience or department</li>
          <li>• Include key topics you want to explore</li>
          <li>• Specify the tone (formal, casual, etc.)</li>
        </ul>
      </div>
    </div>
  );
};

export default AIPanel;

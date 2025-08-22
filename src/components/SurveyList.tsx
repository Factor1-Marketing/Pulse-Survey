import React, { useState } from 'react';
import { Survey, Toast } from '../types';
import { 
  PencilIcon, 
  TrashIcon, 
  CheckCircleIcon,
  DocumentTextIcon,
  CalendarIcon,
  LinkIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline';

interface SurveyListProps {
  surveys: Survey[];
  onUpdateSurveys: (surveys: Survey[]) => void;
  onAddToast: (type: Toast['type'], message: string) => void;
  onEditSurvey: (survey: Survey) => void;
}

const SurveyList: React.FC<SurveyListProps> = ({
  surveys,
  onUpdateSurveys,
  onAddToast,
  onEditSurvey
}) => {
  const [deletingSurveyId, setDeletingSurveyId] = useState<string | null>(null);



  const getStatusBadge = (status: Survey['status']) => {
    const statusConfig = {
      draft: {
        label: 'Draft',
        className: 'bg-gray-100 text-gray-800',
        icon: DocumentTextIcon
      },
      published: {
        label: 'Published',
        className: 'bg-green-100 text-green-800',
        icon: CheckCircleIcon
      },
      scheduled: {
        label: 'Scheduled',
        className: 'bg-blue-100 text-blue-800',
        icon: CalendarIcon
      }
    };

    const config = statusConfig[status];
    const Icon = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </span>
    );
  };

  const handleDeleteSurvey = (surveyId: string) => {
    setDeletingSurveyId(surveyId);
    
    const updatedSurveys = surveys.filter(s => s.id !== surveyId);
    onUpdateSurveys(updatedSurveys);
    onAddToast('success', 'Survey deleted successfully');
    setDeletingSurveyId(null);
  };

  const handlePostNow = (survey: Survey) => {
    if (!survey.title.trim()) {
      onAddToast('error', 'Survey must have a title to be published');
      return;
    }

    if (survey.questions.length === 0) {
      onAddToast('error', 'Survey must have at least one question to be published');
      return;
    }

    const updatedSurveys = surveys.map(s => 
      s.id === survey.id 
        ? { ...s, status: 'published' as const }
        : s
    );
    onUpdateSurveys(updatedSurveys);
    onAddToast('success', 'Survey published successfully');
  };

  const handleEditSurvey = (survey: Survey) => {
    onEditSurvey(survey);
  };

  const handleCopyLink = (survey: Survey) => {
    const surveyLink = `${window.location.origin}/survey/${survey.id}`;
    navigator.clipboard.writeText(surveyLink).then(() => {
      onAddToast('success', 'Survey link copied to clipboard!');
    }).catch(() => {
      onAddToast('error', 'Failed to copy link to clipboard');
    });
  };

  const handleExport = (survey: Survey, format: 'excel' | 'pdf') => {
    // Create export data
    const exportData = {
      title: survey.title,
      status: survey.status,
      questions: survey.questions.map((q, index) => ({
        number: index + 1,
        question: q.prompt,
        type: q.type,
        required: q.required,
        choices: q.choices?.map(c => c.label).join(', ') || 'N/A'
      })),
      createdDate: new Date(parseInt(survey.id.split('-')[1])).toLocaleDateString(),
      totalQuestions: survey.questions.length
    };

    if (format === 'excel') {
      exportToExcel(exportData, survey.title);
    } else if (format === 'pdf') {
      exportToPDF(exportData, survey.title);
    }

    onAddToast('success', `Survey exported to ${format.toUpperCase()}`);
  };

  const exportToExcel = (data: any, title: string) => {
    // Create CSV content
    let csvContent = `Survey Title,${data.title}\n`;
    csvContent += `Status,${data.status}\n`;
    csvContent += `Created Date,${data.createdDate}\n`;
    csvContent += `Total Questions,${data.totalQuestions}\n\n`;
    csvContent += `Question Number,Question,Type,Required,Choices\n`;
    
    data.questions.forEach((q: any) => {
      csvContent += `${q.number},"${q.question}",${q.type},${q.required},"${q.choices}"\n`;
    });

    downloadFile(csvContent, `${title}_survey.csv`, 'text/csv');
  };

  const exportToPDF = (data: any, title: string) => {
    // Create a new window for PDF generation
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      onAddToast('error', 'Please allow pop-ups to export PDF');
      return;
    }

    // Create formatted HTML content for PDF
    let htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>${title} - Survey Export</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              margin: 40px;
              color: #333;
              line-height: 1.6;
            }
            .header {
              text-align: center;
              border-bottom: 3px solid #4F46E5;
              padding-bottom: 20px;
              margin-bottom: 30px;
            }
            h1 {
              color: #4F46E5;
              font-size: 28px;
              margin: 0;
            }
            .survey-info {
              background-color: #F8FAFC;
              padding: 20px;
              border-radius: 8px;
              margin-bottom: 30px;
              border-left: 4px solid #4F46E5;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 10px;
            }
            .info-label {
              font-weight: bold;
              color: #4F46E5;
            }
            h2 {
              color: #4F46E5;
              border-bottom: 2px solid #E5E7EB;
              padding-bottom: 10px;
              margin-top: 40px;
            }
            .question-card {
              background-color: #FFFFFF;
              border: 1px solid #E5E7EB;
              border-radius: 8px;
              padding: 20px;
              margin-bottom: 20px;
              box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            }
            .question-header {
              font-weight: bold;
              font-size: 16px;
              color: #1F2937;
              margin-bottom: 10px;
            }
            .question-meta {
              font-size: 14px;
              color: #6B7280;
              margin-bottom: 10px;
            }
            .question-choices {
              background-color: #F9FAFB;
              padding: 15px;
              border-radius: 6px;
              border-left: 4px solid #10B981;
            }
            .choice-title {
              font-weight: bold;
              color: #059669;
              margin-bottom: 8px;
            }
            @media print {
              body { margin: 20px; }
              .question-card { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${data.title}</h1>
            <p>Survey Export Report</p>
          </div>
          
          <div class="survey-info">
            <div class="info-row">
              <span class="info-label">Status:</span>
              <span>${data.status.toUpperCase()}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Created Date:</span>
              <span>${data.createdDate}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Total Questions:</span>
              <span>${data.totalQuestions}</span>
            </div>
          </div>

          <h2>Survey Questions</h2>
    `;
    
    data.questions.forEach((q: any) => {
      htmlContent += `
        <div class="question-card">
          <div class="question-header">Question ${q.number}: ${q.question}</div>
          <div class="question-meta">
            <strong>Type:</strong> ${q.type.charAt(0).toUpperCase() + q.type.slice(1)} | 
            <strong>Required:</strong> ${q.required ? 'Yes' : 'No'}
          </div>
          ${q.choices !== 'N/A' ? `
            <div class="question-choices">
              <div class="choice-title">Answer Options:</div>
              <div>${q.choices}</div>
            </div>
          ` : ''}
        </div>
      `;
    });
    
    htmlContent += `
        </body>
      </html>
    `;

    // Write content to the new window
    printWindow.document.write(htmlContent);
    printWindow.document.close();

    // Wait for content to load, then trigger print dialog
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
      
      // Close the window after printing
      setTimeout(() => {
        printWindow.close();
      }, 1000);
    }, 500);
  };



  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (surveys.length === 0) {
    return (
      <div className="text-center py-12">
        <DocumentTextIcon className="mx-auto h-12 w-12 text-gray-400" />
        <h3 className="mt-2 text-sm font-medium text-gray-900">No surveys yet</h3>
        <p className="mt-1 text-sm text-gray-500">
          Get started by creating your first survey.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">List of Surveys</h2>
          <p className="text-gray-600">Manage and publish your surveys</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="text-sm text-gray-500">
            {surveys.length} survey{surveys.length !== 1 ? 's' : ''}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {surveys.map((survey) => (
          <div key={survey.id} className="card hover:shadow-md transition-shadow duration-200">
            <div className="flex items-center justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-3">
                  <h3 className="text-lg font-medium text-gray-900 truncate">
                    {survey.title || 'Untitled Survey'}
                  </h3>
                  {getStatusBadge(survey.status)}
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  {survey.questions.length} question{survey.questions.length !== 1 ? 's' : ''}
                  {survey.audience && ` • ${survey.audience}`}
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Created {new Date(parseInt(survey.id.split('-')[1])).toLocaleDateString()}
                  {survey.status === 'scheduled' && survey.scheduledDate && (
                    <span className="ml-2 text-blue-600">
                      • Scheduled for {new Date(survey.scheduledDate).toLocaleDateString()}
                    </span>
                  )}
                </p>
              </div>
              
              <div className="flex items-center space-x-2">
                {/* Copy Link Button */}
                <button
                  onClick={() => handleCopyLink(survey)}
                  className="text-green-600 hover:text-green-700 p-2 rounded-lg hover:bg-green-50"
                  title="Copy survey link"
                >
                  <LinkIcon className="h-5 w-5" />
                </button>

                {/* Export Button with Dropdown */}
                <div className="relative group">
                  <button
                    className="text-purple-600 hover:text-purple-700 p-2 rounded-lg hover:bg-purple-50"
                    title="Export survey"
                  >
                    <ArrowDownTrayIcon className="h-5 w-5" />
                  </button>
                  
                  {/* Dropdown Menu */}
                  <div className="absolute right-0 mt-1 w-32 bg-white border border-gray-200 rounded-lg shadow-lg opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
                    <button
                      onClick={() => handleExport(survey, 'excel')}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-t-lg"
                    >
                      Export Excel
                    </button>
                    <button
                      onClick={() => handleExport(survey, 'pdf')}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded-b-lg"
                    >
                      Export PDF
                    </button>
                  </div>
                </div>

                {/* Edit Button */}
                <button
                  onClick={() => handleEditSurvey(survey)}
                  className="text-blue-600 hover:text-blue-700 p-2 rounded-lg hover:bg-blue-50"
                  title="Edit survey"
                >
                  <PencilIcon className="h-5 w-5" />
                </button>

                {/* Post Now Button - only for drafts */}
                {survey.status === 'draft' && (
                  <button
                    onClick={() => handlePostNow(survey)}
                    className="text-green-600 hover:text-green-700 p-2 rounded-lg hover:bg-green-50"
                    title="Publish now"
                  >
                    <CheckCircleIcon className="h-5 w-5" />
                  </button>
                )}

                {/* Schedule Button - only for drafts */}
                {survey.status === 'draft' && (
                  <button
                    onClick={() => {
                      // TODO: Implement schedule functionality for existing surveys
                      onAddToast('info', 'Schedule functionality for existing surveys coming soon');
                    }}
                    className="text-blue-600 hover:text-blue-700 p-2 rounded-lg hover:bg-blue-50"
                    title="Schedule survey"
                  >
                    <CalendarIcon className="h-5 w-5" />
                  </button>
                )}

                {/* Delete Button */}
                <button
                  onClick={() => handleDeleteSurvey(survey.id)}
                  disabled={deletingSurveyId === survey.id}
                  className="text-red-600 hover:text-red-700 p-2 rounded-lg hover:bg-red-50 disabled:opacity-50"
                  title="Delete survey"
                >
                  <TrashIcon className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Survey Questions Preview */}
            {survey.questions.length > 0 && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Questions Preview:</h4>
                <div className="space-y-1">
                  {survey.questions.slice(0, 3).map((question, index) => (
                    <p key={question.id} className="text-sm text-gray-600 truncate">
                      {index + 1}. {question.prompt || 'Untitled question'}
                    </p>
                  ))}
                  {survey.questions.length > 3 && (
                    <p className="text-sm text-gray-500">
                      +{survey.questions.length - 3} more questions
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default SurveyList;

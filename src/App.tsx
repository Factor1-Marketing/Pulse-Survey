import React, { useState, useEffect } from 'react';
import { Tab } from '@headlessui/react';
import { localStore } from './lib/localStore';
import { surveyScheduler } from './lib/scheduler';
import { Survey, Toast } from './types';
import SurveyBuilder from './components/SurveyBuilder';
import SurveyList from './components/SurveyList';
import ToastContainer from './components/ToastContainer';
import { 
  DocumentTextIcon, 
  ChartBarIcon,
  ListBulletIcon
} from '@heroicons/react/24/outline';

function App() {
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [selectedTab, setSelectedTab] = useState(0);
  const [editingSurvey, setEditingSurvey] = useState<Survey | null>(null);

  // Initialize data on component mount
  useEffect(() => {
    console.log('🔍 Debug: App component mounting, initializing...');
    localStore.initialize();
    const loadedSurveys = localStore.getSurveys();
    console.log('🔍 Debug: Loaded surveys in App:', loadedSurveys.length, loadedSurveys);
    setSurveys(loadedSurveys);

    // Start the survey scheduler
    surveyScheduler.start((publishedSurvey) => {
      // Update the surveys list when a scheduled survey is published
      setSurveys(prevSurveys => 
        prevSurveys.map(s => 
          s.id === publishedSurvey.id ? publishedSurvey : s
        )
      );
      addToast('success', `Survey "${publishedSurvey.title}" has been published automatically!`);
    });

    // Cleanup on unmount
    return () => {
      surveyScheduler.stop();
    };
  }, []);

  // Add toast notification
  const addToast = (type: Toast['type'], message: string, duration: number = 5000) => {
    const id = Date.now().toString();
    const toast: Toast = { id, type, message, duration };
    setToasts(prev => [...prev, toast]);
    
    // Auto-remove toast after duration
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  };

  // Remove toast
  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Update surveys
  const updateSurveys = (newSurveys: Survey[]) => {
    console.log('🔍 Debug: App updateSurveys called with:', newSurveys.length, newSurveys);
    setSurveys(newSurveys);
    localStore.setSurveys(newSurveys);
    console.log('🔍 Debug: Surveys updated in state and localStorage');
  };

  // Handle editing survey
  const handleEditSurvey = (survey: Survey) => {
    setEditingSurvey(survey);
    setSelectedTab(0); // Switch to Create Survey tab
  };

  // Handle finish editing
  const handleFinishEditing = () => {
    setEditingSurvey(null);
    setSelectedTab(1); // Switch to List of Surveys tab
  };

  // Handle switching to survey list
  const handleSwitchToSurveyList = () => {
    setSelectedTab(1); // Switch to List of Surveys tab
  };

  const tabs = [
    {
      name: 'Create Survey',
      icon: DocumentTextIcon,
      component: (
        <SurveyBuilder
          surveys={surveys}
          onUpdateSurveys={updateSurveys}
          onAddToast={addToast}
          editingSurvey={editingSurvey}
          onFinishEditing={handleFinishEditing}
          onSwitchToSurveyList={handleSwitchToSurveyList}
        />
      )
    },
    {
      name: 'List of Surveys',
      icon: ListBulletIcon,
      component: (
        <SurveyList
          surveys={surveys}
          onUpdateSurveys={updateSurveys}
          onAddToast={addToast}
          onEditSurvey={handleEditSurvey}
        />
      )
    },
    {
      name: 'Responses',
      icon: ChartBarIcon,
      component: (
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <ChartBarIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No responses yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Responses will appear here once surveys are published and completed.
            </p>
          </div>
        </div>
      )
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-primary text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center space-x-6">
              <h1 className="text-2xl font-bold">HR Pulse Survey</h1>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tab.Group selectedIndex={selectedTab} onChange={setSelectedTab}>
          <Tab.List className="flex space-x-1 rounded-xl bg-white p-1 shadow-sm border border-gray-200">
            {tabs.map((tab) => (
              <Tab
                key={tab.name}
                className={({ selected }) =>
                  `w-full rounded-lg py-2.5 text-sm font-medium leading-5 flex items-center justify-center space-x-2
                   ${selected
                     ? 'bg-primary text-white shadow'
                     : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                   }`
                }
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.name}</span>
              </Tab>
            ))}
          </Tab.List>
          <Tab.Panels className="mt-6">
            {tabs.map((tab, idx) => (
              <Tab.Panel
                key={idx}
                className="rounded-xl bg-white p-6 shadow-sm border border-gray-200"
              >
                {tab.component}
              </Tab.Panel>
            ))}
          </Tab.Panels>
        </Tab.Group>
      </main>

      {/* Toast Container */}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default App;

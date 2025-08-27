import React, { useState } from 'react';
import { useTimer } from './hooks/useTimer';
import { useLocalStorage } from './hooks/useLocalStorage';
import { TimerWidget } from './components/TimerWidget';
import { ProjectManager } from './components/ProjectManager';
import { SettingsPanel } from './components/SettingsPanel';
import { ReportViewer } from './components/ReportViewer';
import { FloatingWidget } from './components/FloatingWidget';
import { Project } from './types';
import { Settings, BarChart3, FolderOpen } from 'lucide-react';

function App() {
  // Check if we're in widget mode (hash-based routing)
  const isWidgetMode = window.location.hash === '#/widget';
  
  const [activeView, setActiveView] = useState<'timer' | 'projects' | 'reports' | 'settings'>('timer');
  const [projects, setProjects] = useLocalStorage<Project[]>('time-tracker-projects', []);
  const {
    timerState,
    breakProject,
    entries,
    startTimer,
    stopTimer,
    pauseTimer,
    toggleBreak,
    togglePomodoroMode,
    updateActivity
  } = useTimer(projects);
  
  if (isWidgetMode) {
    return (
      <div className="w-screen h-screen fixed inset-0">
        <FloatingWidget />
      </div>
    );
  }

  const handleSelectProject = (projectId: string) => {
    if (!timerState.activeEntryId) {
      startTimer(projectId);
    }
  };

  return (
    <div className="h-screen bg-gray-50 overflow-hidden">
      <div className="container mx-auto p-4 h-full flex flex-col">
        {/* Navigation */}
        <nav className="flex justify-center mb-6">
          <div className="flex bg-white rounded-lg shadow-sm p-1">
            <button
              onClick={() => setActiveView('timer')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                activeView === 'timer'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Timer
            </button>
            <button
              onClick={() => setActiveView('projects')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                activeView === 'projects'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              Projects
            </button>
            <button
              onClick={() => setActiveView('reports')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                activeView === 'reports'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              Reports
            </button>
            <button
              onClick={() => setActiveView('settings')}
              className={`px-4 py-2 rounded-md text-sm font-medium transition-colors flex items-center gap-2 ${
                activeView === 'settings'
                  ? 'bg-blue-500 text-white'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Settings className="w-4 h-4" />
              Settings
            </button>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 overflow-hidden">
          {activeView === 'timer' && (
            <TimerWidget
              projects={projects}
              breakProject={breakProject}
              timerState={timerState}
              onStartTimer={startTimer}
              onStopTimer={stopTimer}
              onPauseTimer={pauseTimer}
              onToggleBreak={toggleBreak}
              onTogglePomodoroMode={togglePomodoroMode}
              onUpdateActivity={updateActivity}
            />
          )}
          {activeView === 'projects' && (
            <ProjectManager
              projects={projects}
              setProjects={setProjects}
              onSelectProject={handleSelectProject}
              activeProjectId={timerState.activeProjectId}
            />
          )}
          {activeView === 'reports' && (
            <ReportViewer
              projects={projects}
              entries={entries}
            />
          )}
          {activeView === 'settings' && <SettingsPanel />}
        </main>
      </div>
    </div>
  );
}

export default App;
import React from 'react';
import { Play, Pause, Square, Clock, Minimize2 } from 'lucide-react';
import { Project, TimerState } from '../types';
import { formatTime } from '../utils/helpers';

interface TimerWidgetProps {
  projects: Project[];
  breakProject: Project;
  timerState: TimerState;
  onStartTimer: (projectId: string, isBreak?: boolean) => void;
  onStopTimer: () => void;
  onPauseTimer: () => void;
  onToggleBreak: () => void;
  onTogglePomodoroMode: () => void;
  onUpdateActivity: () => void;
}

export const TimerWidget: React.FC<TimerWidgetProps> = ({
  projects,
  breakProject,
  timerState,
  onStartTimer,
  onStopTimer,
  onPauseTimer,
  onTogglePomodoroMode,
  onUpdateActivity
}) => {
  const activeProject = projects.find(p => p.id === timerState.activeProjectId);
  const isBreakActive = timerState.activeProjectId === 'break-project';
  const displayProject = isBreakActive ? breakProject : activeProject;

  const handleMinimizeToWidget = async () => {
    console.log('Main window minimize clicked', { electronAPI: !!window.electronAPI });
    if (window.electronAPI) {
      console.log('Calling minimizeToWidget from main window...');
      try {
        await window.electronAPI.minimizeToWidget();
        console.log('minimizeToWidget completed');
      } catch (error) {
        console.error('Error minimizing to widget:', error);
      }
    } else {
      console.error('electronAPI not available in main window');
      alert('electronAPI not available - check preload script');
    }
  };
  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg h-full flex flex-col" onClick={onUpdateActivity}>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900 title-font">It's Work O'Clock</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={onTogglePomodoroMode}
            className={`p-2 rounded-xl transition-all duration-200 ${
              timerState.pomodoroMode 
                ? 'bg-purple-500/20 text-purple-600' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title="Toggle Pomodoro Mode"
          >
            <Clock size={18} />
          </button>
          <button
            onClick={handleMinimizeToWidget}
            className="p-2 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all duration-200"
            title="Minimize to Widget (⌘⇧M)"
          >
            <Minimize2 size={18} />
          </button>
        </div>
      </div>

      {/* Active Timer Display */}
      <div className="text-center mb-6 h-24 flex flex-col justify-center">
        <div className="text-4xl font-mono font-light text-gray-900 mb-2">
          {formatTime(timerState.elapsedTime)}
        </div>
        
        <div className="h-6 flex items-center justify-center gap-1 mb-2">
          {displayProject && (
            <>
              <span className="text-lg">
                {displayProject.emoji}
              </span>
              <span className="text-base font-medium text-gray-800">
                {displayProject.name}
              </span>
            </>
          )}
        </div>

        <div className="h-5 flex items-center justify-center gap-2 text-sm text-gray-500">
          {timerState.pomodoroMode && (
            <div className="flex items-center gap-1">
              <Clock size={12} />
              <span>Pomodoro Mode</span>
            </div>
          )}
          {timerState.isPaused && (
            <span className="text-orange-600 font-medium">PAUSED</span>
          )}
        </div>
      </div>

      {/* Timer Controls */}
      <div className="flex justify-center gap-2 mb-8 h-12 items-center">
        {timerState.activeEntryId ? (
          <>
            <button
              onClick={onPauseTimer}
              className={`flex items-center justify-center w-12 h-12 rounded-xl transition-all duration-200 ${
                timerState.isPaused
                  ? 'bg-green-500/20 text-green-600 hover:bg-green-500/30'
                  : 'bg-yellow-500/20 text-yellow-600 hover:bg-yellow-500/30'
              }`}
            >
              {timerState.isPaused ? <Play size={18} /> : <Pause size={18} />}
            </button>
            <button
              onClick={onStopTimer}
              className="flex items-center justify-center w-12 h-12 rounded-xl bg-red-500/20 text-red-600 hover:bg-red-500/30 transition-all duration-200"
            >
              <Square size={18} />
            </button>
          </>
        ) : (
          <div className="text-gray-500 text-center">
            Select a project to start timing
          </div>
        )}
      </div>

      {/* Project Selection */}
      <div className="flex-1 flex flex-col mt-4 min-h-0">
        <h3 className="text-sm font-medium text-gray-800 mb-3 flex-shrink-0">Quick Start</h3>
        
        {/* Break Project - Fixed at top */}
        <button
          onClick={() => onStartTimer('break-project')}
          disabled={timerState.activeProjectId === 'break-project'}
          className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 mb-2 flex-shrink-0 ${
            timerState.activeProjectId === 'break-project'
              ? 'bg-blue-500/20 text-blue-700'
              : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
          }`}
        >
          <span className="text-lg flex-shrink-0">
            {breakProject.emoji}
          </span>
          <span className="flex-1 text-left text-sm font-medium">
            {breakProject.name}
          </span>
          {timerState.activeProjectId !== 'break-project' && (
            <Play size={14} className="text-gray-500" />
          )}
        </button>
        
        {/* Scrollable Projects List */}
        <div className="flex-1 overflow-y-auto pr-2 min-h-0">
          <div className="space-y-2">
          {projects.filter(p => !p.deletedAt).map(project => (
            <button
              key={project.id}
              onClick={() => onStartTimer(project.id)}
              disabled={timerState.activeProjectId === project.id}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                timerState.activeProjectId === project.id
                  ? 'bg-blue-500/20 text-blue-700'
                  : 'bg-gray-50 hover:bg-gray-100 text-gray-700'
              }`}
            >
              <span className="text-lg flex-shrink-0">
                {project.emoji}
              </span>
              <span className="flex-1 text-left text-sm font-medium">
                {project.name}
              </span>
              {timerState.activeProjectId !== project.id && (
                <Play size={14} className="text-gray-500" />
              )}
            </button>
          ))}
          </div>
        </div>
      </div>
    </div>
  );
};
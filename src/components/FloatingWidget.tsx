import React, { useEffect, useState } from 'react';
import { Maximize2, GripVertical } from 'lucide-react';
import { useTimer } from '../hooks/useTimer';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Project } from '../types';
import { formatTime } from '../utils/helpers';

export const FloatingWidget: React.FC = () => {
  const [projects] = useLocalStorage<Project[]>('time-tracker-projects', []);
  const {
    timerState,
    updateActivity,
    dismissNotification
  } = useTimer(projects);

  const [isDragging, setIsDragging] = useState(false);

  // Debug: Check if electronAPI is available on mount
  useEffect(() => {
    console.log('FloatingWidget mounted', { 
      electronAPI: !!window.electronAPI,
      electronAPIMethods: window.electronAPI ? Object.keys(window.electronAPI) : 'N/A'
    });
  }, []);

  const handleRestore = async (e) => {
    e.stopPropagation();
    console.log('Widget expand button clicked', { electronAPI: !!window.electronAPI });
    if (window.electronAPI) {
      console.log('Calling restoreFromWidget...');
      try {
        await window.electronAPI.restoreFromWidget();
        console.log('restoreFromWidget call successful');
      } catch (error) {
        console.error('Error in restoreFromWidget:', error);
      }
    } else {
      console.error('electronAPI not available in widget');
      alert('electronAPI not available - check if preload script loaded');
    }
  };


  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    document.addEventListener('mouseup', handleMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  return (
    <div 
      className="w-full h-full bg-black/90 backdrop-blur-md border border-white/20 shadow-2xl overflow-hidden"
      onClick={updateActivity}
      onDoubleClick={handleRestore}
      style={{ 
        cursor: isDragging ? 'grabbing' : 'grab',
        WebkitAppRegion: 'drag'
      }}
      title="Double-click to expand"
    >
      {/* Drag handle */}
      <div 
        className="absolute top-1 right-1 text-white/40 hover:text-white/60 transition-colors"
        style={{ 
          cursor: isDragging ? 'grabbing' : 'grab',
          WebkitAppRegion: 'drag'
        }}
      >
        <GripVertical size={12} />
      </div>
      
      <div className="p-2 h-full flex flex-col items-center justify-center">
        {/* Notification Bell */}
        {timerState.showNotification && (
          <div 
            className="absolute inset-0 flex items-center justify-center cursor-pointer bg-black/95 rounded"
            onClick={(e) => {
              e.stopPropagation();
              dismissNotification();
            }}
            style={{ WebkitAppRegion: 'no-drag' }}
          >
            <div className="text-4xl animate-pulse">🔔</div>
          </div>
        )}

        {/* Timer display */}
        <div className="text-center mb-1">
          <div className="text-xl font-mono font-light text-white mb-1">
            {formatTime(timerState.elapsedTime)}
          </div>
          
          {/* Project name */}
          {timerState.activeEntryId && (
            <div className="text-xs font-medium mb-1">
              {timerState.activeProjectId === 'break-project' 
                ? <span className="text-green-400">☕ BREAK</span>
                : (() => {
                    const project = projects.find(p => p.id === timerState.activeProjectId);
                    return <span className="text-white/80">{project ? `${project.emoji} ${project.name}` : 'Unknown Project'}</span>;
                  })()
              }
            </div>
          )}
          {timerState.isPaused && (
            <div className="text-xs text-orange-400 font-medium">
              PAUSED
            </div>
          )}
          {!timerState.activeEntryId && (
            <div className="text-xs text-gray-400 font-medium">
              NO TIMER
            </div>
          )}
        </div>

        {/* Exit floating mode button */}
        <button
          onClick={handleRestore}
          className="px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 transition-colors flex items-center gap-1 text-white/80 text-xs font-medium"
          style={{ 
            cursor: 'pointer',
            WebkitAppRegion: 'no-drag'
          }}
        >
          <Maximize2 size={10} />
          Expand
        </button>
      </div>
    </div>
  );
};
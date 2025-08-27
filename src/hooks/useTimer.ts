import { useEffect, useRef, useCallback } from 'react';
import { TimerState, TimeEntry, Project, Settings } from '../types';
import { useLocalStorage } from './useLocalStorage';
import { generateId } from '../utils/helpers';

export const useTimer = () => {
  const [entries, setEntries] = useLocalStorage<TimeEntry[]>('time-tracker-entries', []);
  
  // Create a permanent break project
  const breakProject: Project = {
    id: 'break-project',
    name: 'Break Time',
    emoji: '☕',
    createdAt: new Date('2024-01-01')
  };

  const [settings] = useLocalStorage<Settings>('time-tracker-settings', {
    pomodoroWorkDuration: 25,
    pomodoroBreakDuration: 5,
    autoStartNextTimer: true,
    timeRounding: 0,
    idleReminderMinutes: 60
  });

  const [timerState, setTimerState] = useLocalStorage<TimerState>('time-tracker-timer-state', {
    activeProjectId: null,
    activeEntryId: null,
    isBreak: false,
    isPaused: false,
    pomodoroMode: false,
    pomodoroPhase: 'idle',
    startTime: null,
    elapsedTime: 0,
    pausedTime: 0,
    pauseStartTime: null,
    lastActivity: new Date(),
    showNotification: false
  });

  const intervalRef = useRef<number | null>(null);
  const idleCheckRef = useRef<number | null>(null);
  const lastIdleNotificationRef = useRef<number>(0);
  const pomodoroNotificationShown = useRef<boolean>(false);

  // Update elapsed time
  useEffect(() => {
    if (timerState.activeEntryId && !timerState.isPaused) {
      intervalRef.current = window.setInterval(() => {
        setTimerState(prev => ({
          ...prev,
          elapsedTime: prev.startTime ? Date.now() - new Date(prev.startTime).getTime() - prev.pausedTime : 0
        }));
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [timerState.activeEntryId, timerState.isPaused, timerState.startTime]);

  // Idle detection
  useEffect(() => {
    if (timerState.activeEntryId && !timerState.isPaused && settings.idleReminderMinutes > 0) {
      idleCheckRef.current = window.setInterval(() => {
        const now = new Date();
        const idleTime = now.getTime() - new Date(timerState.lastActivity).getTime();
        const idleThreshold = settings.idleReminderMinutes * 60 * 1000;
        const timeSinceLastNotification = now.getTime() - lastIdleNotificationRef.current;
        
        // Only show notification if idle time exceeds threshold and we haven't shown one recently (15 min cooldown)
        if (idleTime > idleThreshold && timeSinceLastNotification > (15 * 60 * 1000)) {
          showIdleNotification();
          lastIdleNotificationRef.current = now.getTime();
        }
      }, 60000); // Check every minute
    } else {
      if (idleCheckRef.current) {
        clearInterval(idleCheckRef.current);
        idleCheckRef.current = null;
      }
    }

    return () => {
      if (idleCheckRef.current) {
        clearInterval(idleCheckRef.current);
      }
    };
  }, [timerState.activeEntryId, timerState.lastActivity, timerState.isPaused, settings.idleReminderMinutes]);

  // Pomodoro timer logic
  useEffect(() => {
    if (timerState.pomodoroMode && timerState.activeEntryId && !timerState.isPaused) {
      const targetDuration = timerState.isBreak 
        ? settings.pomodoroBreakDuration * 60 * 1000
        : settings.pomodoroWorkDuration * 60 * 1000;

      if (timerState.elapsedTime >= targetDuration && !pomodoroNotificationShown.current) {
        pomodoroNotificationShown.current = true;
        
        // Auto-start next timer after a brief delay
        if (settings.autoStartNextTimer) {
          setTimeout(() => {
            toggleBreak();
          }, 2000); // 2 second delay to allow user to see the notification
        }
      } else if (timerState.elapsedTime < targetDuration) {
        // Reset notification flag when timer restarts
        pomodoroNotificationShown.current = false;
      }
    }
  }, [timerState.elapsedTime, timerState.pomodoroMode, timerState.isBreak, timerState.isPaused, timerState.activeEntryId, settings]);

  const startTimer = (projectId: string) => {
    // Determine if this is a break based on project ID
    const isBreak = projectId === 'break-project';
    
    // Stop any existing timer
    if (timerState.activeEntryId) {
      stopTimer();
    }

    const now = new Date();
    const entryId = generateId();
    
    const newEntry: TimeEntry = {
      id: entryId,
      projectId,
      startTime: now,
      duration: 0,
      type: isBreak ? 'break' : 'work',
      pomodoroSession: timerState.pomodoroMode
    };

    setEntries(prev => [...prev, newEntry]);
    setTimerState(prev => ({
      ...prev,
      activeProjectId: projectId,
      activeEntryId: entryId,
      isBreak: isBreak,
      isPaused: false,
      startTime: now,
      elapsedTime: 0,
      pausedTime: 0,
      pauseStartTime: null,
      lastActivity: now,
      pomodoroPhase: isBreak ? 'break' : 'work'
    }));

    // Reset pomodoro notification flag for new timer
    pomodoroNotificationShown.current = false;
  };

  const stopTimer = () => {
    if (!timerState.activeEntryId) return;

    const now = new Date();
    // If currently paused, add the current pause duration to total paused time
    let finalPausedTime = timerState.pausedTime;
    if (timerState.isPaused && timerState.pauseStartTime) {
      finalPausedTime += now.getTime() - new Date(timerState.pauseStartTime).getTime();
    }
    
    const duration = timerState.startTime ? now.getTime() - new Date(timerState.startTime).getTime() - finalPausedTime : 0;

    setEntries(prev => prev.map(entry => 
      entry.id === timerState.activeEntryId 
        ? { ...entry, endTime: now, duration }
        : entry
    ));

    setTimerState(prev => ({
      ...prev,
      activeProjectId: null,
      activeEntryId: null,
      isBreak: false,
      isPaused: false,
      startTime: null,
      elapsedTime: 0,
      pausedTime: 0,
      pauseStartTime: null,
      pomodoroPhase: 'idle'
    }));
  };

  const pauseTimer = () => {
    setTimerState(prev => {
      if (!prev.isPaused) {
        // Pausing: record when pause started
        return {
          ...prev,
          isPaused: true,
          pauseStartTime: new Date()
        };
      } else {
        // Unpausing: add the pause duration to total paused time
        const pauseDuration = prev.pauseStartTime ? Date.now() - new Date(prev.pauseStartTime).getTime() : 0;
        return {
          ...prev,
          isPaused: false,
          pausedTime: prev.pausedTime + pauseDuration,
          pauseStartTime: null
        };
      }
    });
  };

  const toggleBreak = () => {
    if (timerState.isBreak) {
      // Currently on break, transitioning to work
      stopTimer();
      // Show notification for break ending
      if (timerState.pomodoroMode) {
        showPomodoroNotification(); // Was on break, now going to work
      }
    } else {
      // Start break
      startTimer('break-project');
      // Show notification for work ending  
      if (timerState.pomodoroMode) {
        showPomodoroNotification(); // Was working, now going to break
      }
    }
  };

  const togglePomodoroMode = () => {
    setTimerState(prev => ({
      ...prev,
      pomodoroMode: !prev.pomodoroMode
    }));
  };

  const updateActivity = () => {
    setTimerState(prev => ({
      ...prev,
      lastActivity: new Date()
    }));
  };

  const showIdleNotification = () => {
    // Show bell emoji in widget (same as pomodoro notification)
    setTimerState(prev => ({
      ...prev,
      showNotification: true
    }));

    // Play sound using Electron IPC
    try {
      if (window.electronAPI && window.electronAPI.playNotificationSound) {
        console.log('Playing idle notification sound via Electron IPC...');
        window.electronAPI.playNotificationSound();
      } else {
        console.log('Electron API not available for idle notification, trying web audio...');
        // Fallback to web audio
        const audio = new Audio('./glass.aiff');
        audio.volume = 0.8;
        audio.play().then(() => {
          console.log('Idle notification web audio playback successful');
        }).catch(error => {
          console.log('Idle notification web audio playback failed:', error);
        });
      }
    } catch (error) {
      console.log('Idle notification audio playback error:', error);
    }

    // Hide notification after 3 seconds (same as pomodoro)
    setTimeout(() => {
      setTimerState(prev => ({
        ...prev,
        showNotification: false
      }));
    }, 3000);
  };

  const showPomodoroNotification = async () => {
    // Show bell emoji in widget
    setTimerState(prev => ({
      ...prev,
      showNotification: true
    }));

    // Play sound using Electron IPC
    try {
      if (window.electronAPI && window.electronAPI.playNotificationSound) {
        console.log('Playing sound via Electron IPC...');
        window.electronAPI.playNotificationSound();
      } else {
        console.log('Electron API not available, trying web audio...');
        // Fallback to web audio
        const audio = new Audio('./glass.aiff');
        audio.volume = 0.8;
        audio.play().then(() => {
          console.log('Web audio playback successful');
        }).catch(error => {
          console.log('Web audio playback failed:', error);
        });
      }
    } catch (error) {
      console.log('Audio playback error:', error);
    }

    // Hide notification after 3 seconds
    setTimeout(() => {
      setTimerState(prev => ({
        ...prev,
        showNotification: false
      }));
    }, 3000);
  };

  const dismissNotification = () => {
    setTimerState(prev => ({
      ...prev,
      showNotification: false
    }));
  };

  return {
    timerState,
    breakProject,
    entries,
    startTimer,
    stopTimer,
    pauseTimer,
    toggleBreak,
    togglePomodoroMode,
    updateActivity,
    dismissNotification
  };
};
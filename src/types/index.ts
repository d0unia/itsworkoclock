export interface Project {
  id: string;
  name: string;
  emoji: string;
  createdAt: Date;
  deletedAt?: Date;
}

export interface TimeEntry {
  id: string;
  projectId: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in milliseconds
  type: 'work' | 'break';
  pomodoroSession?: boolean;
}

export interface Settings {
  pomodoroWorkDuration: number; // in minutes
  pomodoroBreakDuration: number; // in minutes
  autoStartNextTimer: boolean;
  timeRounding: number; // 0, 5, 10, 15 minutes
  idleReminderMinutes: number;
}

export interface TimerState {
  activeProjectId: string | null;
  activeEntryId: string | null;
  isBreak: boolean;
  isPaused: boolean;
  pomodoroMode: boolean;
  pomodoroPhase: 'work' | 'break' | 'idle';
  startTime: Date | null;
  elapsedTime: number;
  pausedTime: number; // Total time spent paused
  pauseStartTime: Date | null; // When the current pause started
  lastActivity: Date;
  showNotification: boolean; // For widget bell emoji
}

export interface DailyReport {
  date: string;
  entries: TimeEntry[];
  totalWork: number;
  totalBreak: number;
  projectBreakdown: { [projectId: string]: number };
}

export interface WeeklyReport {
  startDate: string;
  endDate: string;
  totalWork: number;
  totalBreak: number;
  projectBreakdown: { [projectId: string]: number };
  dailyBreakdown: { [date: string]: number };
}

export interface MonthlyReport {
  month: string;
  year: number;
  totalWork: number;
  totalBreak: number;
  projectBreakdown: { [projectId: string]: number };
  dailyReports: DailyReport[];
}
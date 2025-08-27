import { TimeEntry, Project, DailyReport, MonthlyReport } from '../types';

export const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export const formatTime = (milliseconds: number): string => {
  const seconds = Math.floor(milliseconds / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export const formatDuration = (milliseconds: number): string => {
  const minutes = Math.floor(milliseconds / (1000 * 60));
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours > 0) {
    return `${hours}h ${remainingMinutes}m`;
  }
  return `${remainingMinutes}m`;
};

export const roundTime = (milliseconds: number, roundingMinutes: number): number => {
  if (roundingMinutes === 0) return milliseconds;
  
  const roundingMs = roundingMinutes * 60 * 1000;
  return Math.round(milliseconds / roundingMs) * roundingMs;
};

export const getDateString = (date: Date): string => {
  return date.toISOString().split('T')[0];
};

export const getMonthString = (date: Date): string => {
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}`;
};

export const generateDailyReport = (entries: TimeEntry[], projects: Project[], date: Date): DailyReport => {
  const dateString = getDateString(date);
  const dayEntries = entries.filter(entry => 
    getDateString(entry.startTime) === dateString && entry.endTime
  );

  const projectBreakdown: { [projectId: string]: number } = {};
  let totalWork = 0;
  let totalBreak = 0;

  dayEntries.forEach(entry => {
    if (entry.type === 'work') {
      totalWork += entry.duration;
      projectBreakdown[entry.projectId] = (projectBreakdown[entry.projectId] || 0) + entry.duration;
    } else {
      totalBreak += entry.duration;
    }
  });

  return {
    date: dateString,
    entries: dayEntries,
    totalWork,
    totalBreak,
    projectBreakdown
  };
};

export const generateWeeklyReport = (entries: TimeEntry[], projects: Project[], date: Date) => {
  const weekStart = new Date(date);
  weekStart.setDate(date.getDate() - date.getDay());
  weekStart.setHours(0, 0, 0, 0);
  
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  weekEnd.setHours(23, 59, 59, 999);

  const weekEntries = entries.filter(entry => {
    const entryDate = new Date(entry.startTime);
    return entryDate >= weekStart && entryDate <= weekEnd && entry.endTime;
  });

  const projectBreakdown: { [projectId: string]: number } = {};
  const dailyBreakdown: { [date: string]: number } = {};
  let totalWork = 0;
  let totalBreak = 0;

  weekEntries.forEach(entry => {
    const duration = entry.duration || 0;
    const entryDate = getDateString(new Date(entry.startTime));
    
    if (entry.type === 'break') {
      totalBreak += duration;
    } else {
      totalWork += duration;
      dailyBreakdown[entryDate] = (dailyBreakdown[entryDate] || 0) + duration;
    }
    
    projectBreakdown[entry.projectId] = (projectBreakdown[entry.projectId] || 0) + duration;
  });

  return {
    weekStart,
    weekEnd,
    entries: weekEntries,
    totalWork,
    totalBreak,
    projectBreakdown,
    dailyBreakdown
  };
};

export const generateCustomRangeReport = (entries: TimeEntry[], projects: Project[], startDate: Date, endDate: Date) => {
  const rangeStart = new Date(startDate);
  rangeStart.setHours(0, 0, 0, 0);
  
  const rangeEnd = new Date(endDate);
  rangeEnd.setHours(23, 59, 59, 999);

  const rangeEntries = entries.filter(entry => {
    const entryDate = new Date(entry.startTime);
    return entryDate >= rangeStart && entryDate <= rangeEnd && entry.endTime;
  });

  const projectBreakdown: { [projectId: string]: number } = {};
  let totalWork = 0;
  let totalBreak = 0;

  rangeEntries.forEach(entry => {
    const duration = entry.duration || 0;
    
    if (entry.type === 'break') {
      totalBreak += duration;
    } else {
      totalWork += duration;
    }
    
    projectBreakdown[entry.projectId] = (projectBreakdown[entry.projectId] || 0) + duration;
  });

  return {
    startDate: rangeStart,
    endDate: rangeEnd,
    entries: rangeEntries,
    totalWork,
    totalBreak,
    projectBreakdown
  };
};

export const generateMonthlyReport = (entries: TimeEntry[], projects: Project[], year: number, month: number): MonthlyReport => {
  const monthStart = new Date(year, month, 1);
  const monthEnd = new Date(year, month + 1, 0);
  const monthString = getMonthString(monthStart);

  const monthEntries = entries.filter(entry => {
    const entryDate = new Date(entry.startTime);
    return entryDate >= monthStart && entryDate <= monthEnd && entry.endTime;
  });

  const projectBreakdown: { [projectId: string]: number } = {};
  let totalWork = 0;
  let totalBreak = 0;

  const dailyReports: DailyReport[] = [];
  
  // Generate daily reports for each day of the month
  for (let day = 1; day <= monthEnd.getDate(); day++) {
    const currentDate = new Date(year, month, day);
    const dayReport = generateDailyReport(entries, projects, currentDate);
    if (dayReport.entries.length > 0) {
      dailyReports.push(dayReport);
    }
  }

  monthEntries.forEach(entry => {
    if (entry.type === 'work') {
      totalWork += entry.duration;
      projectBreakdown[entry.projectId] = (projectBreakdown[entry.projectId] || 0) + entry.duration;
    } else {
      totalBreak += entry.duration;
    }
  });

  return {
    month: monthString,
    year,
    totalWork,
    totalBreak,
    projectBreakdown,
    dailyReports,
    entries: monthEntries
  };
};

export const exportToCSV = (entries: TimeEntry[], projects: Project[]): string => {
  const headers = ['Date', 'Project', 'Start Time', 'End Time', 'Duration (minutes)', 'Type'];
  
  const rows = entries
    .filter(entry => entry.endTime)
    .map(entry => {
      const project = projects.find(p => p.id === entry.projectId);
      const duration = Math.round(entry.duration / (1000 * 60)); // Convert to minutes
      
      return [
        getDateString(entry.startTime),
        project?.name || 'Unknown Project',
        entry.startTime.toLocaleTimeString(),
        entry.endTime?.toLocaleTimeString() || '',
        duration.toString(),
        entry.type
      ];
    });

  const csvContent = [headers, ...rows]
    .map(row => row.map(field => `"${field}"`).join(','))
    .join('\n');

  return csvContent;
};

export const downloadCSV = (csvContent: string, filename: string) => {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const getProjectEmojis = (): string[] => [
  '💼', '📊', '💻', '📝', '🎨', '📱', '🔬', '📚', '🎯', '⚡',
  '🚀', '💡', '🔧', '📈', '🎵', '🏠', '🌟', '🔥', '💎', '🎪',
  '🎮', '🏋️', '🍕', '🌍', '📷', '🎬', '🎭', '🎨', '🏆', '🎲',
  '🌈', '🦄', '🐱', '🐶', '🌸', '🌺', '🍀', '🌙', '☀️', '⭐',
  '🎈', '🎊', '🎉', '🎁', '🍰', '🍎', '🥑', '🌮', '🍜', '🍣',
  '✈️', '🚗', '🚲', '⛵', '🏖️', '🏔️', '🌊', '🔮', '💫', '🌻'
];

export const generateColorFromString = (str: string): string => {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  
  const hue = Math.abs(hash) % 360;
  const saturation = 65 + (Math.abs(hash) % 20); // 65-85%
  const lightness = 45 + (Math.abs(hash) % 15); // 45-60%
  
  return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
};
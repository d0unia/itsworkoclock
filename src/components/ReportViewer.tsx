import React, { useState, useMemo } from 'react';
import { Download, ChevronLeft, ChevronRight, Filter } from 'lucide-react';
import { Project, TimeEntry, WeeklyReport, MonthlyReport, DailyReport } from '../types';
import { generateDailyReport, generateMonthlyReport, generateWeeklyReport, generateCustomRangeReport, exportToCSV, downloadCSV, formatDuration, getDateString } from '../utils/helpers';

interface ReportViewerProps {
  projects: Project[];
  entries: TimeEntry[];
}

export const ReportViewer: React.FC<ReportViewerProps> = ({ projects, entries }) => {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [selectedProject, setSelectedProject] = useState<string>('all');
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState(new Date());
  const [useCustomRange, setUseCustomRange] = useState(false);

  // Filter entries by selected project
  const filteredEntries = useMemo(() => {
    return selectedProject === 'all' 
      ? entries 
      : entries.filter(entry => entry.projectId === selectedProject);
  }, [entries, selectedProject]);

  const currentReport = useMemo(() => {
    if (useCustomRange) {
      return generateCustomRangeReport(filteredEntries, projects, startDate, endDate);
    } else if (viewMode === 'daily') {
      return generateDailyReport(filteredEntries, projects, selectedDate);
    } else if (viewMode === 'weekly') {
      return generateWeeklyReport(filteredEntries, projects, selectedDate);
    } else if (viewMode === 'monthly') {
      return generateMonthlyReport(filteredEntries, projects, selectedDate.getFullYear(), selectedDate.getMonth());
    }
    return generateDailyReport(filteredEntries, projects, selectedDate);
  }, [filteredEntries, projects, selectedDate, viewMode, useCustomRange, startDate, endDate]);

  const handleExportCSV = () => {
    const csvContent = exportToCSV(filteredEntries, projects);
    const filename = `time-tracker-${viewMode}-${getDateString(selectedDate)}.csv`;
    downloadCSV(csvContent, filename);
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    if (viewMode === 'daily') {
      newDate.setDate(selectedDate.getDate() + (direction === 'next' ? 1 : -1));
    } else if (viewMode === 'weekly') {
      newDate.setDate(selectedDate.getDate() + (direction === 'next' ? 7 : -7));
    } else if (viewMode === 'monthly') {
      newDate.setMonth(selectedDate.getMonth() + (direction === 'next' ? 1 : -1));
    }
    setSelectedDate(newDate);
  };

  const getProjectName = (projectId: string) => {
    const project = projects.find(p => p.id === projectId);
    return project ? project.name : 'Unknown Project';
  };


  const getProjectEmoji = (projectId: string) => {
    if (projectId === 'break-project') {
      return '☕';
    }
    const project = projects.find(p => p.id === projectId);
    return project ? project.emoji : '📋';
  };

  const shouldIncludeInReports = (projectId: string) => {
    // Filter out break time and unknown projects from reports
    if (projectId === 'break-project') return false;
    const project = projects.find(p => p.id === projectId);
    return project !== undefined;
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg h-full flex flex-col">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-gray-900">Reports</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 bg-green-500 text-white px-3 py-1.5 rounded-lg hover:bg-green-600 transition-colors text-sm"
          >
            <Download size={14} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col gap-4 mb-6">
        {/* View Mode Toggle */}
        <div className="flex flex-col gap-2">
          <div className="flex bg-gray-100 rounded-lg p-1">
            {(['daily', 'weekly', 'monthly'] as const).map(mode => (
              <button
                key={mode}
                onClick={() => {
                  setViewMode(mode);
                  setSelectedDate(new Date());
                  setUseCustomRange(false);
                }}
                className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  viewMode === mode && !useCustomRange
                    ? 'bg-white text-gray-900 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {mode.charAt(0).toUpperCase() + mode.slice(1)}
              </button>
            ))}
            <button
              onClick={() => {
                setUseCustomRange(true);
                setStartDate(new Date());
                setEndDate(new Date());
              }}
              className={`flex-1 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                useCustomRange
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Custom Range
            </button>
          </div>

          {/* Custom Date Range Picker */}
          {useCustomRange && (
            <div className="flex items-center gap-2 bg-gray-50 p-3 rounded-lg">
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">From:</label>
                <input
                  type="date"
                  value={startDate.toISOString().split('T')[0]}
                  onChange={(e) => setStartDate(new Date(e.target.value))}
                  className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex items-center gap-2">
                <label className="text-sm font-medium text-gray-700">To:</label>
                <input
                  type="date"
                  value={endDate.toISOString().split('T')[0]}
                  onChange={(e) => setEndDate(new Date(e.target.value))}
                  className="text-sm border border-gray-300 rounded px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          )}
        </div>

        {/* Date Navigation & Project Filter */}
        <div className="flex items-center justify-between">
          {!useCustomRange && (
            <div className="flex items-center gap-2">
              <button
                onClick={() => navigateDate('prev')}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="text-sm font-medium min-w-[180px] text-center">
                {viewMode === 'daily' && selectedDate.toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
                {viewMode === 'weekly' && (() => {
                  const weekStart = new Date(selectedDate);
                  weekStart.setDate(selectedDate.getDate() - selectedDate.getDay());
                  const weekEnd = new Date(weekStart);
                  weekEnd.setDate(weekStart.getDate() + 6);
                  return `${weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${weekEnd.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
                })()}
                {viewMode === 'monthly' && selectedDate.toLocaleDateString('en-US', { 
                  year: 'numeric', 
                  month: 'long' 
                })}
              </span>
              <button
                onClick={() => navigateDate('next')}
                className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          )}
          {useCustomRange && (
            <div className="text-sm font-medium text-gray-700">
              {startDate.toLocaleDateString('en-US')} - {endDate.toLocaleDateString('en-US')}
            </div>
          )}

          <div className="flex items-center gap-2">
            <Filter size={14} className="text-gray-500" />
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="text-sm border border-gray-300 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Projects</option>
              {projects.filter(p => !p.deletedAt).map(project => (
                <option key={project.id} value={project.id}>
                  {project.emoji} {project.name}
                </option>
              ))}
              <option value="break-project">☕ Break Time</option>
            </select>
          </div>
        </div>
      </div>

      {/* Report Content */}
      <div className="flex-1 overflow-auto">
        {currentReport && (
          <>
            {/* Summary Stats */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-blue-600">
                  {formatDuration(currentReport.totalWork)}
                </div>
                <div className="text-sm text-blue-600">Work Time</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-2xl font-bold text-gray-600">
                  {formatDuration(currentReport.totalBreak)}
                </div>
                <div className="text-sm text-gray-600">Break Time</div>
              </div>
            </div>

            {/* Project Breakdown */}
            <div className="mb-6">
              <h3 className="text-base font-medium mb-3 text-gray-900">
                Project Breakdown - {useCustomRange ? 'Custom Range' : viewMode === 'daily' ? 'Day' : viewMode === 'weekly' ? 'Week' : 'Month'}
              </h3>
              <div className="space-y-2">
                {Object.entries(currentReport.projectBreakdown)
                  .filter(([projectId]) => shouldIncludeInReports(projectId))
                  .sort(([,a], [,b]) => b - a)
                  .map(([projectId, duration]) => {
                    const percentage = currentReport.totalWork > 0 
                      ? Math.round((duration / currentReport.totalWork) * 100) 
                      : 0;
                    
                    return (
                      <div key={projectId} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{getProjectEmoji(projectId)}</span>
                          <span className="text-sm font-medium">{getProjectName(projectId)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-sm text-gray-600">{formatDuration(duration)}</div>
                          <div className="text-xs text-gray-500">({percentage}%)</div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            {/* Session Details */}
            {(viewMode === 'daily' || useCustomRange) && currentReport.entries.filter(entry => shouldIncludeInReports(entry.projectId)).length > 0 && (
              <div>
                <h3 className="text-base font-medium mb-3 text-gray-900">Session Details</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {currentReport.entries
                    .filter(entry => shouldIncludeInReports(entry.projectId))
                    .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
                    .map(entry => (
                      <div key={entry.id} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <span className="text-lg">{getProjectEmoji(entry.projectId)}</span>
                          <span className="text-sm font-medium">{getProjectName(entry.projectId)}</span>
                          {useCustomRange && (
                            <span className="text-xs text-gray-500">
                              {new Date(entry.startTime).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-gray-600">
                          <span>{new Date(entry.startTime).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })}</span>
                          <span>-</span>
                          <span>{entry.endTime ? new Date(entry.endTime).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' }) : 'Running'}</span>
                          <span>({formatDuration(entry.duration)})</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Weekly View - Daily Breakdown */}
            {viewMode === 'weekly' && 'dailyBreakdown' in currentReport && (
              <div>
                <h3 className="text-base font-medium mb-3 text-gray-900">Daily Breakdown</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {Object.entries((currentReport as WeeklyReport).dailyBreakdown)
                    .sort(([a], [b]) => new Date(a).getTime() - new Date(b).getTime())
                    .map(([date, duration]) => (
                      <div key={date} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                        <div className="text-sm font-medium">
                          {new Date(date).toLocaleDateString('en-US', { 
                            weekday: 'long', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </div>
                        <div className="text-sm text-gray-600">
                          {formatDuration(duration as number)}
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* Monthly View - Daily Breakdown */}
            {viewMode === 'monthly' && 'dailyReports' in currentReport && (
              <div>
                <h3 className="text-base font-medium mb-3 text-gray-900">Daily Breakdown</h3>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {(currentReport as MonthlyReport).dailyReports
                    .sort((a: DailyReport, b: DailyReport) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((dayReport: DailyReport) => (
                      <div key={dayReport.date} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                        <div className="text-sm font-medium">
                          {new Date(dayReport.date).toLocaleDateString('en-US', { 
                            weekday: 'short', 
                            month: 'short', 
                            day: 'numeric' 
                          })}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <span>Work: {formatDuration(dayReport.totalWork)}</span>
                          <span>Break: {formatDuration(dayReport.totalBreak)}</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </>
        )}

        {!currentReport && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📊</div>
            <p className="text-gray-500 text-lg mb-2">Report loading...</p>
            <p className="text-sm text-gray-400">
              Please wait while we generate your {viewMode} report
            </p>
          </div>
        )}

        {currentReport && currentReport.entries && currentReport.entries.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">
              {viewMode === 'daily' ? '📅' : viewMode === 'weekly' ? '📊' : '📆'}
            </div>
            <p className="text-gray-500 text-lg mb-2">
              No time entries for this {viewMode === 'daily' ? 'day' : viewMode === 'weekly' ? 'week' : 'month'}
            </p>
            <p className="text-sm text-gray-400 mb-4">
              {viewMode === 'monthly' 
                ? `No time was tracked in ${selectedDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`
                : viewMode === 'weekly'
                ? 'No time was tracked in this week'
                : 'No time was tracked on this day'
              }
            </p>
            <div className="bg-blue-50 rounded-lg p-4 max-w-md mx-auto">
              <p className="text-sm text-blue-700">
                💡 Tip: Start a timer from the main view to begin tracking your time!
              </p>
            </div>
          </div>
        )}

        {currentReport && !currentReport.entries && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">⚠️</div>
            <p className="text-gray-500 text-lg mb-2">Report structure issue</p>
            <p className="text-sm text-gray-400">
              The {viewMode} report data structure is unexpected. Please try refreshing or switch to a different view.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
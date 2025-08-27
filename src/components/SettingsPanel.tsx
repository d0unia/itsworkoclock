import React, { useState } from 'react';
import { Save, RotateCcw, Check } from 'lucide-react';
import { Settings } from '../types';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const SettingsPanel: React.FC = () => {
  const [settings, setSettings] = useLocalStorage<Settings>('time-tracker-settings', {
    pomodoroWorkDuration: 25,
    pomodoroBreakDuration: 5,
    autoStartNextTimer: true,
    timeRounding: 0,
    idleReminderMinutes: 60
  });

  const [tempSettings, setTempSettings] = useState(settings);
  const [showSaved, setShowSaved] = useState(false);

  const handleSave = () => {
    setSettings(tempSettings);
    setShowSaved(true);
    setTimeout(() => setShowSaved(false), 2000); // Hide after 2 seconds
  };

  const handleReset = () => {
    const defaultSettings: Settings = {
      pomodoroWorkDuration: 25,
      pomodoroBreakDuration: 5,
      autoStartNextTimer: true,
      timeRounding: 0,
      idleReminderMinutes: 60
    };
    setTempSettings(defaultSettings);
  };

  const handleInputChange = (key: keyof Settings, value: string | number | boolean) => {
    setTempSettings(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 shadow-lg h-full flex flex-col">
      <h2 className="text-xl font-semibold mb-6 text-gray-900">Settings</h2>

      <div className="space-y-6 flex-1 overflow-y-auto pr-2">
        {/* Pomodoro Settings */}
        <div>
          <h3 className="text-base font-medium mb-3 text-gray-900">Pomodoro Settings</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                Work Duration (minutes)
              </label>
              <input
                type="number"
                min="1"
                max="120"
                value={tempSettings.pomodoroWorkDuration}
                onChange={(e) => handleInputChange('pomodoroWorkDuration', parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                Break Duration (minutes)
              </label>
              <input
                type="number"
                min="1"
                max="60"
                value={tempSettings.pomodoroBreakDuration}
                onChange={(e) => handleInputChange('pomodoroBreakDuration', parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              />
            </div>
            <div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={tempSettings.autoStartNextTimer}
                  onChange={(e) => handleInputChange('autoStartNextTimer', e.target.checked)}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-800">Auto-start next timer</span>
              </label>
            </div>
          </div>
        </div>

        {/* Time Tracking Settings */}
        <div>
          <h3 className="text-base font-medium mb-3 text-gray-900">Time Tracking</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                Time Rounding (minutes)
              </label>
              <select
                value={tempSettings.timeRounding}
                onChange={(e) => handleInputChange('timeRounding', parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              >
                <option value={0}>No rounding</option>
                <option value={5}>Round to 5 minutes</option>
                <option value={10}>Round to 10 minutes</option>
                <option value={15}>Round to 15 minutes</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-800 mb-1">
                Idle Reminder (minutes)
              </label>
              <input
                type="number"
                min="5"
                max="180"
                value={tempSettings.idleReminderMinutes}
                onChange={(e) => handleInputChange('idleReminderMinutes', parseInt(e.target.value))}
                className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
              />
            </div>
          </div>
        </div>


      </div>

      <div className="flex gap-3 mt-6 pt-4 border-t border-gray-100">
        <button
          onClick={handleSave}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all duration-200 ${
            showSaved 
              ? 'bg-green-500 text-white' 
              : 'bg-blue-500 text-white hover:bg-blue-600'
          }`}
        >
          {showSaved ? <Check size={18} /> : <Save size={18} />}
          {showSaved ? 'Saved!' : 'Save'}
        </button>
        <button
          onClick={handleReset}
          className="flex items-center gap-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-xl hover:bg-gray-200 transition-all duration-200"
        >
          <RotateCcw size={18} />
          Reset
        </button>
      </div>
    </div>
  );
};
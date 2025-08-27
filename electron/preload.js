// Preload script for security
const { contextBridge, ipcRenderer } = require('electron');

console.log('Preload script loading...');

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Menu event listeners
  onMenuNewProject: (callback) => ipcRenderer.on('menu-new-project', callback),
  onMenuExportData: (callback) => ipcRenderer.on('menu-export-data', callback),
  onMenuToggleTimer: (callback) => ipcRenderer.on('menu-toggle-timer', callback),
  onMenuPauseTimer: (callback) => ipcRenderer.on('menu-pause-timer', callback),
  onMenuStartBreak: (callback) => ipcRenderer.on('menu-start-break', callback),
  onMenuViewTimer: (callback) => ipcRenderer.on('menu-view-timer', callback),
  onMenuViewProjects: (callback) => ipcRenderer.on('menu-view-projects', callback),
  onMenuViewReports: (callback) => ipcRenderer.on('menu-view-reports', callback),
  
  // Widget functionality
  minimizeToWidget: () => ipcRenderer.invoke('minimize-to-widget'),
  restoreFromWidget: () => ipcRenderer.invoke('restore-from-widget'),
  isWidgetMode: () => ipcRenderer.invoke('is-widget-mode'),
  
  // Audio functionality
  playNotificationSound: () => ipcRenderer.invoke('play-notification-sound'),
  
  // Platform info
  platform: process.platform,
  
  // App info
  getVersion: () => ipcRenderer.invoke('get-version')
});

console.log('electronAPI exposed to window');
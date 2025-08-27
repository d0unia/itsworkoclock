declare global {
  interface Window {
    electronAPI?: {
      // Menu event listeners
      onMenuNewProject: (callback: () => void) => void;
      onMenuExportData: (callback: () => void) => void;
      onMenuToggleTimer: (callback: () => void) => void;
      onMenuPauseTimer: (callback: () => void) => void;
      onMenuStartBreak: (callback: () => void) => void;
      onMenuViewTimer: (callback: () => void) => void;
      onMenuViewProjects: (callback: () => void) => void;
      onMenuViewReports: (callback: () => void) => void;
      
      // Widget functionality
      minimizeToWidget: () => Promise<void>;
      restoreFromWidget: () => Promise<void>;
      isWidgetMode: () => Promise<boolean>;
      
      // Platform info
      platform: string;
      
      // App info
      getVersion: () => Promise<string>;
    };
  }
}

export {};
# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is "It's Work O'Clock" - a production-ready time tracking Electron application built with React, TypeScript, and Vite. The app features a main window interface (800x720px) and a compact floating widget mode (200x140px) for minimal desktop presence.

## Development Commands

```bash
# Start development server
npm run dev

# Run linting (ESLint with TypeScript)
npm run lint

# Build for production
npm run build

# Run Electron app in development (with hot reload)
npm run electron-dev

# Run Electron app with production build
npm run electron

# Package Electron app for distribution
npm run package-electron

# Create distributable packages (DMG, exe, AppImage)
npm run dist
```

## Architecture

### Core Structure
- **React 18 Frontend**: Modern React with hooks and TypeScript for type safety
- **Electron Backend**: Cross-platform desktop wrapper with secure IPC communication
- **Vite Build Tool**: Fast HMR development and optimized production builds
- **TailwindCSS**: Utility-first responsive styling with consistent design system

### Key Components

#### Main Application (`App.tsx`)
- Tab-based navigation: Timer, Projects, Reports, Settings
- Handles widget mode routing via hash (`#/widget`)
- Manages shared state and data flow between components
- Fixed 800x720px window size optimized for usability

#### Core Components
- **`TimerWidget.tsx`**: Primary timer interface with project selection
  - Real-time timer display (hh:mm:ss format)
  - Project quick-start buttons with emoji indicators
  - Pomodoro mode toggle and status display
  - Fixed break button at top, scrollable project list
- **`FloatingWidget.tsx`**: Minimal 200x140px always-on-top widget
  - Compact timer display with status indicators
  - Draggable interface with "Exit Float" button
  - Optimized layout prevents scrolling
- **`ProjectManager.tsx`**: Complete project lifecycle management
  - Project creation with emoji selection (60+ options)
  - Inline editing and soft delete (archival)
  - Visual project indicators and status management
- **`ReportViewer.tsx`**: Comprehensive analytics and reporting
  - Multi-view reports: Daily, Weekly, Monthly, Custom Date Range
  - Project filtering and date navigation
  - Session details with precise timing
  - CSV export functionality with dynamic filenames
- **`SettingsPanel.tsx`**: Complete application configuration
  - Pomodoro settings (work/break durations, auto-start)
  - Time tracking preferences (rounding, idle reminders)
  - Notification settings (daily reminders with scheduling)
  - All settings persist instantly via localStorage

### Data Architecture

#### Storage System
- **localStorage-based**: JSON storage with automatic serialization/deserialization
- **Date handling**: Smart date object parsing with timezone support
- **Data integrity**: Soft deletes preserve historical data
- **Real-time sync**: Instant updates across all components

#### Key Data Types
```typescript
interface Project {
  id: string;
  name: string; 
  emoji: string;
  createdAt: Date;
  deletedAt?: Date; // Soft delete for data preservation
}

interface TimeEntry {
  id: string;
  projectId: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // milliseconds
  type: 'work' | 'break';
  pomodoroSession?: boolean;
}

interface TimerState {
  activeProjectId: string | null;
  activeEntryId: string | null;
  isBreak: boolean;
  isPaused: boolean;
  pomodoroMode: boolean;
  pomodoroPhase: 'work' | 'break' | 'idle';
  startTime: Date | null;
  elapsedTime: number;
  lastActivity: Date;
}
```

### Advanced Features

#### Timer System
- **Precision**: 1-second update intervals with millisecond accuracy
- **Single Active Timer**: Automatic previous timer stopping
- **Pomodoro Integration**: 
  - Configurable work/break cycles (default 25min/5min)
  - Smart phase transitions with 2-second delays
  - Auto-start next phase option
  - Visual and notification indicators
- **Break Tracking**: Permanent "Break Time" project, excluded from work calculations
- **Pause/Resume**: Full state preservation during pauses

#### Notification System
- **Idle Reminders**: 
  - Configurable threshold (5-180 minutes, default 60)
  - Smart 15-minute cooldown prevents spam
  - Click-to-restore main window functionality
  - Only active during running timers
- **Pomodoro Notifications**:
  - Phase completion alerts with contextual messages
  - Auto-dismiss on user interaction
  - Prevents duplicate notifications per phase
- **Daily Reminders**:
  - Full scheduling system with next-day rollover
  - User-configurable reminder times
  - Persistent scheduling across app restarts

#### Reporting Engine
- **Multi-View Support**: Daily sessions, weekly summaries, monthly overviews
- **Custom Date Ranges**: Arbitrary start/end date selection
- **Advanced Filtering**: Project-specific or global views
- **Data Visualization**: 
  - Project breakdown with percentages
  - Work vs break time totals
  - Session-level detail with precise timestamps
- **Export Capabilities**: CSV format with complete session data

### Electron Integration

#### Window Management
- **Main Window**: 800x720px fixed size, resizable disabled for consistency
- **Floating Widget**: 200x140px frameless, always-on-top, draggable
- **IPC Communication**: Secure message passing for widget state changes
- **Menu Integration**: Keyboard shortcuts (⌘⇧M for widget toggle)
- **Platform Behaviors**: macOS dock hiding in widget mode

#### Security Features
- **Context Isolation**: Enabled for security
- **Node Integration**: Disabled in renderer processes
- **Preload Script**: Secure API exposure via `window.electronAPI`
- **Content Security**: External navigation prevention

## Project Structure

```
src/
├── components/
│   ├── FloatingWidget.tsx    # Compact floating timer widget
│   ├── ProjectManager.tsx    # Project CRUD operations
│   ├── ReportViewer.tsx      # Analytics and reporting
│   ├── SettingsPanel.tsx     # Application configuration
│   └── TimerWidget.tsx       # Main timer interface
├── hooks/
│   ├── useLocalStorage.ts    # Persistent state management
│   └── useTimer.ts           # Core timer logic and state
├── types/
│   ├── global.d.ts          # Electron API type definitions
│   └── index.ts             # Core application types
├── utils/
│   └── helpers.ts           # Utility functions and report generation
├── App.tsx                  # Main application component
└── main.tsx                 # React root and setup

electron/
├── main.js                  # Electron main process
└── preload.js              # Secure renderer API bridge
```

## Development Guidelines

### Code Standards
- **TypeScript**: Strict type checking enabled
- **React Hooks**: Functional components with proper dependency arrays
- **Error Boundaries**: Graceful error handling
- **Performance**: Optimized re-renders with useMemo and useCallback
- **Accessibility**: Keyboard navigation and semantic HTML

### Build Configuration
- **Vite Configuration**: Optimized for Electron with proper asset handling
- **ESLint**: TypeScript and React hooks rules enabled
- **PostCSS**: Tailwind processing with autoprefixer
- **Electron Builder**: Multi-platform packaging (macOS, Windows, Linux)

### Testing Notes
- Development server: `http://localhost:5173` (strict port requirement)
- Widget mode: Access via `http://localhost:5173/#/widget`
- Build output: `dist/` directory with proper asset bundling
- Electron packaging: `release/` directory with platform-specific builds

## Production Features

### Performance Optimizations
- **Memory Management**: Proper cleanup of timers and intervals
- **State Efficiency**: Minimal re-renders with optimized state structure
- **Bundle Size**: Tree-shaking and code splitting where beneficial
- **Startup Time**: Fast app initialization with lazy loading

### User Experience
- **Responsive Design**: Consistent layouts across window sizes
- **Visual Feedback**: Loading states and transition animations
- **Keyboard Shortcuts**: Power user accessibility
- **Data Safety**: Automatic saves and recovery mechanisms

### Cross-Platform Support
- **macOS**: Native menu bar integration and dock behaviors
- **Windows**: System tray and taskbar integration
- **Linux**: Desktop environment compatibility

This is a production-ready application suitable for daily use by professionals needing precise time tracking with minimal friction.
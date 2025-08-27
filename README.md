# It's Work O'Clock ⏰

A **production-ready time tracking Electron application** built with **React, TypeScript, and Vite**.

It provides:

* A **main desktop interface** (800×720px)
* A **floating widget mode** (200×140px) for minimal desktop presence

---

## 🚀 Development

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

---

## 🏗️ Architecture

### Core Stack

* **React 18 + TypeScript** – modern, type-safe frontend
* **Electron** – cross-platform desktop wrapper with secure IPC
* **Vite** – lightning-fast dev + optimized builds
* **TailwindCSS** – utility-first styling & design system

### Key Components

* **`App.tsx`** – root application with tab-based navigation (Timer, Projects, Reports, Settings)
* **`TimerWidget.tsx`** – main timer UI with real-time tracking & Pomodoro support
* **`FloatingWidget.tsx`** – compact always-on-top widget with draggable interface
* **`ProjectManager.tsx`** – project creation, editing, soft-delete, emoji tagging
* **`ReportViewer.tsx`** – daily/weekly/monthly/custom reports with CSV export
* **`SettingsPanel.tsx`** – app-wide config (Pomodoro, idle reminders, notifications)

---

## 💾 Data Architecture

### Storage

* **localStorage** with JSON serialization
* **Timezone-aware** date parsing
* **Soft deletes** for historical integrity
* **Real-time sync** across components

### Core Types

```ts
interface Project {
  id: string;
  name: string; 
  emoji: string;
  createdAt: Date;
  deletedAt?: Date;
}

interface TimeEntry {
  id: string;
  projectId: string;
  startTime: Date;
  endTime?: Date;
  duration: number;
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

---

## ⚡ Features

### Timer System

* 1s updates with millisecond accuracy
* Single active timer enforcement
* Pomodoro integration (configurable 25/5 cycles, auto-start, smart transitions)
* Permanent “Break Time” project excluded from work totals
* Pause/Resume with full state preservation

### Notifications

* **Idle Reminders** – configurable (5–180 min), with spam protection
* **Pomodoro Alerts** – phase completion popups
* **Daily Reminders** – scheduled, persistent across restarts

### Reporting

* Daily / Weekly / Monthly / Custom reports
* Project filtering & date navigation
* Work vs Break breakdowns
* CSV export with detailed session data

---

## 🖥️ Electron Integration

* **Main Window**: fixed 800×720px
* **Floating Widget**: frameless 200×140px, draggable, always-on-top
* **Keyboard shortcuts** (e.g. `⌘⇧M` to toggle widget)
* **Security**: context isolation, disabled node integration, secure preload APIs

---

## 📂 Project Structure

```
src/
├── components/
│   ├── FloatingWidget.tsx
│   ├── ProjectManager.tsx
│   ├── ReportViewer.tsx
│   ├── SettingsPanel.tsx
│   └── TimerWidget.tsx
├── hooks/
│   ├── useLocalStorage.ts
│   └── useTimer.ts
├── types/
│   ├── global.d.ts
│   └── index.ts
├── utils/
│   └── helpers.ts
├── App.tsx
└── main.tsx

electron/
├── main.js
└── preload.js
```

---

## 🛠️ Development Guidelines

* **TypeScript strict mode** enabled
* **React Hooks only** (functional components)
* **ESLint + React Hooks rules** enforced
* **Error Boundaries** for resilience
* **Performance** via `useMemo` / `useCallback`
* **Accessibility** via semantic HTML + keyboard nav

### Testing

* Dev server: `http://localhost:5173`
* Widget mode: `http://localhost:5173/#/widget`
* Builds:

  * `dist/` → frontend assets
  * `release/` → packaged desktop apps

---

## 🚢 Production-Ready

### Optimizations

* Clean timer/interval lifecycle management
* Minimal re-renders, optimized state
* Tree-shaking & code splitting
* Fast startup with lazy loading

### UX

* Responsive layouts across modes
* Smooth animations & feedback
* Keyboard shortcuts for power users
* Auto-save & recovery

### Cross-Platform

* **macOS**: dock integration + menu bar
* **Windows**: system tray & taskbar support
* **Linux**: DE compatibility

---

## 📌 Summary

**It’s Work O’Clock** is a **professional-grade time tracker** that combines **precision, Pomodoro focus, and flexible reporting** in a lightweight, cross-platform Electron app.

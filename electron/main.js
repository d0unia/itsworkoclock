const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');
const isDev = process.env.NODE_ENV === 'development';

// Keep a global reference of the window object
let mainWindow;
let floatingWidget = null;
let isWidgetMode = false;

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 800,
    height: 720,
    minWidth: 800,
    minHeight: 720,
    resizable: false,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      webSecurity: true,
      preload: path.join(__dirname, 'preload.js')
    },
    titleBarStyle: 'default',
    vibrancy: 'under-window',
    transparent: false,
    frame: true,
    show: false,
    icon: path.join(__dirname, '../public/itsworkoclock.png')
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    // In production, load from the app bundle
    const indexPath = path.join(__dirname, '../dist/index.html');
    console.log('Loading file from:', indexPath);
    console.log('__dirname:', __dirname);
    console.log('Process cwd:', process.cwd());
    
    // Check if file exists before loading
    if (fs.existsSync(indexPath)) {
      console.log('Index.html found, loading...');
      mainWindow.loadFile(indexPath);
    } else {
      console.error('Index.html not found at:', indexPath);
      // Try alternative paths
      const altPath1 = path.join(process.resourcesPath, 'app.asar', 'dist', 'index.html');
      const altPath2 = path.join(process.resourcesPath, 'dist', 'index.html');
      
      console.log('Trying alternative path 1:', altPath1);
      console.log('Trying alternative path 2:', altPath2);
      
      if (fs.existsSync(altPath1)) {
        console.log('Loading from alt path 1');
        mainWindow.loadFile(altPath1);
      } else if (fs.existsSync(altPath2)) {
        console.log('Loading from alt path 2');
        mainWindow.loadFile(altPath2);
      } else {
        console.error('No valid index.html found, showing error page');
        mainWindow.loadURL('data:text/html,<h1 style="color: red; text-align: center; margin-top: 50px;">Build files not found. Debug info in console.</h1>');
      }
    }
  }

  // Show window when ready to prevent visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    
    // Focus on app launch
    if (isDev) {
      mainWindow.focus();
      mainWindow.webContents.openDevTools();
    }
  });

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
    if (floatingWidget) {
      floatingWidget.close();
      floatingWidget = null;
    }
  });

  // Handle page load errors
  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription, validatedURL) => {
    console.error('Failed to load page:', errorCode, errorDescription, validatedURL);
  });

  // Handle external links
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

function createFloatingWidget() {
  if (floatingWidget) {
    floatingWidget.focus();
    return;
  }

  console.log('Creating floating widget with preload:', path.join(__dirname, 'preload.js'));

  floatingWidget = new BrowserWindow({
    width: 200,
    height: 100,
    minWidth: 200,
    minHeight: 100,
    maxWidth: 200,
    maxHeight: 100,
    frame: false,
    transparent: true,
    alwaysOnTop: true,
    skipTaskbar: true,
    resizable: false,
    movable: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      webSecurity: true,
      preload: path.join(__dirname, 'preload.js')
    },
    vibrancy: 'under-window',
    titleBarStyle: 'customButtonsOnHover'
  });

  // Load the widget page
  if (isDev) {
    floatingWidget.loadURL('http://localhost:5173/#/widget');
  } else {
    const indexPath = path.join(__dirname, '../dist/index.html');
    
    if (fs.existsSync(indexPath)) {
      floatingWidget.loadFile(indexPath, { hash: '/widget' });
    } else {
      // Try alternative paths
      const altPath1 = path.join(process.resourcesPath, 'app.asar', 'dist', 'index.html');
      const altPath2 = path.join(process.resourcesPath, 'dist', 'index.html');
      
      if (fs.existsSync(altPath1)) {
        floatingWidget.loadFile(altPath1, { hash: '/widget' });
      } else if (fs.existsSync(altPath2)) {
        floatingWidget.loadFile(altPath2, { hash: '/widget' });
      }
    }
  }

  floatingWidget.on('closed', () => {
    floatingWidget = null;
    isWidgetMode = false;
  });

  // Make window movable by dragging anywhere
  floatingWidget.setMovable(true);
}

function minimizeToWidget() {
  if (mainWindow && !isWidgetMode) {
    createFloatingWidget();
    mainWindow.hide();
    isWidgetMode = true;
    
    // Keep app visible in dock when in widget mode
    // (removed app.dock.hide() call)
  }
}

function restoreFromWidget() {
  if (isWidgetMode && mainWindow) {
    // Show main window first
    mainWindow.show();
    
    // Focus and bring to front
    mainWindow.focus();
    mainWindow.moveTop();
    
    // Close widget after a brief delay to avoid race conditions
    setTimeout(() => {
      if (floatingWidget) {
        floatingWidget.close();
        floatingWidget = null;
      }
    }, 100);
    
    isWidgetMode = false;
  }
}
// IPC handlers
ipcMain.handle('get-version', () => {
  return app.getVersion();
});

ipcMain.handle('minimize-to-widget', () => {
  console.log('IPC minimize-to-widget received');
  minimizeToWidget();
  console.log('minimize function completed');
});

ipcMain.handle('restore-from-widget', () => {
  console.log('IPC restore-from-widget received');
  restoreFromWidget();
  console.log('restore function completed');
});

ipcMain.handle('is-widget-mode', () => {
  return isWidgetMode;
});

ipcMain.handle('play-notification-sound', () => {
  try {
    console.log('Playing notification sound from main process');
    
    // Find the correct path to the audio file
    let audioPath;
    if (isDev) {
      audioPath = path.join(__dirname, '../dist/glass.aiff');
    } else {
      // In production, the file should be in the resources
      audioPath = path.join(process.resourcesPath, 'glass.aiff');
      
      // If not found there, try in the app directory
      if (!fs.existsSync(audioPath)) {
        audioPath = path.join(__dirname, '../dist/glass.aiff');
      }
    }
    
    console.log('Trying to play audio from:', audioPath);
    
    if (fs.existsSync(audioPath)) {
      // Use shell to play the sound (macOS)
      if (process.platform === 'darwin') {
        exec(`afplay "${audioPath}"`, (error, stdout, stderr) => {
          if (error) {
            console.error('Error playing sound:', error);
          } else {
            console.log('Sound played successfully');
          }
        });
      }
    } else {
      console.error('Audio file not found at:', audioPath);
    }
  } catch (error) {
    console.error('Error in play-notification-sound:', error);
  }
});
// App event listeners
app.whenReady().then(() => {
  createWindow();

  // macOS specific behavior
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    } else if (isWidgetMode && mainWindow) {
      restoreFromWidget();
    } else if (mainWindow) {
      mainWindow.show();
      mainWindow.focus();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Security: Prevent navigation to external websites
app.on('web-contents-created', (event, contents) => {
  contents.on('will-navigate', (event, navigationUrl) => {
    const parsedUrl = new URL(navigationUrl);
    
    if (parsedUrl.origin !== 'http://localhost:5173' && parsedUrl.origin !== 'file://') {
      event.preventDefault();
    }
  });
});

// Create application menu
const template = [
  {
    label: 'File',
    submenu: [
      {
        label: 'New Project',
        accelerator: 'CmdOrCtrl+N',
        click: () => {
          mainWindow.webContents.send('menu-new-project');
        }
      },
      { type: 'separator' },
      {
        label: 'Minimize to Widget',
        accelerator: 'CmdOrCtrl+Shift+M',
        click: () => {
          if (isWidgetMode) {
            restoreFromWidget();
          } else {
            minimizeToWidget();
          }
        }
      },
      { type: 'separator' },
      {
        label: 'Export Data',
        accelerator: 'CmdOrCtrl+E',
        click: () => {
          mainWindow.webContents.send('menu-export-data');
        }
      },
      { type: 'separator' },
      {
        role: 'quit'
      }
    ]
  },
  {
    label: 'Timer',
    submenu: [
      {
        label: 'Start/Stop Timer',
        accelerator: 'Space',
        click: () => {
          mainWindow.webContents.send('menu-toggle-timer');
        }
      },
      {
        label: 'Pause Timer',
        accelerator: 'CmdOrCtrl+P',
        click: () => {
          mainWindow.webContents.send('menu-pause-timer');
        }
      },
      {
        label: 'Start Break',
        accelerator: 'CmdOrCtrl+B',
        click: () => {
          mainWindow.webContents.send('menu-start-break');
        }
      }
    ]
  },
  {
    label: 'View',
    submenu: [
      {
        label: 'Timer View',
        accelerator: 'CmdOrCtrl+1',
        click: () => {
          mainWindow.webContents.send('menu-view-timer');
        }
      },
      {
        label: 'Projects View',
        accelerator: 'CmdOrCtrl+2',
        click: () => {
          mainWindow.webContents.send('menu-view-projects');
        }
      },
      {
        label: 'Reports View',
        accelerator: 'CmdOrCtrl+3',
        click: () => {
          mainWindow.webContents.send('menu-view-reports');
        }
      },
      { type: 'separator' },
      { role: 'reload' },
      { role: 'forceReload' },
      { role: 'toggleDevTools' },
      { type: 'separator' },
      { role: 'resetZoom' },
      { role: 'zoomIn' },
      { role: 'zoomOut' },
      { type: 'separator' },
      { role: 'togglefullscreen' }
    ]
  },
  {
    label: 'Window',
    submenu: [
      { role: 'minimize' },
      { role: 'close' }
    ]
  }
];

if (process.platform === 'darwin') {
  template.unshift({
    label: "It's Work O'Clock",
    submenu: [
      { role: 'about' },
      { type: 'separator' },
      { role: 'services' },
      { type: 'separator' },
      { role: 'hide' },
      { role: 'hideOthers' },
      { role: 'unhide' },
      { type: 'separator' },
      { role: 'quit' }
    ]
  });

  // Window menu
  template[4].submenu = [
    { role: 'close' },
    { role: 'minimize' },
    { role: 'zoom' },
    { type: 'separator' },
    { role: 'front' }
  ];
}

const menu = Menu.buildFromTemplate(template);
Menu.setApplicationMenu(menu);
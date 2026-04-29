import { app, shell, BrowserWindow } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import { registerIpcHandlers } from './ipc.js'
import { checkForUpdate, downloadYtDlp } from './ytdlp.js'

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 600,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => mainWindow.show())

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }

  return mainWindow
}

app.whenReady().then(async () => {
  const mainWindow = createWindow()

  // Registrar todos los handlers de IPC
  registerIpcHandlers(mainWindow)

  // Al terminar de cargar la ventana, verificar yt-dlp
  mainWindow.webContents.on('did-finish-load', async () => {
    try {
      const update = await checkForUpdate()

      if (update.needsUpdate) {
        // Hay que instalar o actualizar, avisamos al frontend
        mainWindow.webContents.send('ytdlp:status', {
          status: update.currentVersion ? 'needs-update' : 'needs-install',
          currentVersion: update.currentVersion,
          latestVersion: update.latestVersion
        })

        // Descargar automáticamente
        await downloadYtDlp((progress) => {
          mainWindow.webContents.send('ytdlp:progress', progress)
        })

        mainWindow.webContents.send('ytdlp:status', {
          status: 'ready',
          currentVersion: update.latestVersion
        })

      } else {
        // Todo bien, yt-dlp está al día
        mainWindow.webContents.send('ytdlp:status', {
          status: 'ready',
          currentVersion: update.currentVersion
        })
      }

    } catch (e) {
      mainWindow.webContents.send('ytdlp:status', {
        status: 'error',
        message: e.message
      })
    }
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
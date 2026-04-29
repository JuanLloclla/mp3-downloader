/** 
import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'
import fs from 'fs'
import https from 'https'
import { spawn } from 'child_process'
import axios from 'axios'

// ── Ruta donde vivirá el binario de yt-dlp ──────────────────────────────────
function getYtDlpPath() {
  const binName = process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp'
  // En dev: proyecto/resources/bin/   En prod: junto al ejecutable
  const base = app.isPackaged
    ? join(process.resourcesPath, 'bin')
    : join(app.getAppPath(), 'resources', 'bin')
  return join(base, binName)
}

// ── Descarga yt-dlp desde GitHub ────────────────────────────────────────────
async function downloadYtDlp(onProgress) {
  const ytDlpPath = getYtDlpPath()
  const platform = process.platform
  const assetName =
    platform === 'win32' ? 'yt-dlp.exe' :
    platform === 'linux'  ? 'yt-dlp'    : 'yt-dlp_macos'

  // Obtener la última versión de GitHub
  const release = await axios.get(
    'https://api.github.com/repos/yt-dlp/yt-dlp/releases/latest'
  )
  const asset = release.data.assets.find(a => a.name === assetName)
  if (!asset) throw new Error('No se encontró el binario para este sistema')

  const latestVersion = release.data.tag_name
  onProgress?.({ status: 'downloading', version: latestVersion })

  // Crear carpeta bin si no existe
  fs.mkdirSync(join(ytDlpPath, '..'), { recursive: true })

  // Descargar el binario
  const writer = fs.createWriteStream(ytDlpPath)
  const response = await axios({
    url: asset.browser_download_url,
    method: 'GET',
    responseType: 'stream',
  })

  const total = parseInt(response.headers['content-length'] || '0')
  let downloaded = 0
  response.data.on('data', chunk => {
    downloaded += chunk.length
    if (total) onProgress?.({ status: 'progress', percent: Math.round((downloaded / total) * 100) })
  })
  response.data.pipe(writer)

  await new Promise((resolve, reject) => {
    writer.on('finish', resolve)
    writer.on('error', reject)
  })

  // En Linux/Mac darle permisos de ejecución
  if (platform !== 'win32') fs.chmodSync(ytDlpPath, 0o755)

  // Guardar versión instalada
  const versionFile = join(ytDlpPath, '..', 'version.txt')
  fs.writeFileSync(versionFile, latestVersion)

  onProgress?.({ status: 'done', version: latestVersion })
  return latestVersion
}

// ── Verificar si hay actualización disponible ────────────────────────────────
async function checkForUpdate() {
  const ytDlpPath = getYtDlpPath()
  const versionFile = join(ytDlpPath, '..', 'version.txt')

  const release = await axios.get(
    'https://api.github.com/repos/yt-dlp/yt-dlp/releases/latest'
  )
  const latestVersion = release.data.tag_name

  if (!fs.existsSync(ytDlpPath) || !fs.existsSync(versionFile)) {
    return { needsUpdate: true, latestVersion, currentVersion: null }
  }

  const currentVersion = fs.readFileSync(versionFile, 'utf8').trim()
  return {
    needsUpdate: currentVersion !== latestVersion,
    latestVersion,
    currentVersion
  }
}

// ── Crear ventana principal ──────────────────────────────────────────────────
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

// ── App ready ────────────────────────────────────────────────────────────────
app.whenReady().then(async () => {
  const mainWindow = createWindow()

  // Esperar a que la ventana cargue antes de verificar yt-dlp
  mainWindow.webContents.on('did-finish-load', async () => {
    try {
      const { needsUpdate, latestVersion, currentVersion } = await checkForUpdate()
      mainWindow.webContents.send('ytdlp:status', {
        status: needsUpdate ? 'needs-install' : 'ready',
        currentVersion,
        latestVersion
      })
    } catch (e) {
      console.error('Error verificando yt-dlp:', e.message)
      mainWindow.webContents.send('ytdlp:status', {
        status: 'error',
        message: e.message
      })
    }
  })
  app.on('browser-window-created', (_, window) => {
    // atajo dev: Ctrl+R recarga, F12 abre devtools
  })

  // Al iniciar, verificar yt-dlp
  try {
    const { needsUpdate, latestVersion, currentVersion } = await checkForUpdate()
    if (needsUpdate) {
      mainWindow.webContents.once('did-finish-load', () => {
        mainWindow.webContents.send('ytdlp:status', {
          status: 'needs-install',
          currentVersion,
          latestVersion
        })
      })
    } else {
      mainWindow.webContents.once('did-finish-load', () => {
        mainWindow.webContents.send('ytdlp:status', {
          status: 'ready',
          currentVersion
        })
      })
    }
  } catch (e) {
    console.error('Error verificando yt-dlp:', e.message)
  }

  // IPC: instalar o actualizar yt-dlp
  ipcMain.handle('ytdlp:install', async (event) => {
    await downloadYtDlp((progress) => {
      event.sender.send('ytdlp:progress', progress)
    })
    return { success: true }
  })

  // IPC: descargar audio
  ipcMain.handle('download:start', async (event, { url, outputDir }) => {
    const ytDlpPath = getYtDlpPath()
    return new Promise((resolve, reject) => {
      const args = [
        '-x', '--audio-format', 'mp3',
        '--audio-quality', '0',
        '-o', join(outputDir, '%(title)s.%(ext)s'),
        url
      ]
      const proc = spawn(ytDlpPath, args)
      proc.stdout.on('data', d => event.sender.send('download:progress', d.toString()))
      proc.stderr.on('data', d => event.sender.send('download:progress', d.toString()))
      proc.on('close', code =>
        code === 0 ? resolve({ success: true }) : reject(new Error('yt-dlp falló'))
      )
    })
  })

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

*/
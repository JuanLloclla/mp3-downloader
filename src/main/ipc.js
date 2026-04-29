import { ipcMain, dialog } from 'electron'
import { checkForUpdate, downloadYtDlp, getMetadata } from './ytdlp.js'
import { spawn } from 'child_process'
import { getYtDlpPath } from './ytdlp.js'
import { join } from 'path'

/**
 * Registra todos los handlers de IPC.
 * Se llama una sola vez cuando la app arranca.
 */
export function registerIpcHandlers(mainWindow) {

  // Verificar si yt-dlp necesita instalarse o actualizarse
  ipcMain.handle('ytdlp:check', async () => {
    return await checkForUpdate()
  })

  // ── Instalar o actualizar yt-dlp ──────────────────────────────────────────
  ipcMain.handle('ytdlp:install', async (event) => {
    await downloadYtDlp((progress) => {
      // Mandamos el progreso al frontend en tiempo real
      event.sender.send('ytdlp:progress', progress)
    })
    return { success: true }
  })

  // ── Obtener metadata de una URL ───────────────────────────────────────────
  ipcMain.handle('metadata:get', async (_, url) => {
    return await getMetadata(url)
  })

  // ── Abrir explorador de carpetas nativo ───────────────────────────────────
  ipcMain.handle('dialog:chooseFolder', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory']
    })
    // result.canceled es true si el usuario cerró sin elegir
    if (result.canceled) return null
    return result.filePaths[0]  // devuelve la ruta elegida
  })

  // ── Iniciar descarga ──────────────────────────────────────────────────────
  ipcMain.handle('download:start', async (event, { url, formatId, outputDir }) => {
    const ytDlpPath = getYtDlpPath()

    const args = [
      '-f', formatId,           // formato elegido por el usuario
      '-x',                     // extraer solo audio
      '--embed-thumbnail',      // incrustar portada
      '--add-metadata',         // agregar metadata (título, artista, etc)
      '-o', join(outputDir, '%(title)s.%(ext)s'),  // nombre del archivo
      url
    ]

    return new Promise((resolve, reject) => {
      const proc = spawn(ytDlpPath, args)

      // Mandamos cada línea de output al frontend
      proc.stdout.on('data', d => {
        event.sender.send('download:progress', d.toString())
      })
      proc.stderr.on('data', d => {
        event.sender.send('download:progress', d.toString())
      })

      proc.on('close', (code) => {
        if (code === 0) {
          resolve({ success: true })
        } else {
          reject(new Error('La descarga falló'))
        }
      })
    })
  })
}
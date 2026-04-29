import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('api', {

  // ── yt-dlp ────────────────────────────────────────────────────────────────
  // Escuchar el estado de yt-dlp (ready, needs-install, needs-update, error)
  onYtDlpStatus:   (cb) => ipcRenderer.on('ytdlp:status',   (_, data) => cb(data)),

  // Escuchar el progreso de descarga de yt-dlp (porcentaje)
  onYtDlpProgress: (cb) => ipcRenderer.on('ytdlp:progress', (_, data) => cb(data)),

  // Instalar o actualizar yt-dlp manualmente (botón en el frontend)
  installYtDlp: () => ipcRenderer.invoke('ytdlp:install'),

  // ── Metadata ──────────────────────────────────────────────────────────────
  // Obtener título, formatos, thumbnail de una URL
  getMetadata: (url) => ipcRenderer.invoke('metadata:get', url),

  // ── Carpeta ───────────────────────────────────────────────────────────────
  // Abrir explorador nativo y devolver la ruta elegida
  chooseFolder: () => ipcRenderer.invoke('dialog:chooseFolder'),

  // ── Descarga ──────────────────────────────────────────────────────────────
  // Iniciar la descarga con la URL, formato y carpeta
  startDownload: (opts) => ipcRenderer.invoke('download:start', opts),

  // Escuchar el output de yt-dlp durante la descarga (logs en tiempo real)
  onDownloadProgress: (cb) => ipcRenderer.on('download:progress', (_, data) => cb(data)),

})
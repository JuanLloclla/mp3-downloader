import { app } from 'electron' // Para obtener rutas de recursos y verificar si el binario existe
import { join } from 'path' // Para construir rutas de archivos 
import fs from 'fs' // Para verificar si el binario existe
import axios from 'axios'
import { execFile } from 'child_process' // Para ejecutar el binario de yt-dlp y obtener su versión

const GITHUB_API = 'https://api.github.com/repos/yt-dlp/yt-dlp/releases/latest'

// Devuelve la ruta completa donde vive el binario de yt-dlp.
// En desarrollo: proyecto/resources/bin/yt-dlp
// En producción: junto al ejecutable instalado
export function getYtDlpPath() {
  const binName = process.platform === 'win32' ? 'yt-dlp.exe' : 'yt-dlp'

  const base = app.isPackaged // Si la app esta empaquetada, el binario va junto al ejecutable. Si no, va en resources/bin
    ? join(process.resourcesPath, 'bin')
    : join(app.getAppPath(), 'resources', 'bin')

  return join(base, binName)
}

// Devuelve true si el binario de yt-dlp existe en disco.
export function ytDlpExists() {
  return fs.existsSync(getYtDlpPath())
}

// Lee la versión instalada desde version.txt
export function getCurrentVersion() {
  const versionFile = join(getYtDlpPath(), '..', 'version.txt')

  if (!fs.existsSync(versionFile)) return null

  return fs.readFileSync(versionFile, 'utf8').trim()
}

// Le pregunta a GitHub cuál es el último release de yt-dlp
export async function getLatestVersion() {
  const response = await axios.get(GITHUB_API)
  return response.data.tag_name
}

// Compara la versión instalada con la de GitHub. Devuelve un objeto con toda la info necesaria
export async function checkForUpdate() {
  const currentVersion = getCurrentVersion()
  const latestVersion = await getLatestVersion()

  return {
    needsUpdate: currentVersion !== latestVersion,
    currentVersion,  // null si no está instalado
    latestVersion
  }
}

/**
 * Descarga el binario de yt-dlp desde GitHub
 * onProgress es una función que se llama durante la descarga
 * para reportar el porcentaje al frontend
 */
export async function downloadYtDlp(onProgress) {
  // Detectar qué archivo descargar según el sistema operativo
  const assetName =
    process.platform === 'win32' ? 'yt-dlp.exe' :
    process.platform === 'linux'  ? 'yt-dlp'    : 'yt-dlp_macos'

  // Obtener info del último release de GitHub
  const response = await axios.get(GITHUB_API)
  const latestVersion = response.data.tag_name

  // Buscar el archivo correcto dentro de los assets del release
  const asset = response.data.assets.find(a => a.name === assetName)
  if (!asset) throw new Error(`No se encontró binario para ${process.platform}`)

  onProgress?.({ step: 'downloading', percent: 0, version: latestVersion })

  // Crear la carpeta resources/bin/ si no existe
  const ytDlpPath = getYtDlpPath()
  fs.mkdirSync(join(ytDlpPath, '..'), { recursive: true })

  // Descargar el archivo en modo stream para reportar progreso
  const download = await axios({
    url: asset.browser_download_url,
    method: 'GET',
    responseType: 'stream'
  })

  const totalBytes = parseInt(download.headers['content-length'] || '0')
  let downloadedBytes = 0

  // Cada vez que llega un chunk, calcular el porcentaje
  download.data.on('data', (chunk) => {
    downloadedBytes += chunk.length
    if (totalBytes) {
      const percent = Math.round((downloadedBytes / totalBytes) * 100)
      onProgress?.({ step: 'downloading', percent })
    }
  })

  // Escribir el archivo en disco
  const writer = fs.createWriteStream(ytDlpPath)
  download.data.pipe(writer)

  // Esperar a que termine de escribirse completamente
  await new Promise((resolve, reject) => {
    writer.on('finish', resolve)
    writer.on('error', reject)
  })

  // En Linux/Mac darle permisos de ejecución (en Windows no es necesario)
  if (process.platform !== 'win32') {
    fs.chmodSync(ytDlpPath, 0o755)
  }

  // Guardar la versión instalada en version.txt
  const versionFile = join(ytDlpPath, '..', 'version.txt')
  fs.writeFileSync(versionFile, latestVersion)

  onProgress?.({ step: 'done', percent: 100, version: latestVersion })

  return latestVersion
}

// Obtiene la metadata de una URL sin descargar nada
// Devuelve título, artista, duración, thumbnail y formatos disponibles
export async function getMetadata(url) {
  const ytDlpPath = getYtDlpPath()

  return new Promise((resolve, reject) => {
    execFile(ytDlpPath, ['--dump-json', url], (error, stdout, stderr) => {
      if (error) {
        reject(new Error(`Error obteniendo metadata: ${stderr}`))
        return
      }

      // yt-dlp devuelve un JSON gigante, lo parseamos
      const data = JSON.parse(stdout)

      // Filtrar solo los formatos de audio puro (sin video)
      const audioFormats = data.formats
        .filter(f => f.vcodec === 'none' && f.acodec !== 'none')
        .map(f => ({
          formatId: f.format_id,
          ext:      f.ext,
          codec:    f.acodec,
          bitrate:  Math.round(f.abr || 0),  // kbps
          filesize: f.filesize || null,       // bytes, a veces es null
        }))
        .sort((a, b) => a.bitrate - b.bitrate)  // de menor a mayor calidad

      resolve({
        title:     data.title,
        channel:   data.channel || data.uploader,
        duration:  data.duration,        // en segundos
        thumbnail: data.thumbnail,       // URL de la imagen
        formats:   audioFormats
      })
    })
  })
}
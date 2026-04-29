import { useState, useEffect } from 'react'

export function useYtDlp() {
  const [ytDlpStatus, setYtDlpStatus] = useState({
    status: 'checking', // checking | ready | needs-install | needs-update | installing | error
    currentVersion: null,
    latestVersion: null,
    percent: 0,
  })

  useEffect(() => {
    // Escuchar estado de yt-dlp desde el backend
    window.api.onYtDlpStatus((data) => {
      setYtDlpStatus((prev) => ({ ...prev, ...data }))
    })

    // Escuchar progreso de descarga de yt-dlp
    window.api.onYtDlpProgress((data) => {
      setYtDlpStatus((prev) => ({ ...prev, ...data }))
    })
  }, [])

  // Instalar o actualizar yt-dlp manualmente
  const installYtDlp = async () => {
    setYtDlpStatus((prev) => ({ ...prev, status: 'installing', percent: 0 }))
    try {
      await window.api.installYtDlp()
    } catch (e) {
      setYtDlpStatus((prev) => ({ ...prev, status: 'error', message: e.message }))
    }
  }

  return { ytDlpStatus, installYtDlp }
}
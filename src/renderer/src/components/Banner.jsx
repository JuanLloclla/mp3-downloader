function Banner({ ytDlpStatus, installYtDlp }) {
  const { status, currentVersion, latestVersion, percent } = ytDlpStatus

  // Si está listo no mostramos nada
  if (status === 'ready') return null

  const banners = {
    checking: {
      bg: 'border-white/10 bg-white/5',
      content: (
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-white/30 animate-pulse" />
          <p className="text-white/50 text-sm">Verificando yt-dlp...</p>
        </div>
      )
    },
    'needs-install': {
      bg: 'border-yellow-500/20 bg-yellow-500/5',
      content: (
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-yellow-400" />
            <p className="text-yellow-400/80 text-sm">
              yt-dlp no está instalado — versión disponible: <span className="text-yellow-400 font-mono">{latestVersion}</span>
            </p>
          </div>
          <button
            onClick={installYtDlp}
            className="text-xs px-4 py-1.5 rounded-md bg-yellow-500/20 text-yellow-400 border border-yellow-500/30 hover:bg-yellow-500/30 transition-all"
          >
            Instalar
          </button>
        </div>
      )
    },
    'needs-update': {
      bg: 'border-cyan-500/20 bg-cyan-500/5',
      content: (
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 rounded-full bg-cyan-400" />
            <p className="text-cyan-400/80 text-sm">
              Actualización disponible: <span className="font-mono text-white/40 line-through">{currentVersion}</span>
              <span className="mx-2 text-white/20">→</span>
              <span className="font-mono text-cyan-400">{latestVersion}</span>
            </p>
          </div>
          <button
            onClick={installYtDlp}
            className="text-xs px-4 py-1.5 rounded-md bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/30 transition-all"
          >
            Actualizar
          </button>
        </div>
      )
    },
    installing: {
      bg: 'border-cyan-500/20 bg-cyan-500/5',
      content: (
        <div className="flex items-center gap-4 w-full">
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse" />
          <p className="text-cyan-400/80 text-sm">
            {percent > 0 ? `Descargando yt-dlp... ${percent}%` : 'Iniciando descarga...'}
          </p>
          {/* Barra de progreso */}
          <div className="flex-1 h-1 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-cyan-400 rounded-full transition-all duration-300"
              style={{ width: `${percent || 0}%` }}
            />
          </div>
        </div>
      )
    },
    error: {
      bg: 'border-red-500/20 bg-red-500/5',
      content: (
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 rounded-full bg-red-400" />
          <p className="text-red-400/80 text-sm">
            Error: {ytDlpStatus.message}
          </p>
          <button
            onClick={installYtDlp}
            className="text-xs px-4 py-1.5 rounded-md bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 transition-all ml-auto"
          >
            Reintentar
          </button>
        </div>
      )
    }
  }

  const banner = banners[status]
  if (!banner) return null

  return (
    <div className={`mx-6 mt-4 px-4 py-3 rounded-lg border flex items-center ${banner.bg}`}>
      {banner.content}
    </div>
  )
}

export default Banner
function Settings({ ytDlpStatus, installYtDlp }) {
  const { status, currentVersion, latestVersion } = ytDlpStatus

  const isUpdating = status === 'installing'
  const hasUpdate  = status === 'needs-update'

  return (
    <div className="max-w-2xl">

      {/* Título */}
      <p className="text-white/20 text-xs uppercase tracking-widest mb-1">Sistema</p>
      <h1 className="text-3xl font-bold text-white mb-8">Settings</h1>

      {/* Card — Kernel & Core */}
      <div className="bg-[#0d0d14] border border-white/5 rounded-2xl p-6 mb-4">

        <p className="text-white/30 text-xs uppercase tracking-widest mb-6">
          Kernel & Core
        </p>

        {/* App version */}
        <div className="flex items-center justify-between py-4 border-b border-white/5">
          <div>
            <p className="text-white text-sm font-medium">MP3 Downloader</p>
            <p className="text-cyan-400 text-xs mt-1 flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block" />
              v1.0.0 — Al día
            </p>
          </div>
        </div>

        {/* yt-dlp version */}
        <div className="flex items-center justify-between py-4">
          <div>
            <p className="text-white text-sm font-medium">yt-dlp</p>

            {/* Estado según el status */}
            {status === 'checking' && (
              <p className="text-white/30 text-xs mt-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-white/30 animate-pulse inline-block" />
                Verificando...
              </p>
            )}
            {status === 'ready' && (
              <p className="text-cyan-400 text-xs mt-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block" />
                v{currentVersion} — Al día
              </p>
            )}
            {hasUpdate && (
              <p className="text-yellow-400 text-xs mt-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 inline-block" />
                v{currentVersion} — Actualización disponible: v{latestVersion}
              </p>
            )}
            {isUpdating && (
              <p className="text-cyan-400 text-xs mt-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse inline-block" />
                Actualizando...
              </p>
            )}
            {status === 'needs-install' && (
              <p className="text-yellow-400 text-xs mt-1 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-yellow-400 inline-block" />
                No instalado
              </p>
            )}
          </div>

          {/* Botón actualizar — solo visible si hay update o no está instalado */}
          {(hasUpdate || status === 'needs-install') && (
            <button
              onClick={installYtDlp}
              disabled={isUpdating}
              className="px-4 py-2 rounded-xl bg-cyan-500 text-black text-xs font-bold hover:bg-cyan-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {status === 'needs-install' ? 'Instalar' : 'Actualizar'}
            </button>
          )}

          {isUpdating && (
            <div className="flex items-center gap-2 text-cyan-400 text-xs">
              <div className="w-3 h-3 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
              {ytDlpStatus.percent > 0 ? `${ytDlpStatus.percent}%` : '...'}
            </div>
          )}
        </div>

      </div>

      {/* Card — Visual Atmosphere (solo visual, no funcional) */}
      <div className="bg-[#0d0d14] border border-white/5 rounded-2xl p-6 mb-4">

        <p className="text-white/30 text-xs uppercase tracking-widest mb-6">
          Aesthetics
        </p>

        <h2 className="text-white text-xl font-semibold mb-4">Visual Atmosphere</h2>

        <div className="flex gap-3">
          {/* Tema Obsidian Neon — activo */}
          <div className="relative flex-1 bg-[#0a0a0f] border border-cyan-500/30 rounded-xl p-4 cursor-not-allowed">
            <div className="w-8 h-8 rounded-full bg-cyan-400 mb-3" />
            <div className="h-2 bg-white/10 rounded mb-1.5" />
            <div className="h-2 bg-white/5 rounded w-2/3" />
            <p className="text-white/50 text-xs mt-3 uppercase tracking-widest">Obsidian Neon</p>
            <div className="absolute top-3 right-3 bg-cyan-500/20 border border-cyan-500/30 text-cyan-400 text-xs px-2 py-0.5 rounded-full">
              Active
            </div>
          </div>

          {/* Tema Luminescent Light — no activo */}
          <div className="relative flex-1 bg-[#f0f0f0]/5 border border-white/5 rounded-xl p-4 cursor-not-allowed opacity-40">
            <div className="w-8 h-8 rounded-full bg-white/30 mb-3" />
            <div className="h-2 bg-white/10 rounded mb-1.5" />
            <div className="h-2 bg-white/5 rounded w-2/3" />
            <p className="text-white/50 text-xs mt-3 uppercase tracking-widest">Luminescent Light</p>
          </div>
        </div>

      </div>

      {/* Card — Localization (solo visual, no funcional) */}
      <div className="bg-[#0d0d14] border border-white/5 rounded-2xl p-6">

        <p className="text-white/30 text-xs uppercase tracking-widest mb-6">
          Localization
        </p>

        <h2 className="text-white text-xl font-semibold mb-4">Interface Language</h2>

        <div className="space-y-2">
          {[
            { flag: '🇵🇪', label: 'Español', active: true },
            { flag: '🇺🇸', label: 'English', active: false },
          ].map((lang) => (
            <div
              key={lang.label}
              className={`flex items-center justify-between px-4 py-3 rounded-xl border cursor-not-allowed
                ${lang.active
                  ? 'border-cyan-500/20 bg-cyan-500/5'
                  : 'border-white/5 bg-transparent opacity-40'
                }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{lang.flag}</span>
                <span className="text-sm text-white/70">{lang.label}</span>
              </div>
              {lang.active && (
                <div className="w-4 h-4 rounded-full border-2 border-cyan-400 flex items-center justify-center">
                  <div className="w-2 h-2 rounded-full bg-cyan-400" />
                </div>
              )}
            </div>
          ))}
        </div>

      </div>

    </div>
  )
}

export default Settings
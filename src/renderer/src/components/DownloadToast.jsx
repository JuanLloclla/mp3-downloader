function DownloadToast({ downloadState }) {
  const { title, percent } = downloadState

  // Radio y circunferencia del círculo SVG
  const radius = 28
  const circumference = 2 * Math.PI * radius
  const strokeDashoffset = circumference - (percent / 100) * circumference

  return (
    <div className="fixed bottom-6 right-6 z-50 bg-[#13131f] border border-white/10 rounded-2xl p-4 flex items-center gap-4 shadow-2xl min-w-72 max-w-80">

      {/* Círculo de progreso */}
      <div className="relative w-16 h-16 shrink-0">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 72 72">
          {/* Círculo de fondo */}
          <circle
            cx="36" cy="36" r={radius}
            fill="none"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="4"
          />
          {/* Círculo de progreso */}
          <circle
            cx="36" cy="36" r={radius}
            fill="none"
            stroke="#22d3ee"
            strokeWidth="4"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-300"
          />
        </svg>
        {/* Porcentaje en el centro */}
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-cyan-400 text-xs font-bold">{percent}%</span>
        </div>
      </div>

      {/* Info de la descarga */}
      <div className="flex-1 min-w-0">
        <p className="text-white/30 text-xs uppercase tracking-widest mb-1">
          Descargando
        </p>
        <p className="text-white text-sm font-medium truncate">
          {title || 'Preparando...'}
        </p>
        {percent === 100 && (
          <p className="text-cyan-400 text-xs mt-1">✓ Completado</p>
        )}
      </div>

    </div>
  )
}

export default DownloadToast
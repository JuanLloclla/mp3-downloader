import { useState, useEffect } from 'react'

function Downloads() {
  const [defaultFolder, setDefaultFolder] = useState('')
  const [saved, setSaved] = useState(false)

  // Al cargar, leer la carpeta guardada en localStorage
  useEffect(() => {
    const saved = localStorage.getItem('defaultFolder')
    if (saved) setDefaultFolder(saved)
  }, [])

  const handleChooseFolder = async () => {
    const folder = await window.api.chooseFolder()
    if (!folder) return  // usuario canceló

    setDefaultFolder(folder)
    localStorage.setItem('defaultFolder', folder)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="max-w-2xl">

      {/* Título */}
      <p className="text-white/20 text-xs uppercase tracking-widest mb-1">Configuración</p>
      <h1 className="text-3xl font-bold text-white mb-8">Downloads</h1>

      {/* Card carpeta por defecto */}
      <div className="bg-[#0d0d14] border border-white/5 rounded-2xl p-6">

        <p className="text-white/30 text-xs uppercase tracking-widest mb-4">
          Carpeta de descarga
        </p>

        <p className="text-white/60 text-sm mb-6">
          Esta carpeta se abrirá por defecto cada vez que vayas a descargar una canción.
          Puedes cambiarla en cualquier momento.
        </p>

        {/* Carpeta seleccionada */}
        <div className="flex items-center gap-3 bg-[#0a0a0f] border border-white/5 rounded-xl px-4 py-3 mb-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white/20 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
          </svg>
          <p className="text-sm font-mono text-white/40 truncate flex-1">
            {defaultFolder || 'Ninguna carpeta seleccionada'}
          </p>
        </div>

        {/* Botón elegir carpeta */}
        <button
          onClick={handleChooseFolder}
          className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-sm hover:bg-cyan-500/20 transition-all"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
          </svg>
          {defaultFolder ? 'Cambiar carpeta' : 'Elegir carpeta'}
        </button>

        {/* Confirmación guardado */}
        {saved && (
          <p className="text-cyan-400 text-xs mt-3 flex items-center gap-2">
            <span>✓</span> Carpeta guardada correctamente
          </p>
        )}

      </div>
    </div>
  )
}

export default Downloads
import { useState } from 'react'

function Home({ ytDlpReady, setDownloadState }) {
  const [url, setUrl]           = useState('')
  const [metadata, setMetadata] = useState(null)
  const [fetching, setFetching] = useState(false)
  const [fetchError, setFetchError] = useState(null)
  const [selectedFormat, setSelectedFormat] = useState(null)

  // ── Obtener metadata de la URL ─────────────────────────────────────────────
  const handleFetch = async () => {
    if (!url.trim() || !ytDlpReady) return

    setFetching(true)
    setMetadata(null)
    setFetchError(null)
    setSelectedFormat(null)

    try {
      const data = await window.api.getMetadata(url)
      setMetadata(data)
      // Preseleccionar el formato de mayor calidad
      if (data.formats.length > 0) {
        setSelectedFormat(data.formats[data.formats.length - 1])
      }
    } catch (e) {
      setFetchError('No se pudo obtener la información. Verifica la URL.')
    } finally {
      setFetching(false)
    }
  }

  // ── Iniciar descarga ───────────────────────────────────────────────────────
  const handleDownload = async () => {
    if (!selectedFormat || !metadata) return

    // Abrir explorador de carpetas
    const folder = await window.api.chooseFolder()
    if (!folder) return

    // Activar el toast
    setDownloadState({ active: true, title: metadata.title, percent: 0 })

    try {
      // Escuchar progreso línea por línea
      window.api.onDownloadProgress((line) => {
        // yt-dlp imprime el porcentaje así: "[download]  45.3% of ..."
        const match = line.match(/(\d+\.?\d*)%/)
        if (match) {
          const percent = Math.round(parseFloat(match[1]))
          setDownloadState((prev) => ({ ...prev, percent }))
        }
      })

      await window.api.startDownload({
        url,
        formatId: selectedFormat.formatId,
        outputDir: folder
      })

      setDownloadState((prev) => ({ ...prev, percent: 100 }))
      setTimeout(() => setDownloadState({ active: false, title: '', percent: 0 }), 3000)

    } catch (e) {
      setDownloadState({ active: false, title: '', percent: 0 })
    }
  }

  // ── Formatear duración de segundos a mm:ss ─────────────────────────────────
  const formatDuration = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m}:${s.toString().padStart(2, '0')}`
  }

  // ── Formatear bytes a MB ───────────────────────────────────────────────────
  const formatSize = (bytes) => {
    if (!bytes) return '~'
    return `${(bytes / 1024 / 1024).toFixed(1)} MB`
  }

  return (
    <div className="max-w-2xl">

      {/* Título */}
      <p className="text-white/20 text-xs uppercase tracking-widest mb-1">Ingestion Engine</p>

      {/* Input URL */}
      <div className="flex gap-3 mb-8 mt-4">
        <div className="flex-1 flex items-center gap-3 bg-[#0d0d14] border border-white/10 rounded-xl px-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4 text-white/20 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
          </svg>
          <input
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleFetch()}
            placeholder="Pega una URL de YouTube aquí..."
            disabled={!ytDlpReady || fetching}
            className="flex-1 bg-transparent py-3.5 text-sm text-white placeholder:text-white/20 outline-none disabled:cursor-not-allowed"
          />
        </div>
        <button
          onClick={handleFetch}
          disabled={!ytDlpReady || fetching || !url.trim()}
          className="px-6 py-3.5 rounded-xl bg-cyan-500 text-black text-sm font-bold hover:bg-cyan-400 transition-all disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {fetching ? (
            <div className="w-4 h-4 border-2 border-black/40 border-t-black rounded-full animate-spin" />
          ) : (
            <>
              FETCH
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </>
          )}
        </button>
      </div>

      {/* Error */}
      {fetchError && (
        <div className="bg-red-500/5 border border-red-500/20 rounded-xl px-4 py-3 mb-6">
          <p className="text-red-400 text-sm">{fetchError}</p>
        </div>
      )}

      {/* Metadata card */}
      {metadata && (
        <>
          <div className="bg-[#0d0d14] border border-white/5 rounded-2xl p-5 mb-4 flex gap-5">

            {/* Thumbnail */}
            <img
              src={metadata.thumbnail}
              alt={metadata.title}
              className="w-28 h-28 rounded-xl object-cover shrink-0"
            />

            {/* Info */}
            <div className="flex-1 min-w-0">
              <p className="text-cyan-400 text-xs uppercase tracking-widest mb-2">
                High-Res Detected
              </p>
              <h2 className="text-white font-bold text-lg leading-tight mb-1 truncate">
                {metadata.title}
              </h2>
              <p className="text-cyan-400/70 text-sm mb-4">{metadata.channel}</p>

              <div className="flex gap-6">
                <div>
                  <p className="text-white/20 text-xs uppercase tracking-widest mb-1">Duration</p>
                  <p className="text-white text-sm font-mono">{formatDuration(metadata.duration)}</p>
                </div>
                <div>
                  <p className="text-white/20 text-xs uppercase tracking-widest mb-1">Formato</p>
                  <p className="text-white text-sm font-mono">
                    {selectedFormat ? `${selectedFormat.bitrate}kbps / ${selectedFormat.ext}` : '—'}
                  </p>
                </div>
                <div>
                  <p className="text-white/20 text-xs uppercase tracking-widest mb-1">Status</p>
                  <p className="text-cyan-400 text-sm flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 inline-block" />
                    Ready
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tabla de formatos */}
          <div className="bg-[#0d0d14] border border-white/5 rounded-2xl overflow-hidden mb-4">

            <div className="px-5 py-4 border-b border-white/5">
              <h3 className="text-white font-semibold">Format Matrices</h3>
              <p className="text-white/30 text-xs mt-0.5">Selecciona la calidad de descarga</p>
            </div>

            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  <th className="text-left px-5 py-3 text-white/20 text-xs uppercase tracking-widest">Formato</th>
                  <th className="text-left px-5 py-3 text-white/20 text-xs uppercase tracking-widest">Codec</th>
                  <th className="text-left px-5 py-3 text-white/20 text-xs uppercase tracking-widest">Bitrate</th>
                  <th className="text-left px-5 py-3 text-white/20 text-xs uppercase tracking-widest">Tamaño</th>
                  <th className="text-left px-5 py-3 text-white/20 text-xs uppercase tracking-widest">Acción</th>
                </tr>
              </thead>
              <tbody>
                {metadata.formats.map((format) => {
                  const isSelected = selectedFormat?.formatId === format.formatId
                  return (
                    <tr
                      key={format.formatId}
                      onClick={() => setSelectedFormat(format)}
                      className={`border-b border-white/5 cursor-pointer transition-all
                        ${isSelected ? 'bg-cyan-500/5' : 'hover:bg-white/2'}`}
                    >
                      <td className="px-5 py-4">
                        <span className={`text-xs font-bold px-2 py-1 rounded font-mono
                          ${format.ext === 'webm' ? 'bg-purple-500/20 text-purple-400' : 'bg-cyan-500/20 text-cyan-400'}`}>
                          {format.ext.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-white/50 text-sm font-mono">{format.codec}</td>
                      <td className="px-5 py-4 text-white/50 text-sm font-mono">{format.bitrate} kbps</td>
                      <td className="px-5 py-4 text-white/50 text-sm">{formatSize(format.filesize)}</td>
                      <td className="px-5 py-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation()
                            setSelectedFormat(format)
                            handleDownload()
                          }}
                          className="flex items-center gap-2 px-4 py-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs hover:bg-cyan-500/20 transition-all"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                          </svg>
                          Download
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Botón descargar formato seleccionado */}
          <button
            onClick={handleDownload}
            className="w-full py-3.5 rounded-xl bg-cyan-500 text-black font-bold text-sm hover:bg-cyan-400 transition-all flex items-center justify-center gap-2"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Descargar — {selectedFormat?.ext?.toUpperCase()} {selectedFormat?.bitrate}kbps
          </button>
        </>
      )}

    </div>
  )
}

export default Home
import { useState } from 'react'
import Sidebar from './components/Sidebar'
import Banner from './components/Banner'
import DownloadToast from './components/DownloadToast'
import Home from './components/pages/Home'
import Downloads from './components/pages/Downloads'
import Settings from './components/pages/Settings'
import { useYtDlp } from './hooks/useYtDlp'

function App() {
  const [activePage, setActivePage] = useState('home')
  const { ytDlpStatus, installYtDlp } = useYtDlp()

  // Estado de la descarga actual (para el toast)
  const [downloadState, setDownloadState] = useState({
    active: false,
    title: '',
    percent: 0,
  })

  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return <Home ytDlpReady={ytDlpStatus.status === 'ready'} setDownloadState={setDownloadState} />
      case 'downloads':
        return <Downloads />
      case 'settings':
        return <Settings ytDlpStatus={ytDlpStatus} installYtDlp={installYtDlp} />
      default:
        return <Home />
    }
  }

  return (
    <div className="flex h-screen bg-[#0a0a0f] text-white overflow-hidden">

      {/* Sidebar izquierdo */}
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      {/* Contenido principal */}
      <div className="flex flex-col flex-1 overflow-hidden">

        {/* Banner de estado de yt-dlp */}
        <Banner ytDlpStatus={ytDlpStatus} installYtDlp={installYtDlp} />

        {/* Página activa */}
        <main className="flex-1 overflow-y-auto p-8">
          {renderPage()}
        </main>

      </div>

      {/* Toast de descarga - esquina inferior derecha */}
      {downloadState.active && (
        <DownloadToast downloadState={downloadState} />
      )}

    </div>
  )
}

export default App
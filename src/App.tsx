import { useCallback, useEffect, useRef, useState, type DragEvent, type ReactNode } from 'react'
import { useGLTF } from '@react-three/drei'
import { Landing } from './components/Landing'
import { Sidebar } from './components/Sidebar'
import { Viewer, type ViewerHandles, type ViewerSettings } from './components/Viewer'
import { formatBytes } from './lib/format'
import type { Sample } from './lib/samples'
import type { ModelInfo, ModelSource, Theme } from './types'

const THEME_KEY = 'glb-viewer:theme'

const DEFAULT_SETTINGS: ViewerSettings = {
  wireframe: false,
  autoRotate: false,
  showGrid: true,
  background: 'dark',
  environment: 'studio',
  clipIndex: null,
  playing: true,
  speed: 1,
}

function readInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY)
    if (saved === 'dark' || saved === 'light') return saved
  } catch {
    // Storage can be unavailable (private mode, blocked cookies); fall back below.
  }
  return window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
}

const baseName = (name: string) => name.replace(/\.(glb|gltf)$/i, '')

export default function App() {
  const [theme, setTheme] = useState<Theme>(readInitialTheme)
  const [source, setSource] = useState<ModelSource | null>(null)
  const [info, setInfo] = useState<ModelInfo | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [settings, setSettings] = useState<ViewerSettings>(DEFAULT_SETTINGS)

  // Refs keep the latest source for cleanup and let the 3D layer publish its callbacks
  // without re-rendering the whole app.
  const sourceRef = useRef<ModelSource | null>(null)
  const handlesRef = useRef<ViewerHandles>({ fit: null, capture: null })

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem(THEME_KEY, theme)
    } catch {
      // Non-fatal: the theme simply will not persist.
    }
  }, [theme])

  // Stop the browser from navigating away when a file is dropped outside the drop zone.
  useEffect(() => {
    const prevent = (event: Event) => event.preventDefault()
    window.addEventListener('dragover', prevent)
    window.addEventListener('drop', prevent)
    return () => {
      window.removeEventListener('dragover', prevent)
      window.removeEventListener('drop', prevent)
    }
  }, [])

  const replaceSource = useCallback((next: ModelSource | null) => {
    const prev = sourceRef.current
    if (prev) {
      if (prev.local) URL.revokeObjectURL(prev.url)
      useGLTF.clear(prev.url)
    }
    sourceRef.current = next
    setSource(next)
    setInfo(null)
    setError(null)
  }, [])

  const openFile = useCallback(
    (file: File) => {
      const ext = file.name.split('.').pop()?.toLowerCase()
      if (ext !== 'glb' && ext !== 'gltf') {
        setError(`"${file.name}" is not a .glb or .gltf file.`)
        return
      }
      replaceSource({
        url: URL.createObjectURL(file),
        name: file.name,
        size: file.size,
        local: true,
      })
    },
    [replaceSource],
  )

  const openUrl = useCallback(
    (raw: string) => {
      let parsed: URL
      try {
        parsed = new URL(raw.trim())
      } catch {
        setError('Enter a full URL, including https://')
        return
      }
      if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
        setError('Only http:// and https:// URLs are supported.')
        return
      }
      const name = parsed.pathname.split('/').filter(Boolean).pop() ?? parsed.host
      replaceSource({ url: parsed.href, name, local: false })
    },
    [replaceSource],
  )

  // Shareable links: ?model=<https URL> opens that model on load.
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get('model')
    if (param) openUrl(param)
  }, [openUrl])

  const openSample = useCallback(
    (sample: Sample) => {
      replaceSource({ url: sample.url, name: `${sample.name}.glb`, local: false })
    },
    [replaceSource],
  )

  const handleLoaded = useCallback((next: ModelInfo) => {
    setInfo(next)
    setSettings((s) => ({ ...s, clipIndex: next.animations.length ? 0 : null }))
  }, [])

  const handleError = useCallback((message: string) => setError(message), [])

  const patchSettings = useCallback((patch: Partial<ViewerSettings>) => {
    setSettings((s) => ({ ...s, ...patch }))
  }, [])

  const exportPng = () => {
    const data = handlesRef.current.capture?.()
    if (!data || !source) return
    const link = document.createElement('a')
    link.href = data
    link.download = `${baseName(source.name)}.png`
    link.click()
  }

  // Keyboard shortcuts. Ignored while typing in form fields.
  const hasAnimations = (info?.animations.length ?? 0) > 0
  useEffect(() => {
    if (!source) return
    const onKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return
      const target = event.target
      if (target instanceof HTMLElement && target.closest('input, textarea, select')) return

      switch (event.key.toLowerCase()) {
        case 'f':
          handlesRef.current.fit?.()
          break
        case 'w':
          setSettings((s) => ({ ...s, wireframe: !s.wireframe }))
          break
        case ' ':
          if (hasAnimations) {
            event.preventDefault()
            setSettings((s) => ({ ...s, playing: !s.playing }))
          }
          break
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [source, hasAnimations])

  const handleViewerDrop = (event: DragEvent<HTMLElement>) => {
    event.preventDefault()
    const file = event.dataTransfer.files[0]
    if (file) openFile(file)
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden="true">&gt;_</span>
          <span className="mono brand-name">glb-viewer</span>
          <span className="sep">/</span>
          <span className="muted small">3D model viewer</span>
        </div>
        <button
          className="icon-btn"
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
        </button>
      </header>

      <main className="main">
        {source ? (
          <section
            className="card viewer-card"
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleViewerDrop}
          >
            <div className="toolbar">
              <div className="file">
                <span className="format mono">
                  {source.name.split('.').pop()?.toUpperCase() ?? 'GLB'}
                </span>
                <span className="mono file-name" title={source.name}>
                  {source.name}
                </span>
                {source.size !== undefined && (
                  <span className="muted small mono">{formatBytes(source.size)}</span>
                )}
              </div>
              <div className="tool-actions">
                <button className="btn" onClick={() => handlesRef.current.fit?.()} disabled={!info}>
                  Fit view
                </button>
                <button className="btn" onClick={exportPng} disabled={!info}>
                  Export PNG
                </button>
                <button className="btn ghost" onClick={() => replaceSource(null)}>
                  Open another
                </button>
              </div>
            </div>

            {error && (
              <p className="notice error" role="alert">
                {error}
              </p>
            )}

            <div className="viewer-body">
              <Viewer
                source={source}
                settings={settings}
                info={info}
                error={error}
                handles={handlesRef.current}
                onLoaded={handleLoaded}
                onError={handleError}
              />
              <Sidebar info={info} settings={settings} onChange={patchSettings} />
            </div>
          </section>
        ) : (
          <Landing
            error={error}
            onFile={openFile}
            onUrl={openUrl}
            onSample={openSample}
          />
        )}
      </main>
    </div>
  )
}

function SunIcon(): ReactNode {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  )
}

function MoonIcon(): ReactNode {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  )
}

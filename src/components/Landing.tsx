import { useRef, useState, type DragEvent, type FormEvent } from 'react'
import { SAMPLES } from '../lib/samples'
import type { Sample } from '../lib/samples'

type Tab = 'upload' | 'url' | 'samples'

interface LandingProps {
  error: string | null
  onFile: (file: File) => void
  onUrl: (url: string) => void
  onSample: (sample: Sample) => void
}

const ACCEPT = '.glb,.gltf,model/gltf-binary,model/gltf+json'

const STEPS = [
  { title: 'Open', text: 'Drop a file or pick a sample' },
  { title: 'Inspect', text: 'Meshes, triangles, materials, clips' },
  { title: 'Explore', text: 'Orbit, animate, export a PNG' },
]

export function Landing({ error, onFile, onUrl, onSample }: LandingProps) {
  const [tab, setTab] = useState<Tab>('upload')
  const [dragging, setDragging] = useState(false)
  const [url, setUrl] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    setDragging(false)
    const file = event.dataTransfer.files[0]
    if (file) onFile(file)
  }

  const submitUrl = (event: FormEvent) => {
    event.preventDefault()
    if (url.trim()) onUrl(url)
  }

  return (
    <section className="card landing" aria-labelledby="landing-title">
      <header className="card-head">
        <span className="crumb">
          <span className="mono">glb-viewer</span>
          <span className="sep">/</span>
          <span className="muted">open a model</span>
        </span>
        <span className="pill mono">glTF 2.0</span>
      </header>

      <div className="hero">
        <div className="eyebrow">
          <span className="dot" /> Ready when you are
        </div>
        <h1 id="landing-title">
          Open a 3D model.
          <span className="muted-line">Inspect it in seconds.</span>
        </h1>
      </div>

      <ol className="steps">
        {STEPS.map((step, i) => (
          <li key={step.title}>
            <span className="step-num mono">{i + 1}</span>
            <span>
              <strong>{step.title}</strong>
              <span className="muted small">{step.text}</span>
            </span>
          </li>
        ))}
      </ol>

      <div className="tabs" role="tablist">
        <button
          role="tab"
          aria-selected={tab === 'upload'}
          className={tab === 'upload' ? 'tab active' : 'tab'}
          onClick={() => setTab('upload')}
        >
          Local file <span className="badge">Default</span>
        </button>
        <button
          role="tab"
          aria-selected={tab === 'url'}
          className={tab === 'url' ? 'tab active' : 'tab'}
          onClick={() => setTab('url')}
        >
          From URL
        </button>
        <button
          role="tab"
          aria-selected={tab === 'samples'}
          className={tab === 'samples' ? 'tab active' : 'tab'}
          onClick={() => setTab('samples')}
        >
          Samples
        </button>
      </div>

      <div className="tab-body">
        {tab === 'upload' && (
          <label
            className={dragging ? 'dropzone dragging' : 'dropzone'}
            onDragOver={(e) => {
              e.preventDefault()
              setDragging(true)
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
          >
            <input
              ref={inputRef}
              type="file"
              accept={ACCEPT}
              hidden
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) onFile(file)
                e.target.value = ''
              }}
            />
            <span className="drop-icon" aria-hidden="true">
              <CubeIcon />
            </span>
            <span className="drop-title">Drop a .glb or .gltf file here</span>
            <span className="muted small">or click to browse · files stay on your device</span>
          </label>
        )}

        {tab === 'url' && (
          <form className="url-form" onSubmit={submitUrl}>
            <label className="field-label mono" htmlFor="model-url">
              $ open --url
            </label>
            <div className="url-row">
              <input
                id="model-url"
                type="url"
                inputMode="url"
                placeholder="https://example.com/model.glb"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                autoComplete="off"
                spellCheck={false}
              />
              <button type="submit" className="btn primary" disabled={!url.trim()}>
                Open
              </button>
            </div>
            <p className="muted small">
              The host must allow cross-origin requests (CORS) for the model to load.
            </p>
          </form>
        )}

        {tab === 'samples' && (
          <ul className="samples">
            {SAMPLES.map((sample) => (
              <li key={sample.id}>
                <button className="sample" onClick={() => onSample(sample)}>
                  <span className="sample-name mono">{sample.name}</span>
                  <span className="muted small">{sample.description}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && (
        <p className="notice error" role="alert">
          {error}
        </p>
      )}

      <footer className="card-foot">
        <span className="muted small">
          Local files are read in your browser and never uploaded.
        </span>
        <span className="muted small mono">&gt;_ .glb / .gltf</span>
      </footer>
    </section>
  )
}

function CubeIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round">
      <path d="M12 2.5 20.5 7v10L12 21.5 3.5 17V7z" />
      <path d="M3.5 7 12 11.5 20.5 7M12 11.5v10" />
    </svg>
  )
}

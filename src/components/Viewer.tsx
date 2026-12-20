import { Component, Suspense, useEffect, type ReactNode } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import {
  Bounds,
  Center,
  Environment,
  Grid,
  OrbitControls,
  useBounds,
  useProgress,
} from '@react-three/drei'
import { SceneModel } from './SceneModel'
import type { EnvPreset, ModelInfo, ModelSource, ViewerBackground } from '../types'

const BACKGROUNDS: Record<ViewerBackground, { color: string; grid: string; section: string }> = {
  dark: { color: '#0b0e12', grid: '#1f252d', section: '#2f3742' },
  mid: { color: '#3a424c', grid: '#4a535e', section: '#5c6672' },
  light: { color: '#e9edf1', grid: '#cfd6de', section: '#aab3bd' },
}

export interface ViewerSettings {
  wireframe: boolean
  autoRotate: boolean
  showGrid: boolean
  background: ViewerBackground
  environment: EnvPreset
  clipIndex: number | null
  playing: boolean
  speed: number
}

export interface ViewerHandles {
  fit: (() => void) | null
  capture: (() => string) | null
}

interface ViewerProps {
  source: ModelSource
  settings: ViewerSettings
  info: ModelInfo | null
  error: string | null
  handles: ViewerHandles
  onLoaded: (info: ModelInfo) => void
  onError: (message: string) => void
}

export function Viewer({
  source,
  settings,
  info,
  error,
  handles,
  onLoaded,
  onError,
}: ViewerProps) {
  const bg = BACKGROUNDS[settings.background]
  const extent = info ? Math.max(...info.size) || 1 : 1
  const floorY = info ? -info.size[1] / 2 : 0

  return (
    <div className="stage" style={{ background: bg.color }}>
      <ModelErrorBoundary key={source.url} onError={onError}>
        <Canvas
          className="canvas-host"
          dpr={[1, 2]}
          camera={{ position: [2.5, 1.6, 3.5], fov: 40, near: 0.01, far: 5000 }}
          gl={{ antialias: true, preserveDrawingBuffer: true }}
        >
          <color attach="background" args={[bg.color]} />
          {/* Baseline lights so models stay readable even if the environment cannot load. */}
          <ambientLight intensity={0.4} />
          <directionalLight position={[4, 8, 6]} intensity={1.1} />
          <OptionalEnvironment preset={settings.environment} />

          <Suspense fallback={null}>
            <Bounds key={source.url} fit clip observe margin={1.25}>
              <Center>
                <SceneModel
                  url={source.url}
                  wireframe={settings.wireframe}
                  clipIndex={settings.clipIndex}
                  playing={settings.playing}
                  speed={settings.speed}
                  onLoaded={onLoaded}
                />
              </Center>
              <BoundsBridge onReady={(api) => (handles.fit = () => api.refresh().clip().fit())} />
            </Bounds>
          </Suspense>

          {settings.showGrid && info && (
            <Grid
              position={[0, floorY, 0]}
              args={[1, 1]}
              cellSize={extent / 12}
              sectionSize={extent / 3}
              cellColor={bg.grid}
              sectionColor={bg.section}
              fadeDistance={extent * 9}
              fadeStrength={1.5}
              infiniteGrid
            />
          )}

          <OrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.08}
            autoRotate={settings.autoRotate}
            autoRotateSpeed={1.2}
            minDistance={extent * 0.05}
            maxDistance={extent * 50}
          />

          <CaptureBridge onReady={(fn) => (handles.capture = fn)} />
        </Canvas>
      </ModelErrorBoundary>

      {!info && !error && <LoadingOverlay />}
    </div>
  )
}

/**
 * Environment presets are fetched from a CDN. If that fetch fails, the model should
 * still render, just without image-based lighting, so this boundary swallows the error.
 */
function OptionalEnvironment({ preset }: { preset: EnvPreset }) {
  return (
    <EnvironmentBoundary key={preset}>
      <Suspense fallback={null}>
        <Environment preset={preset} />
      </Suspense>
    </EnvironmentBoundary>
  )
}

class EnvironmentBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error: Error) {
    console.warn('Environment preset unavailable, continuing without it.', error)
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** Exposes Bounds' fit() to the parent so the toolbar and the F shortcut can call it. */
function BoundsBridge({ onReady }: { onReady: (api: ReturnType<typeof useBounds>) => void }) {
  const api = useBounds()
  useEffect(() => {
    onReady(api)
  }, [api, onReady])
  return null
}

/** Exposes a PNG capture function. Requires preserveDrawingBuffer on the canvas. */
function CaptureBridge({ onReady }: { onReady: (fn: () => string) => void }) {
  const gl = useThree((state) => state.gl)
  useEffect(() => {
    onReady(() => gl.domElement.toDataURL('image/png'))
  }, [gl, onReady])
  return null
}

function LoadingOverlay() {
  const { progress, active } = useProgress()
  return (
    <div className="loading" role="status" aria-live="polite">
      <div className="spinner" />
      <span className="mono">
        {active ? `Loading… ${Math.round(progress)}%` : 'Preparing scene…'}
      </span>
    </div>
  )
}

interface BoundaryProps {
  children: ReactNode
  onError: (message: string) => void
}

interface BoundaryState {
  failed: boolean
}

/**
 * Catches loader failures (network, CORS, unsupported or incomplete files) so the
 * app shows a message instead of a blank page.
 */
class ModelErrorBoundary extends Component<BoundaryProps, BoundaryState> {
  state: BoundaryState = { failed: false }

  static getDerivedStateFromError(): BoundaryState {
    return { failed: true }
  }

  componentDidCatch(error: Error) {
    console.error(error)
    this.props.onError(
      'The model could not be loaded. Check that the file is a valid .glb, or a self-contained .gltf (external .bin and texture files are not supported), and that the host allows cross-origin requests.',
    )
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

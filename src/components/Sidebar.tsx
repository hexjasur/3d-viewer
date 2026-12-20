import type { ReactNode } from 'react'
import { ENVIRONMENTS, type EnvPreset, type ModelInfo, type ViewerBackground } from '../types'
import { formatCount, formatDimension } from '../lib/format'
import type { ViewerSettings } from './Viewer'

interface SidebarProps {
  info: ModelInfo | null
  settings: ViewerSettings
  onChange: (patch: Partial<ViewerSettings>) => void
}

const BACKGROUND_OPTIONS: { value: ViewerBackground; label: string; color: string }[] = [
  { value: 'dark', label: 'Dark', color: '#0b0e12' },
  { value: 'mid', label: 'Mid', color: '#3a424c' },
  { value: 'light', label: 'Light', color: '#e9edf1' },
]

export function Sidebar({ info, settings, onChange }: SidebarProps) {
  return (
    <aside className="sidebar" aria-label="Model controls">
      <Section title="Model">
        {info ? (
          <dl className="stats">
            <Stat label="Meshes" value={formatCount(info.meshes)} />
            <Stat label="Triangles" value={formatCount(info.triangles)} />
            <Stat label="Vertices" value={formatCount(info.vertices)} />
            <Stat label="Materials" value={formatCount(info.materials)} />
            <Stat label="Textures" value={formatCount(info.textures)} />
            <Stat label="Nodes" value={formatCount(info.nodes)} />
            <Stat
              label="Bounds"
              value={info.size.map(formatDimension).join(' × ')}
              wide
            />
          </dl>
        ) : (
          <p className="muted small">Waiting for the model…</p>
        )}
      </Section>

      <Section title="Display">
        <Toggle
          label="Wireframe"
          hint="W"
          checked={settings.wireframe}
          onChange={(wireframe) => onChange({ wireframe })}
        />
        <Toggle
          label="Floor grid"
          checked={settings.showGrid}
          onChange={(showGrid) => onChange({ showGrid })}
        />
        <Toggle
          label="Auto-rotate"
          checked={settings.autoRotate}
          onChange={(autoRotate) => onChange({ autoRotate })}
        />

        <div className="field">
          <span className="field-label">Background</span>
          <div className="swatches" role="radiogroup" aria-label="Background">
            {BACKGROUND_OPTIONS.map((option) => (
              <button
                key={option.value}
                role="radio"
                aria-checked={settings.background === option.value}
                aria-label={option.label}
                title={option.label}
                className={settings.background === option.value ? 'swatch active' : 'swatch'}
                style={{ background: option.color }}
                onClick={() => onChange({ background: option.value })}
              />
            ))}
          </div>
        </div>

        <label className="field">
          <span className="field-label">Lighting</span>
          <select
            value={settings.environment}
            onChange={(e) => onChange({ environment: e.target.value as EnvPreset })}
          >
            {ENVIRONMENTS.map((env) => (
              <option key={env} value={env}>
                {env}
              </option>
            ))}
          </select>
        </label>
      </Section>

      {info && info.animations.length > 0 && (
        <Section title={`Animation · ${info.animations.length}`}>
          <label className="field">
            <span className="field-label">Clip</span>
            <select
              value={settings.clipIndex ?? ''}
              onChange={(e) => onChange({ clipIndex: Number(e.target.value) })}
            >
              {info.animations.map((name, i) => (
                <option key={`${name}-${i}`} value={i}>
                  {name}
                </option>
              ))}
            </select>
          </label>

          <div className="playback">
            <button
              className="btn"
              onClick={() => onChange({ playing: !settings.playing })}
              aria-label={settings.playing ? 'Pause' : 'Play'}
            >
              {settings.playing ? 'Pause' : 'Play'}
            </button>
            <label className="field grow">
              <span className="field-label">Speed · {settings.speed.toFixed(2)}×</span>
              <input
                type="range"
                min={0.1}
                max={2}
                step={0.05}
                value={settings.speed}
                onChange={(e) => onChange({ speed: Number(e.target.value) })}
              />
            </label>
          </div>
        </Section>
      )}

      <Section title="Shortcuts">
        <ul className="shortcuts mono small">
          <li><kbd>F</kbd> fit to view</li>
          <li><kbd>W</kbd> wireframe</li>
          <li><kbd>Space</kbd> play / pause</li>
          <li><kbd>Drag</kbd> orbit · <kbd>Scroll</kbd> zoom</li>
        </ul>
      </Section>
    </aside>
  )
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="section">
      <h2 className="section-title mono">{title}</h2>
      <div className="section-body">{children}</div>
    </section>
  )
}

function Stat({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={wide ? 'stat wide' : 'stat'}>
      <dt>{label}</dt>
      <dd className="mono">{value}</dd>
    </div>
  )
}

function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string
  hint?: string
  checked: boolean
  onChange: (value: boolean) => void
}) {
  return (
    <button
      role="switch"
      aria-checked={checked}
      className="toggle"
      onClick={() => onChange(!checked)}
    >
      <span>
        {label}
        {hint && <kbd className="hint">{hint}</kbd>}
      </span>
      <span className={checked ? 'track on' : 'track'}>
        <span className="knob" />
      </span>
    </button>
  )
}

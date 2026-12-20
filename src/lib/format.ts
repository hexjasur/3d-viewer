const UNITS = ['B', 'KB', 'MB', 'GB'] as const

export function formatBytes(bytes?: number): string {
  if (bytes === undefined) return '—'
  let value = bytes
  let unit = 0
  while (value >= 1024 && unit < UNITS.length - 1) {
    value /= 1024
    unit += 1
  }
  const digits = unit === 0 || value >= 100 ? 0 : 1
  return `${value.toFixed(digits)} ${UNITS[unit]}`
}

export function formatCount(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(2)}M`
  if (n >= 10_000) return `${(n / 1000).toFixed(1)}K`
  return n.toLocaleString('en-US')
}

export function formatDimension(n: number): string {
  if (!Number.isFinite(n)) return '—'
  return n >= 100 ? n.toFixed(0) : n.toPrecision(3)
}

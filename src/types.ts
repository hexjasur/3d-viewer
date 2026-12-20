export type Theme = 'dark' | 'light'

export type ViewerBackground = 'dark' | 'mid' | 'light'

export const ENVIRONMENTS = [
  'studio',
  'city',
  'sunset',
  'dawn',
  'apartment',
  'warehouse',
  'forest',
  'lobby',
  'night',
  'park',
] as const

export type EnvPreset = (typeof ENVIRONMENTS)[number]

export interface ModelSource {
  /** Object URL for a local file, or the remote https URL. */
  url: string
  /** File name for local files, or the last path segment of a remote URL. */
  name: string
  /** File size in bytes, when known. */
  size?: number
  /** True when `url` is an object URL created from a file the user picked or dropped. */
  local: boolean
}

export interface ModelInfo {
  nodes: number
  meshes: number
  triangles: number
  vertices: number
  materials: number
  textures: number
  /** Bounding box size in model units [x, y, z]. */
  size: [number, number, number]
  /** Animation clip names, in file order. Unnamed clips get a numbered label. */
  animations: string[]
}

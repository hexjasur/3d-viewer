export interface Sample {
  id: string
  name: string
  description: string
  url: string
}

// Models from the Khronos glTF-Sample-Assets repository (served with CORS headers).
const SAMPLE_BASE =
  'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models'

export const SAMPLES: Sample[] = [
  {
    id: 'helmet',
    name: 'DamagedHelmet',
    description: 'PBR textures, single mesh',
    url: `${SAMPLE_BASE}/DamagedHelmet/glTF-Binary/DamagedHelmet.glb`,
  },
  {
    id: 'fox',
    name: 'Fox',
    description: 'Skinned mesh with animation clips',
    url: `${SAMPLE_BASE}/Fox/glTF-Binary/Fox.glb`,
  },
  {
    id: 'boombox',
    name: 'BoomBox',
    description: 'Simple PBR materials',
    url: `${SAMPLE_BASE}/BoomBox/glTF-Binary/BoomBox.glb`,
  },
  {
    id: 'avocado',
    name: 'Avocado',
    description: 'Small model with baked textures',
    url: `${SAMPLE_BASE}/Avocado/glTF-Binary/Avocado.glb`,
  },
]

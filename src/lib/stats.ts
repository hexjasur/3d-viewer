import * as THREE from 'three'
import type { ModelInfo } from '../types'

const toMaterialList = (material: THREE.Material | THREE.Material[]): THREE.Material[] =>
  Array.isArray(material) ? material : [material]

/**
 * Walks a loaded glTF scene and summarises it. Geometries and materials that are
 * shared between meshes are counted once.
 */
export function computeStats(
  scene: THREE.Object3D,
  clips: THREE.AnimationClip[],
): ModelInfo {
  const geometries = new Set<THREE.BufferGeometry>()
  const materials = new Set<THREE.Material>()
  const textures = new Set<THREE.Texture>()

  let nodes = 0
  let meshes = 0
  let triangles = 0
  let vertices = 0

  scene.traverse((object) => {
    nodes += 1
    if (!(object as THREE.Mesh).isMesh) return

    const mesh = object as THREE.Mesh
    meshes += 1

    if (!geometries.has(mesh.geometry)) {
      geometries.add(mesh.geometry)
      const position = mesh.geometry.getAttribute('position')
      const count = position?.count ?? 0
      const index = mesh.geometry.getIndex()
      vertices += count
      triangles += Math.floor((index ? index.count : count) / 3)
    }

    for (const material of toMaterialList(mesh.material)) {
      materials.add(material)
      for (const value of Object.values(material as unknown as Record<string, unknown>)) {
        if (value instanceof THREE.Texture) textures.add(value)
      }
    }
  })

  const size = new THREE.Box3().setFromObject(scene).getSize(new THREE.Vector3())

  return {
    nodes,
    meshes,
    triangles,
    vertices,
    materials: materials.size,
    textures: textures.size,
    size: [size.x, size.y, size.z],
    animations: clips.map((clip, i) => clip.name || `Clip ${i + 1}`),
  }
}

/** Applies wireframe to every material of a scene that supports it. */
export function setWireframe(scene: THREE.Object3D, enabled: boolean) {
  scene.traverse((object) => {
    if (!(object as THREE.Mesh).isMesh) return
    for (const material of toMaterialList((object as THREE.Mesh).material)) {
      if ('wireframe' in material) {
        ;(material as THREE.MeshBasicMaterial).wireframe = enabled
      }
    }
  })
}

import { useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { computeStats, setWireframe } from '../lib/stats'
import type { ModelInfo } from '../types'

export interface SceneModelProps {
  url: string
  wireframe: boolean
  clipIndex: number | null
  playing: boolean
  speed: number
  onLoaded: (info: ModelInfo) => void
}

/**
 * Renders a glTF model and drives its animation mixer. Must be rendered inside
 * <Canvas> under a <Suspense> boundary, since useGLTF suspends while loading.
 */
export function SceneModel({
  url,
  wireframe,
  clipIndex,
  playing,
  speed,
  onLoaded,
}: SceneModelProps) {
  // Draco and Meshopt decoding are enabled by useGLTF's defaults.
  const { scene, animations } = useGLTF(url)

  const mixer = useMemo(() => new THREE.AnimationMixer(scene), [scene])

  useEffect(() => {
    onLoaded(computeStats(scene, animations))
  }, [scene, animations, onLoaded])

  useEffect(() => {
    return () => {
      mixer.stopAllAction()
      mixer.uncacheRoot(scene)
    }
  }, [mixer, scene])

  useEffect(() => {
    setWireframe(scene, wireframe)
  }, [scene, wireframe])

  useEffect(() => {
    if (clipIndex === null) return
    const clip = animations[clipIndex]
    if (!clip) return
    const action = mixer.clipAction(clip)
    action.reset().play()
    return () => {
      action.stop()
    }
  }, [mixer, animations, clipIndex])

  // A timeScale of 0 freezes the mixer without losing the current pose.
  useEffect(() => {
    mixer.timeScale = playing ? speed : 0
  }, [mixer, playing, speed])

  useFrame((_, delta) => {
    mixer.update(delta)
  })

  return <primitive object={scene} />
}

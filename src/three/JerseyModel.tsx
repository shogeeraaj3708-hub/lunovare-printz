import { useGLTF } from '@react-three/drei'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import type { Design } from './artwork'
import { createCollarMaterial, createFabric, createUniforms, type FabricUniforms } from './fabric'

/** TEMPORARY PLACEHOLDER GARMENT. See README.md to swap in a professional GLB. */
export const JERSEY_URL = `${import.meta.env.BASE_URL}models/jersey.glb`

export interface JerseyHandle {
  uniforms: FabricUniforms
  collar: THREE.MeshPhysicalMaterial
}

interface Props {
  design: Design
  textureSize: number
  onReady: (h: JerseyHandle) => void
}

export function JerseyModel({ design, textureSize, onReady }: Props) {
  const { nodes } = useGLTF(JERSEY_URL, false, false) as unknown as { nodes: Record<string, THREE.Mesh> }
  const parts = useMemo(() => {
    const uniforms = createUniforms(design, textureSize)
    return { uniforms, fabric: createFabric(uniforms), collar: createCollarMaterial() }
  }, [design, textureSize])

  useEffect(() => {
    onReady({ uniforms: parts.uniforms, collar: parts.collar })
    return () => {
      const { uArt, uDecals, uSeams, uLycra } = parts.uniforms
      for (const t of [uArt, uDecals, uSeams, uLycra]) t.value.dispose()
      for (const m of [parts.fabric, parts.collar]) {
        m.normalMap?.dispose()
        m.dispose()
      }
    }
  }, [parts, onReady])

  return (
    <group dispose={null}>
      <mesh geometry={nodes.Jersey.geometry} material={parts.fabric} castShadow receiveShadow />
      <mesh geometry={nodes.Collar.geometry} material={parts.collar} castShadow receiveShadow />
    </group>
  )
}

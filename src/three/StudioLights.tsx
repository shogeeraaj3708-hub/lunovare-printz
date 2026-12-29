import { Environment, Lightformer } from '@react-three/drei'

/** Softbox studio. Built from Lightformers, so no HDR file is downloaded. */
export function StudioLights({ shadows = true, resolution = 256 }: { shadows?: boolean; resolution?: number }) {
  return (
    <>
      <directionalLight
        name="key" position={[2.3, 2.3, 1.7]} intensity={2.9} castShadow={shadows}
        shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.006} shadow-radius={5}
      >
        <orthographicCamera attach="shadow-camera" args={[-0.7, 0.7, 0.7, -0.7, 0.5, 7]} />
      </directionalLight>
      <Environment resolution={resolution} frames={1}>
        <color attach="background" args={['#060606']} />
        <Lightformer form="rect" intensity={0.9} position={[-3, 1.5, 2.5]} scale={[2, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.8} position={[0, 4, 1]} scale={[4, 2, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={5} position={[3.5, 0.6, -2.5]} scale={[1, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={5} position={[-3.5, 0.6, -2.5]} scale={[1, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" color="#ff5a00" intensity={1.4} position={[2.5, -2.5, 1]} scale={[2, 1, 1]} target={[0, 0, 0]} />
      </Environment>
    </>
  )
}

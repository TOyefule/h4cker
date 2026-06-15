import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Line } from '@react-three/drei'
import * as THREE from 'three'

const tempVec = new THREE.Vector3()

export default function GraphEdge({ from, to, color = '#00ffff', opacity = 0.35 }) {
  const dashRef = useRef(0)
  const lineRef = useRef()

  useFrame((_, delta) => {
    dashRef.current -= delta * 0.6
    if (lineRef.current?.material) {
      lineRef.current.material.dashOffset = dashRef.current
    }
  })

  if (!from || !to) return null

  const points = [
    new THREE.Vector3(from.x, from.y, from.z),
    new THREE.Vector3(to.x, to.y, to.z),
  ]

  return (
    <Line
      ref={lineRef}
      points={points}
      color={color}
      lineWidth={0.6}
      transparent
      opacity={opacity}
      dashed
      dashScale={5}
      gapSize={0.4}
      dashSize={0.3}
    />
  )
}

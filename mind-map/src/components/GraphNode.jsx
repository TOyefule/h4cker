import { useRef, useState, useCallback } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Text, Billboard } from '@react-three/drei'
import * as THREE from 'three'

const SIZES = { root: 2.2, category: 1.1, file: 0.55 }

export default function GraphNode({
  node,
  position,
  isSelected,
  isHighlighted,
  isFaded,
  onClick,
  onStartDrag,
  onDrag,
  onEndDrag,
}) {
  const meshRef = useRef()
  const glowRef = useRef()
  const { camera, size } = useThree()
  const [hovered, setHovered] = useState(false)

  const radius = SIZES[node.type] ?? 0.6
  const emissiveIntensity = isSelected ? 4 : hovered ? 3 : isFaded ? 0.3 : 1.5

  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const t = clock.elapsedTime
    const seed = (node.id.charCodeAt(0) ?? 0) * 0.3

    const pulse = 1 + Math.sin(t * 1.8 + seed) * (node.type === 'root' ? 0.06 : 0.04)
    meshRef.current.scale.setScalar(pulse)

    if (glowRef.current) {
      const glowPulse = 1 + Math.sin(t * 1.8 + seed + 0.5) * 0.12
      glowRef.current.scale.setScalar(glowPulse * 1.6)
      glowRef.current.material.opacity = (isSelected ? 0.35 : 0.15) + Math.sin(t * 2 + seed) * 0.06
    }
  })

  const handlePointerDown = useCallback((e) => {
    e.stopPropagation()

    const startMX = e.clientX
    const startMY = e.clientY
    const startPos = [...position]

    // Capture NDC z of this node at drag start for depth-locked dragging
    const nodeNDC = new THREE.Vector3(startPos[0], startPos[1], startPos[2]).project(camera)

    onStartDrag?.(node.id)
    document.body.style.cursor = 'grabbing'

    const onMove = (ev) => {
      const dx = ev.clientX - startMX
      const dy = ev.clientY - startMY
      const newNDC = new THREE.Vector3(
        nodeNDC.x + (dx / size.width) * 2,
        nodeNDC.y - (dy / size.height) * 2,
        nodeNDC.z,
      )
      const world = newNDC.unproject(camera)
      onDrag?.(node.id, world.x, world.y, world.z)
    }

    const onUp = () => {
      document.body.style.cursor = ''
      onEndDrag?.(node.id)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
  }, [position, camera, size, node.id, onStartDrag, onDrag, onEndDrag])

  const pos = position ?? [0, 0, 0]
  const opacity = isFaded ? 0.2 : 1

  return (
    <group position={pos}>
      {/* Outer glow sphere */}
      <mesh ref={glowRef}>
        <sphereGeometry args={[radius, 16, 16]} />
        <meshBasicMaterial
          color={node.color}
          transparent
          opacity={0.18}
          depthWrite={false}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Core sphere */}
      <mesh
        ref={meshRef}
        onClick={(e) => { e.stopPropagation(); onClick?.(node) }}
        onPointerDown={handlePointerDown}
        onPointerEnter={() => { setHovered(true); document.body.style.cursor = 'pointer' }}
        onPointerLeave={() => { setHovered(false); document.body.style.cursor = '' }}
      >
        <sphereGeometry args={[radius, 32, 32]} />
        <meshStandardMaterial
          color={node.color}
          emissive={node.color}
          emissiveIntensity={emissiveIntensity}
          transparent
          opacity={opacity}
          roughness={0.1}
          metalness={0.6}
        />
      </mesh>

      {/* Ring accent for category nodes */}
      {node.type === 'category' && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius * 1.4, 0.04, 8, 48]} />
          <meshBasicMaterial color={node.color} transparent opacity={opacity * 0.6} />
        </mesh>
      )}

      {/* Label */}
      <Billboard follow>
        <Text
          position={[0, -(radius + 0.5), 0]}
          fontSize={node.type === 'root' ? 0.9 : node.type === 'category' ? 0.55 : 0.35}
          color={isSelected || hovered ? '#ffffff' : node.color}
          anchorX="center"
          anchorY="top"
          outlineWidth={0.06}
          outlineColor="#000000"
          fillOpacity={isFaded ? 0.25 : 1}
          fontWeight={node.type === 'root' ? 'bold' : 'normal'}
        >
          {node.label}
        </Text>
      </Billboard>
    </group>
  )
}

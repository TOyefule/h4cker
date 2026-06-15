import { useRef, useState, useCallback } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Html } from '@react-three/drei'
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
  const glow1Ref = useRef()
  const glow2Ref = useRef()
  const { camera, size } = useThree()
  const [hovered, setHovered] = useState(false)

  const radius = SIZES[node.type] ?? 0.6
  const color = new THREE.Color(node.color)

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const seed = (node.id.charCodeAt(0) ?? 0) * 0.31

    if (meshRef.current) {
      const pulse = 1 + Math.sin(t * 1.8 + seed) * (node.type === 'root' ? 0.07 : 0.04)
      meshRef.current.scale.setScalar(pulse)
      meshRef.current.material.emissiveIntensity = isSelected ? 6
        : hovered ? 5
        : isFaded ? 0.4
        : 2.5 + Math.sin(t * 2 + seed) * 0.5
    }

    if (glow1Ref.current) {
      const g = 1 + Math.sin(t * 1.4 + seed + 0.3) * 0.15
      glow1Ref.current.scale.setScalar(g * 1.7)
      glow1Ref.current.material.opacity = isFaded ? 0.03
        : (isSelected ? 0.3 : 0.12) + Math.sin(t * 1.8 + seed) * 0.04
    }

    if (glow2Ref.current) {
      const g = 1 + Math.sin(t * 1.1 + seed + 0.7) * 0.1
      glow2Ref.current.scale.setScalar(g * 2.5)
      glow2Ref.current.material.opacity = isFaded ? 0.01
        : (isSelected ? 0.12 : 0.04) + Math.sin(t * 1.4 + seed) * 0.02
    }
  })

  const handlePointerDown = useCallback((e) => {
    e.stopPropagation()
    const startMX = e.clientX
    const startMY = e.clientY
    const nodeNDC = new THREE.Vector3(position[0], position[1], position[2]).project(camera)

    onStartDrag?.(node.id)
    document.body.style.cursor = 'grabbing'

    const onMove = (ev) => {
      const dx = ev.clientX - startMX
      const dy = ev.clientY - startMY
      const world = new THREE.Vector3(
        nodeNDC.x + (dx / size.width) * 2,
        nodeNDC.y - (dy / size.height) * 2,
        nodeNDC.z,
      ).unproject(camera)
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
  const labelFontSize = node.type === 'root' ? '13px' : node.type === 'category' ? '10px' : '8px'
  const labelOffset = -(radius + 0.8)

  return (
    <group position={pos}>
      {/* Outer halo — widest, most transparent */}
      <mesh ref={glow2Ref}>
        <sphereGeometry args={[radius, 12, 12]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.05}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          side={THREE.BackSide}
        />
      </mesh>

      {/* Inner glow shell */}
      <mesh ref={glow1Ref}>
        <sphereGeometry args={[radius, 16, 16]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.14}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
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
          color={color}
          emissive={color}
          emissiveIntensity={2.5}
          roughness={0.05}
          metalness={0.5}
          transparent
          opacity={isFaded ? 0.18 : 1}
        />
      </mesh>

      {/* Ring accent for categories */}
      {node.type === 'category' && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[radius * 1.5, 0.05, 8, 48]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={isFaded ? 0.05 : 0.5}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}

      {/* HTML label — no font CDN needed */}
      <Html
        center={false}
        position={[0, labelOffset, 0]}
        style={{ pointerEvents: 'none' }}
        occlude={false}
      >
        <div style={{
          fontFamily: "'Orbitron', 'Share Tech Mono', monospace",
          fontSize: labelFontSize,
          fontWeight: node.type === 'root' ? 900 : 400,
          color: isSelected || hovered ? '#ffffff' : node.color,
          textShadow: `0 0 8px ${node.color}, 0 0 16px ${node.color}`,
          whiteSpace: 'nowrap',
          transform: 'translateX(-50%)',
          opacity: isFaded ? 0.2 : 1,
          letterSpacing: '0.08em',
          userSelect: 'none',
          padding: '1px 0',
        }}>
          {node.label}
        </div>
      </Html>
    </group>
  )
}

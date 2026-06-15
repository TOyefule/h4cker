import { useRef, useState, useCallback, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { Stars, OrbitControls } from '@react-three/drei'
import { EffectComposer, Bloom, ChromaticAberration } from '@react-three/postprocessing'
import { BlendFunction } from 'postprocessing'
import * as THREE from 'three'
import { useForceLayout } from '../hooks/useForceLayout'
import GraphNode from './GraphNode'
import GraphEdge from './GraphEdge'

function SceneGraph({ nodes, links, selectedNode, highlightedIds, onNodeClick, arMode }) {
  const orbitRef = useRef()
  const [draggingId, setDraggingId] = useState(null)
  const { positions, fixNode, releaseNode } = useForceLayout(nodes, links)

  const handleStartDrag = useCallback((id) => {
    setDraggingId(id)
    if (orbitRef.current) orbitRef.current.enabled = false
  }, [])

  const handleDrag = useCallback((id, x, y, z) => {
    fixNode(id, x, y, z)
  }, [fixNode])

  const handleEndDrag = useCallback((id) => {
    releaseNode(id)
    setDraggingId(null)
    if (orbitRef.current) orbitRef.current.enabled = true
  }, [releaseNode])

  // Build a position lookup by node id
  const posMap = useMemo(() => positions, [positions])

  // Determine edge colors from source node color
  const nodeColorMap = useMemo(() => {
    const m = {}
    nodes.forEach(n => { m[n.id] = n.color })
    return m
  }, [nodes])

  const hasSearch = highlightedIds !== null
  const hasSelection = selectedNode !== null

  return (
    <>
      <OrbitControls
        ref={orbitRef}
        enableDamping
        dampingFactor={0.05}
        rotateSpeed={0.6}
        zoomSpeed={0.8}
        minDistance={5}
        maxDistance={120}
      />

      {/* Ambient + point lighting */}
      <ambientLight intensity={0.15} />
      <pointLight position={[0, 0, 0]} intensity={2} color="#ffffff" distance={80} />
      <pointLight position={[30, 20, 10]} intensity={0.5} color="#0044ff" />
      <pointLight position={[-30, -20, -10]} intensity={0.5} color="#ff0044" />

      {/* Starfield background (hidden in AR mode) */}
      {!arMode && (
        <>
          <color attach="background" args={['#010108']} />
          <Stars radius={120} depth={60} count={6000} factor={4} saturation={0.4} fade speed={0.5} />
        </>
      )}

      {/* Edges */}
      {links.map((link, i) => {
        const from = posMap[link.source]
        const to = posMap[link.target]
        if (!from || !to) return null
        const color = nodeColorMap[link.source] ?? '#00ffff'
        return (
          <GraphEdge
            key={`edge-${i}`}
            from={from}
            to={to}
            color={color}
            opacity={hasSearch && !highlightedIds?.has(link.source) && !highlightedIds?.has(link.target) ? 0.08 : 0.35}
          />
        )
      })}

      {/* Nodes */}
      {nodes.map(node => {
        const pos = posMap[node.id]
        if (!pos) return null
        const isSelected = selectedNode?.id === node.id
        const isHighlighted = hasSearch ? highlightedIds.has(node.id) : false
        const isFaded = (hasSearch && !isHighlighted) || (hasSelection && !isSelected && node.id !== selectedNode?.id)
        return (
          <GraphNode
            key={node.id}
            node={node}
            position={[pos.x, pos.y, pos.z]}
            isSelected={isSelected}
            isHighlighted={isHighlighted}
            isFaded={hasSearch ? (hasSearch && !isHighlighted) : false}
            onClick={onNodeClick}
            onStartDrag={handleStartDrag}
            onDrag={handleDrag}
            onEndDrag={handleEndDrag}
          />
        )
      })}

      {/* Post-processing */}
      <EffectComposer>
        <Bloom
          intensity={1.4}
          luminanceThreshold={0.1}
          luminanceSmoothing={0.9}
          mipmapBlur
          radius={0.85}
        />
        <ChromaticAberration
          blendFunction={BlendFunction.NORMAL}
          offset={new THREE.Vector2(0.0008, 0.0008)}
        />
      </EffectComposer>
    </>
  )
}

export default function Scene3D({ nodes, links, selectedNode, highlightedIds, onNodeClick, arMode }) {
  return (
    <Canvas
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 55], fov: 60, near: 0.1, far: 500 }}
      style={{ position: 'absolute', inset: 0, zIndex: 1 }}
    >
      <SceneGraph
        nodes={nodes}
        links={links}
        selectedNode={selectedNode}
        highlightedIds={highlightedIds}
        onNodeClick={onNodeClick}
        arMode={arMode}
      />
    </Canvas>
  )
}

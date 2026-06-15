import { useRef, useState, useCallback, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import { Stars, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { useForceLayout } from '../hooks/useForceLayout'
import GraphNode from './GraphNode'
import GraphEdge from './GraphEdge'

function SceneGraph({ nodes, links, selectedNode, highlightedIds, onNodeClick, arMode }) {
  const orbitRef = useRef()
  const { positions, fixNode, releaseNode } = useForceLayout(nodes, links)

  const handleStartDrag = useCallback((id) => {
    if (orbitRef.current) orbitRef.current.enabled = false
  }, [])

  const handleDrag = useCallback((id, x, y, z) => {
    fixNode(id, x, y, z)
  }, [fixNode])

  const handleEndDrag = useCallback((id) => {
    releaseNode(id)
    if (orbitRef.current) orbitRef.current.enabled = true
  }, [releaseNode])

  const nodeColorMap = useMemo(() => {
    const m = {}
    nodes.forEach(n => { m[n.id] = n.color })
    return m
  }, [nodes])

  const hasSearch = highlightedIds !== null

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

      <ambientLight intensity={0.2} />
      <pointLight position={[0, 0, 0]} intensity={3} color="#ffffff" distance={100} />
      <pointLight position={[40, 30, 20]} intensity={1} color="#0055ff" />
      <pointLight position={[-40, -30, -20]} intensity={1} color="#ff0055" />

      {/* Dark space background (always opaque) */}
      <color attach="background" args={['#010110']} />
      {!arMode && (
        <Stars radius={120} depth={60} count={5000} factor={4} saturation={0.4} fade speed={0.4} />
      )}

      {/* Edges */}
      {links.map((link, i) => {
        const from = positions[link.source]
        const to = positions[link.target]
        if (!from || !to) return null
        const color = nodeColorMap[link.source] ?? '#00ffff'
        const dim = hasSearch
          && !highlightedIds?.has(link.source)
          && !highlightedIds?.has(link.target)
        return (
          <GraphEdge
            key={`e-${i}`}
            from={from}
            to={to}
            color={color}
            opacity={dim ? 0.05 : 0.4}
          />
        )
      })}

      {/* Nodes */}
      {nodes.map(node => {
        const pos = positions[node.id]
        if (!pos) return null
        const isSelected = selectedNode?.id === node.id
        const isHighlighted = hasSearch ? highlightedIds.has(node.id) : false
        const isFaded = hasSearch && !isHighlighted
        return (
          <GraphNode
            key={node.id}
            node={node}
            position={[pos.x, pos.y, pos.z]}
            isSelected={isSelected}
            isHighlighted={isHighlighted}
            isFaded={isFaded}
            onClick={onNodeClick}
            onStartDrag={handleStartDrag}
            onDrag={handleDrag}
            onEndDrag={handleEndDrag}
          />
        )
      })}
    </>
  )
}

export default function Scene3D({ nodes, links, selectedNode, highlightedIds, onNodeClick, arMode }) {
  return (
    <Canvas
      gl={{ antialias: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 55], fov: 60, near: 0.1, far: 500 }}
      style={{ position: 'absolute', inset: 0, zIndex: 1, mixBlendMode: arMode ? 'screen' : 'normal' }}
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

import { useEffect, useRef, useState } from 'react'
import {
  forceSimulation,
  forceLink,
  forceManyBody,
  forceCenter,
  forceCollide,
} from 'd3-force'

export function useForceLayout(nodes, links) {
  const [positions, setPositions] = useState(() => {
    const pos = {}
    nodes.forEach(n => {
      const angle = Math.random() * Math.PI * 2
      const radius = n.type === 'root' ? 0 : n.type === 'category' ? 15 + Math.random() * 10 : 30 + Math.random() * 15
      pos[n.id] = {
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        z: (Math.random() - 0.5) * 25,
      }
    })
    return pos
  })

  const simNodesRef = useRef(null)
  const simRef = useRef(null)
  const posRef = useRef(positions)

  useEffect(() => {
    const simNodes = nodes.map(n => ({
      id: n.id,
      type: n.type,
      x: posRef.current[n.id]?.x ?? 0,
      y: posRef.current[n.id]?.y ?? 0,
      vz: 0,
      z: posRef.current[n.id]?.z ?? 0,
    }))
    simNodesRef.current = simNodes

    const simLinks = links.map(l => ({ source: l.source, target: l.target }))

    const distanceMap = { root: 0, category: 1, file: 2 }
    const linkDistance = (l) => {
      const s = typeof l.source === 'object' ? l.source : simNodes.find(n => n.id === l.source)
      const t = typeof l.target === 'object' ? l.target : simNodes.find(n => n.id === l.target)
      const depth = (s?.type === 'root' || t?.type === 'root') ? 18
        : (s?.type === 'file' || t?.type === 'file') ? 12
        : 20
      return depth
    }

    const sim = forceSimulation(simNodes)
      .force('link', forceLink(simLinks).id(d => d.id).distance(linkDistance).strength(0.5))
      .force('charge', forceManyBody().strength(n => n.type === 'root' ? -200 : n.type === 'category' ? -60 : -20))
      .force('center', forceCenter(0, 0))
      .force('collide', forceCollide(n => n.type === 'root' ? 6 : n.type === 'category' ? 4 : 2.5).strength(0.8))

    sim.on('tick', () => {
      const newPos = {}
      simNodes.forEach(n => {
        // Z spring: weak central attraction + damping
        n.vz = ((n.vz || 0) - n.z * 0.02) * 0.92
        n.z = (n.z || 0) + n.vz
        newPos[n.id] = { x: n.x, y: n.y, z: n.z }
      })
      posRef.current = newPos
      setPositions({ ...newPos })
    })

    simRef.current = sim

    return () => {
      sim.stop()
    }
  }, []) // intentionally run once — nodes/links are static

  const fixNode = (id, x, y, z) => {
    const node = simNodesRef.current?.find(n => n.id === id)
    if (node) {
      node.fx = x
      node.fy = y
      node.z = z
      node.vz = 0
      simRef.current?.alpha(0.3).restart()
    }
  }

  const releaseNode = (id) => {
    const node = simNodesRef.current?.find(n => n.id === id)
    if (node) {
      node.fx = null
      node.fy = null
    }
  }

  return { positions, fixNode, releaseNode }
}

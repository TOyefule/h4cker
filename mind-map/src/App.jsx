import { useState, useMemo, useCallback } from 'react'
import Scene3D from './components/Scene3D'
import SearchBar from './components/SearchBar'
import FilePreview from './components/FilePreview'
import AROverlay from './components/AROverlay'
import { graphData } from './data/repoGraph'

const { nodes, links } = graphData

export default function App() {
  const [selectedNode, setSelectedNode] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [arMode, setARMode] = useState(false)
  const [showLegend, setShowLegend] = useState(false)

  const handleNodeClick = useCallback((node) => {
    setSelectedNode(prev => prev?.id === node.id ? null : node)
  }, [])

  const highlightedIds = useMemo(() => {
    if (!searchQuery.trim()) return null
    const q = searchQuery.toLowerCase()
    return new Set(
      nodes
        .filter(n =>
          n.label.toLowerCase().includes(q) ||
          n.description?.toLowerCase().includes(q) ||
          n.path?.toLowerCase().includes(q)
        )
        .map(n => n.id)
    )
  }, [searchQuery])

  const matchCount = highlightedIds?.size ?? 0

  return (
    <div className="app">
      {/* Background: dark space or AR camera */}
      {!arMode && <div className="dark-bg" />}

      {/* AR overlay layer (camera feed + HUD) */}
      <AROverlay isActive={arMode} />

      {/* 3D Scene — opaque canvas; screen blend in AR mode lets camera show through */}
      <Scene3D
        nodes={nodes}
        links={links}
        selectedNode={selectedNode}
        highlightedIds={highlightedIds}
        onNodeClick={handleNodeClick}
        arMode={arMode}
      />

      {/* Top UI bar */}
      <div className="ui-top">
        <div className="ui-logo">
          <span className="logo-hex">⬡</span>
          <div className="logo-text">
            <span className="logo-main">H4CKER</span>
            <span className="logo-sub">MIND MAP // JARVIS</span>
          </div>
        </div>

        <SearchBar value={searchQuery} onChange={setSearchQuery} />

        <div className="ui-controls">
          <button
            className={`ui-btn ${arMode ? 'active' : ''}`}
            onClick={() => setARMode(v => !v)}
            title="Toggle AR overlay"
          >
            {arMode ? '◉ AR ON' : '◎ AR OFF'}
          </button>
          <button
            className={`ui-btn ${showLegend ? 'active' : ''}`}
            onClick={() => setShowLegend(v => !v)}
            title="Toggle legend"
          >
            ◈ LEGEND
          </button>
        </div>
      </div>

      {/* Search result count */}
      {searchQuery && (
        <div className="search-result-badge">
          {matchCount > 0
            ? `${matchCount} NODE${matchCount !== 1 ? 'S' : ''} MATCHED`
            : 'NO MATCHES'}
        </div>
      )}

      {/* Legend */}
      {showLegend && (
        <div className="legend">
          <div className="legend-title">NODE TYPES</div>
          {[
            { color: '#FFD700', label: 'ROOT', desc: 'Repository root' },
            { color: '#FF3355', label: 'OFFENSIVE', desc: 'Red team / attack techniques' },
            { color: '#3399FF', label: 'DEFENSIVE', desc: 'Blue team / defense' },
            { color: '#CC44FF', label: 'RESEARCH', desc: 'Security research domains' },
            { color: '#44FF88', label: 'LEARNING', desc: 'Study resources & certs' },
            { color: '#00FFCC', label: 'INFRA', desc: 'Cloud, network, containers' },
            { color: '#FF8833', label: 'TOOLS', desc: 'Scripts & utilities' },
            { color: '#FF44DD', label: 'AI / ML', desc: 'Artificial intelligence in security' },
            { color: '#AADDFF', label: 'FILE', desc: 'Individual resource file' },
          ].map(item => (
            <div key={item.label} className="legend-row">
              <span className="legend-dot" style={{ background: item.color, boxShadow: `0 0 6px ${item.color}` }} />
              <span className="legend-label" style={{ color: item.color }}>{item.label}</span>
              <span className="legend-desc">{item.desc}</span>
            </div>
          ))}
          <div className="legend-tip">Click node to inspect • Drag to reposition • Scroll to zoom • Right-drag to pan</div>
        </div>
      )}

      {/* File preview panel */}
      <FilePreview node={selectedNode} onClose={() => setSelectedNode(null)} />

      {/* Node count HUD */}
      <div className="node-count-hud">
        <span>{nodes.length} NODES</span>
        <span className="hud-sep">·</span>
        <span>{links.length} LINKS</span>
      </div>
    </div>
  )
}

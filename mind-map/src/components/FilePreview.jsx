import { useEffect, useState } from 'react'

const TYPE_ICONS = { root: '⬡', category: '◈', file: '▣' }
const TYPE_LABELS = { root: 'ROOT NODE', category: 'CATEGORY', file: 'FILE NODE' }

export default function FilePreview({ node, onClose }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    requestAnimationFrame(() => setVisible(true))
    return () => setVisible(false)
  }, [node?.id])

  if (!node) return null

  const githubUrl = `https://github.com/The-Art-of-Hacking/h4cker/tree/master/${node.path}`

  return (
    <div className={`file-preview ${visible ? 'visible' : ''}`}>
      {/* Header */}
      <div className="fp-header">
        <div className="fp-type-badge" style={{ color: node.color, borderColor: node.color }}>
          <span>{TYPE_ICONS[node.type]}</span>
          <span>{TYPE_LABELS[node.type]}</span>
        </div>
        <button className="fp-close" onClick={onClose} aria-label="Close">✕</button>
      </div>

      {/* Title */}
      <h2 className="fp-title" style={{ color: node.color }}>{node.label}</h2>

      {/* Path */}
      <div className="fp-path">
        <span className="fp-path-label">PATH</span>
        <code className="fp-path-value">{node.path}</code>
      </div>

      {/* Description */}
      <div className="fp-section">
        <div className="fp-section-label">DESCRIPTION</div>
        <p className="fp-description">{node.description}</p>
      </div>

      {/* Metrics */}
      <div className="fp-metrics">
        <div className="fp-metric">
          <span className="fp-metric-label">TYPE</span>
          <span className="fp-metric-value" style={{ color: node.color }}>{node.type.toUpperCase()}</span>
        </div>
        <div className="fp-metric">
          <span className="fp-metric-label">DOMAIN</span>
          <span className="fp-metric-value" style={{ color: node.color }}>
            {node.color === '#FF3355' ? 'OFFENSIVE'
              : node.color === '#3399FF' ? 'DEFENSIVE'
              : node.color === '#CC44FF' ? 'RESEARCH'
              : node.color === '#44FF88' ? 'LEARNING'
              : node.color === '#00FFCC' ? 'INFRASTRUCTURE'
              : node.color === '#FF8833' ? 'TOOLS'
              : node.color === '#FF44DD' ? 'AI / ML'
              : node.color === '#FFD700' ? 'ROOT'
              : 'FILE'}
          </span>
        </div>
      </div>

      {/* Scan animation */}
      <div className="fp-scanline" />

      {/* GitHub link */}
      <a
        href={githubUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="fp-github-link"
        style={{ borderColor: node.color, color: node.color }}
      >
        <span>⬡</span> VIEW ON GITHUB
      </a>

      {/* Corner decorations */}
      <div className="fp-corner fp-corner-tl" style={{ borderColor: node.color }} />
      <div className="fp-corner fp-corner-tr" style={{ borderColor: node.color }} />
      <div className="fp-corner fp-corner-bl" style={{ borderColor: node.color }} />
      <div className="fp-corner fp-corner-br" style={{ borderColor: node.color }} />
    </div>
  )
}

import { useEffect, useRef, useState } from 'react'

export default function AROverlay({ isActive }) {
  const videoRef = useRef()
  const [streamError, setStreamError] = useState(null)
  const [scanLine, setScanLine] = useState(0)
  const streamRef = useRef(null)

  useEffect(() => {
    if (isActive) {
      setStreamError(null)
      navigator.mediaDevices
        .getUserMedia({ video: { facingMode: 'environment' }, audio: false })
        .then(stream => {
          streamRef.current = stream
          if (videoRef.current) {
            videoRef.current.srcObject = stream
          }
        })
        .catch(err => {
          setStreamError(err.name === 'NotAllowedError'
            ? 'Camera access denied — AR frame active without feed.'
            : 'Camera unavailable — AR frame active.')
        })
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop())
        streamRef.current = null
      }
      if (videoRef.current) videoRef.current.srcObject = null
    }
  }, [isActive])

  // Moving scanline animation
  useEffect(() => {
    if (!isActive) return
    const id = setInterval(() => setScanLine(p => (p + 1) % 101), 16)
    return () => clearInterval(id)
  }, [isActive])

  if (!isActive) return null

  const now = new Date()
  const timeStr = now.toTimeString().slice(0, 8)
  const dateStr = now.toISOString().slice(0, 10)

  return (
    <div className="ar-overlay">
      {/* Camera feed */}
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        className="ar-camera"
      />

      {/* Semi-transparent dark tint */}
      <div className="ar-tint" />

      {/* Scanline sweep */}
      <div className="ar-scanline-sweep" style={{ top: `${scanLine}%` }} />

      {/* Static scanlines overlay */}
      <div className="ar-scanlines-static" />

      {/* Corner brackets */}
      <div className="ar-corner ar-tl" />
      <div className="ar-corner ar-tr" />
      <div className="ar-corner ar-bl" />
      <div className="ar-corner ar-br" />

      {/* Top HUD */}
      <div className="ar-hud-top">
        <div className="ar-hud-left">
          <div className="ar-hud-tag">H4CKER // JARVIS</div>
          <div className="ar-hud-subtitle">MIND MAP v2.0 // AR MODE ACTIVE</div>
        </div>
        <div className="ar-hud-right">
          <div className="ar-hud-tag">{dateStr}</div>
          <div className="ar-hud-subtitle">{timeStr} UTC</div>
        </div>
      </div>

      {/* Bottom HUD */}
      <div className="ar-hud-bottom">
        <div className="ar-hud-stat">
          <span className="ar-stat-label">STATUS</span>
          <span className="ar-stat-value ar-blink">● ONLINE</span>
        </div>
        <div className="ar-hud-stat">
          <span className="ar-stat-label">NODES</span>
          <span className="ar-stat-value">65</span>
        </div>
        <div className="ar-hud-stat">
          <span className="ar-stat-label">LINKS</span>
          <span className="ar-stat-value">76</span>
        </div>
        <div className="ar-hud-stat">
          <span className="ar-stat-label">MODE</span>
          <span className="ar-stat-value">3D FORCE</span>
        </div>
      </div>

      {/* Side tick marks */}
      <div className="ar-side-ticks ar-left-ticks">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="ar-tick" style={{ opacity: 0.3 + Math.random() * 0.5 }} />
        ))}
      </div>
      <div className="ar-side-ticks ar-right-ticks">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="ar-tick" style={{ opacity: 0.3 + Math.random() * 0.5 }} />
        ))}
      </div>

      {/* Error message */}
      {streamError && (
        <div className="ar-error">{streamError}</div>
      )}
    </div>
  )
}

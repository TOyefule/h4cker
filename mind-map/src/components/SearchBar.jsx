import { useRef } from 'react'

export default function SearchBar({ value, onChange }) {
  const inputRef = useRef()

  return (
    <div className="search-wrap">
      <span className="search-icon">◈</span>
      <input
        ref={inputRef}
        className="search-input"
        type="text"
        placeholder="SEARCH NODES..."
        value={value}
        onChange={e => onChange(e.target.value)}
        spellCheck={false}
      />
      {value && (
        <button
          className="search-clear"
          onClick={() => { onChange(''); inputRef.current?.focus() }}
          aria-label="Clear search"
        >
          ✕
        </button>
      )}
    </div>
  )
}

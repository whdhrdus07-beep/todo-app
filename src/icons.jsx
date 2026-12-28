// 아이콘 모음 — 모두 currentColor 스트로크 SVG라 어디서든 톤에 맞춰 색이 바뀐다.
const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': 'true',
}

export function IconCheck({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" strokeWidth={3.2} {...base} className={className}>
      <path d="M5 12.5l4.3 4.3L19 7.2" />
    </svg>
  )
}

export function IconPencil({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M4 20h4l10.5-10.5a2.1 2.1 0 0 0-3-3L5 17v3Z" />
      <path d="M13.5 6.5l3 3" />
    </svg>
  )
}

export function IconTrash({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M4 7h16" />
      <path d="M9 7V4.8A.8.8 0 0 1 9.8 4h4.4a.8.8 0 0 1 .8.8V7" />
      <path d="M6.5 7l.8 12.2a1 1 0 0 0 1 .8h7.4a1 1 0 0 0 1-.8L17.5 7" />
      <path d="M10 11v5M14 11v5" />
    </svg>
  )
}

export function IconChevronDown({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M6 9l6 6 6-6" />
    </svg>
  )
}

export function IconChevronUp({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M6 15l6-6 6 6" />
    </svg>
  )
}

export function IconArrowUp({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M12 19V5" />
      <path d="M6 11l6-6 6 6" />
    </svg>
  )
}

export function IconArrowDown({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M12 5v14" />
      <path d="M6 13l6 6 6-6" />
    </svg>
  )
}

export function IconCalendar({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <rect x="3.5" y="5" width="17" height="15" rx="3" />
      <path d="M8 3v4M16 3v4M3.5 10h17" />
    </svg>
  )
}

export function IconTag({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M3.5 12.2V4.5a1 1 0 0 1 1-1h7.7l8.3 8.3a1.4 1.4 0 0 1 0 2l-6.7 6.7a1.4 1.4 0 0 1-2 0l-8.3-8.3Z" />
      <circle cx="8" cy="8" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  )
}

export function IconRepeat({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M17 2.5l3 3-3 3" />
      <path d="M4 11V9a3.5 3.5 0 0 1 3.5-3.5H20" />
      <path d="M7 21.5l-3-3 3-3" />
      <path d="M20 13v2a3.5 3.5 0 0 1-3.5 3.5H4" />
    </svg>
  )
}

export function IconMemo({ className = 'h-3.5 w-3.5' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M5 3.5h14a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  )
}

export function IconTimer({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 9.5v4l2.5 1.8" />
      <path d="M9.5 2.5h5" />
      <path d="M12 2.5V6" />
    </svg>
  )
}

export function IconPlay({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true" className={className}>
      <path d="M7 4.8v14.4a1 1 0 0 0 1.53.85l11.2-7.2a1 1 0 0 0 0-1.7L8.53 3.95A1 1 0 0 0 7 4.8Z" />
    </svg>
  )
}

export function IconPause({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true" className={className}>
      <rect x="6" y="4.5" width="4.2" height="15" rx="1.3" />
      <rect x="13.8" y="4.5" width="4.2" height="15" rx="1.3" />
    </svg>
  )
}

export function IconReset({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M4 12a8 8 0 1 0 2.6-5.9" />
      <path d="M4 4.5V9h4.5" />
    </svg>
  )
}

export function IconDownload({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M12 4v11" />
      <path d="M7 10.5l5 5 5-5" />
      <path d="M5 20h14" />
    </svg>
  )
}

export function IconUpload({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M12 16V5" />
      <path d="M7 9.5l5-5 5 5" />
      <path d="M5 20h14" />
    </svg>
  )
}

export function IconSearch({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </svg>
  )
}

export function IconPlus({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  )
}

export function IconClose({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  )
}

export function IconInbox({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 24 24" {...base} className={className}>
      <path d="M4 13.5l2.3-7.2A2 2 0 0 1 8.2 5h7.6a2 2 0 0 1 1.9 1.3L20 13.5" />
      <path d="M4 13.5v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4h-5.2a2.8 2.8 0 0 1-5.6 0H4Z" />
    </svg>
  )
}

export function IconSpark({ className = 'h-4 w-4' }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" stroke="none" aria-hidden="true" className={className}>
      <path d="M12 2.5l2.2 6.2 6.3 2.3-6.3 2.3L12 19.5l-2.2-6.2L3.5 11l6.3-2.3L12 2.5Z" />
    </svg>
  )
}

import { useEffect, useRef, useState } from 'react'
import { IconPause, IconPlay, IconReset, IconTimer } from './icons.jsx'

const TIMER_DURATIONS = { focus: 25 * 60, break: 5 * 60 }

const MODES = [
  { key: 'focus', label: '집중 25분' },
  { key: 'break', label: '휴식 5분' },
]

function fmt(sec) {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

// 하단 미니 바 형태의 간단 포모도로 타이머.
// 할 일을 고르고 시작/일시정지/리셋할 수 있다.
function FocusTimer({ todos, notify }) {
  const [mode, setMode] = useState('focus')
  const [remaining, setRemaining] = useState(TIMER_DURATIONS.focus)
  const [running, setRunning] = useState(false)
  const [todoId, setTodoId] = useState('')
  const endAtRef = useRef(0)

  useEffect(() => {
    if (!running) return
    const tick = () => {
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000))
      setRemaining(left)
      if (left <= 0) {
        setRunning(false)
        notify(
          mode === 'focus'
            ? '⏱️ 25분 집중 끝! 5분 쉬어가요'
            : '☕ 휴식 끝! 다시 집중해 볼까요',
        )
      }
    }
    const id = setInterval(tick, 250)
    return () => clearInterval(id)
  }, [running, mode, notify])

  const duration = TIMER_DURATIONS[mode]
  const selected = todos.find((t) => t.id === todoId) ?? null
  const pct = Math.min(100, Math.max(0, ((duration - remaining) / duration) * 100))

  const start = () => {
    const base = remaining > 0 ? remaining : duration
    if (remaining <= 0) setRemaining(duration)
    endAtRef.current = Date.now() + base * 1000
    setRunning(true)
  }

  const pause = () => {
    const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000))
    setRemaining(left)
    setRunning(false)
  }

  const reset = () => {
    setRunning(false)
    setRemaining(duration)
  }

  const switchMode = (next) => {
    if (next === mode) return
    setRunning(false)
    setMode(next)
    setRemaining(TIMER_DURATIONS[next])
  }

  return (
    <section
      className="atelier-card rounded-2xl px-4 py-3 sm:px-5"
      aria-label="집중 타이머"
      data-testid="focus-timer"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-aqua/10 text-aqua ring-1 ring-aqua/20">
            <IconTimer className="h-4 w-4" />
          </span>
          <div className="leading-tight">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-aqua/80">
              FOCUS TIMER
            </p>
            <p className="text-sm font-semibold text-mist">집중 타이머</p>
          </div>
        </div>

        <div className="flex gap-1 rounded-xl bg-white/5 p-1 ring-1 ring-line">
          {MODES.map((m) => (
            <button
              key={m.key}
              type="button"
              onClick={() => switchMode(m.key)}
              aria-pressed={mode === m.key}
              className={
                'rounded-lg px-2.5 py-1.5 text-xs font-medium transition ' +
                (mode === m.key
                  ? 'bg-aqua/15 text-aqua ring-1 ring-aqua/30'
                  : 'text-muted hover:text-mist')
              }
            >
              {m.label}
            </button>
          ))}
        </div>

        <select
          aria-label="집중할 할 일"
          value={selected ? todoId : ''}
          onChange={(e) => setTodoId(e.target.value)}
          className="min-w-0 max-w-full flex-1 basis-44 rounded-xl border border-line bg-ink-2/70 px-3 py-2 text-xs text-mist outline-none transition focus:border-aqua/60 focus:ring-2 focus:ring-aqua/20 sm:text-sm"
        >
          <option value="">집중할 할 일 선택…</option>
          {todos.map((t) => (
            <option key={t.id} value={t.id}>
              {t.completed ? '✔ ' : ''}
              {t.text}
            </option>
          ))}
        </select>

        <div className="ml-auto flex items-center gap-2">
          <div className="flex flex-col items-end">
            <span
              data-testid="timer-display"
              className={
                'font-mono text-2xl font-semibold leading-none tabular-nums tracking-tight sm:text-[28px] ' +
                (running ? 'text-aqua' : 'text-mist')
              }
            >
              {fmt(remaining)}
            </span>
            {selected && (
              <span className="mt-1 max-w-[180px] truncate text-[11px] text-muted" title={selected.text}>
                🎯 {selected.text}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={running ? pause : start}
            aria-label={running ? '타이머 일시정지' : '타이머 시작'}
            className={
              'inline-flex h-10 w-10 items-center justify-center rounded-xl font-semibold transition active:scale-95 ' +
              (running
                ? 'bg-white/10 text-mist ring-1 ring-line-strong hover:bg-white/15'
                : 'bg-gradient-to-br from-aqua to-mint text-ink shadow-lg shadow-aqua/20 hover:brightness-110')
            }
          >
            {running ? <IconPause className="h-4 w-4" /> : <IconPlay className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={reset}
            aria-label="타이머 초기화"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/5 text-muted ring-1 ring-line transition hover:bg-white/10 hover:text-mist active:scale-95"
          >
            <IconReset className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/5">
        <div
          className="h-full rounded-full bg-gradient-to-r from-aqua to-mint transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </section>
  )
}

export default FocusTimer

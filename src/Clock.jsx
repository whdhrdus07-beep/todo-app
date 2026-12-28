import { useEffect, useState } from 'react'

const pad = (n) => String(n).padStart(2, '0')

// 헤더 오른쪽의 다크 디지털 시계.
// 1초마다 갱신하고, 언마운트 시 인터벌을 정리한다.
function Clock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timerId = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(timerId)
  }, [])

  const hours = now.getHours()
  const ampm = hours < 12 ? '오전' : '오후'
  const hh = pad(hours % 12 || 12)
  const mm = pad(now.getMinutes())
  const ss = pad(now.getSeconds())
  const date = new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(now)

  return (
    <div className="flex flex-col items-start gap-2 sm:items-end" aria-label="현재 시각">
      <div className="flex items-baseline gap-1.5 font-mono tabular-nums tracking-tight">
        <span className="self-center rounded-md bg-aqua/10 px-1.5 py-0.5 text-[11px] font-semibold text-aqua ring-1 ring-aqua/25">
          {ampm}
        </span>
        <span className="text-[28px] font-semibold leading-none text-mist sm:text-4xl">
          {hh}
        </span>
        <span className="colon-blink -mx-0.5 text-[26px] font-semibold leading-none text-aqua sm:text-3xl">
          :
        </span>
        <span className="text-[28px] font-semibold leading-none text-mist sm:text-4xl">
          {mm}
        </span>
        <span className="text-base font-medium text-muted sm:text-lg">{ss}</span>
      </div>
      <div className="flex items-center gap-1.5 text-xs text-muted">
        <span className="relative flex h-1.5 w-1.5">
          <span className="live-ping absolute inline-flex h-full w-full rounded-full bg-mint opacity-70" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-mint" />
        </span>
        <span data-testid="clock-date">{date}</span>
      </div>
    </div>
  )
}

export default Clock

import { useEffect, useState } from 'react'

// 두 자리 숫자로 맞춘다(예: 7 -> '07').
const pad = (n) => String(n).padStart(2, '0')

// 하단 중앙에 표시되는 실시간 디지털 시계.
// 1초마다 시간을 갱신하고, 컴포넌트가 언마운트될 때 인터벌을 정리한다(메모리 누수 방지).
function Clock() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const timerId = setInterval(() => setNow(new Date()), 1000)
    // cleanup: 언마운트 시 인터벌 해제로 메모리 누수/잔류 타이머 방지
    return () => clearInterval(timerId)
  }, [])

  // 12시간제 + 오전/오후 표시
  const hours = now.getHours()
  const ampm = hours < 12 ? '오전' : '오후'
  const time = `${pad(hours % 12 || 12)}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`
  const date = new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  }).format(now)

  return (
    <div className="mt-6 flex justify-center">
      <div className="inline-flex flex-col items-center gap-1 rounded-2xl bg-white/70 px-6 py-3 shadow-sm ring-1 ring-slate-200/60 backdrop-blur">
        <div className="flex items-center gap-2 font-mono text-2xl font-semibold tabular-nums tracking-[0.1em] text-slate-700">
          <span className="h-2 w-2 animate-pulse rounded-full bg-indigo-500" />
          <span className="text-sm font-semibold text-slate-400">{ampm}</span>
          {time}
        </div>
        <div className="text-xs text-slate-400">{date}</div>
      </div>
    </div>
  )
}

export default Clock

// 할 일 데이터의 상수·정규화·날짜/정렬 도우미.
// localStorage 키와 구버전 필드 호환은 이 파일 한 곳에서 관리한다.

export const STORAGE_KEY = 'todo-app:todos'

// 우선순위: 높음 → 보통 → 낮음 순으로 순환한다.
export const PRIORITIES = [
  { key: 'high', label: '높음', emoji: '🔴', rank: 0 },
  { key: 'medium', label: '보통', emoji: '🟡', rank: 1 },
  { key: 'low', label: '낮음', emoji: '🟢', rank: 2 },
]

export const REPEATS = [
  { key: 'none', label: '없음' },
  { key: 'daily', label: '매일' },
  { key: 'weekly', label: '매주' },
]

export const TAG_PRESETS = ['업무', '개인', '공부', '운동', '집안일', '디자인']

export const STATUS_FILTERS = [
  { key: 'all', label: '전체' },
  { key: 'active', label: '진행 중' },
  { key: 'completed', label: '완료' },
]

export const SORTS = [
  { key: 'manual', label: '내 순서' },
  { key: 'newest', label: '최신순' },
  { key: 'priority', label: '우선순위순' },
  { key: 'due', label: '마감일순' },
]

export function pad2(n) {
  return String(n).padStart(2, '0')
}

export function makeId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

export function priorityOf(key) {
  return PRIORITIES.find((p) => p.key === key) ?? PRIORITIES[1]
}

export function nextPriorityKey(key) {
  const i = PRIORITIES.findIndex((p) => p.key === key)
  return PRIORITIES[(i + 1) % PRIORITIES.length].key
}

export function repeatLabel(key) {
  return REPEATS.find((r) => r.key === key)?.label ?? '없음'
}

const isDateStr = (v) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)

// 구버전({ id, text, completed, priority, createdAt })도 그대로 받아들이고,
// 새 필드(dueDate, tag, memo, subtasks, repeat)는 안전한 기본값으로 채운다.
export function normalizeTodo(raw) {
  if (!raw || typeof raw !== 'object') return null
  const subtasks = Array.isArray(raw.subtasks)
    ? raw.subtasks
        .filter((s) => s && typeof s === 'object')
        .map((s) => ({
          id: s.id != null ? String(s.id) : makeId(),
          text: typeof s.text === 'string' ? s.text : '',
          done: Boolean(s.done),
        }))
        .filter((s) => s.text.trim())
    : []
  return {
    ...raw,
    id: raw.id != null ? String(raw.id) : makeId(),
    text: typeof raw.text === 'string' ? raw.text : '',
    completed: Boolean(raw.completed),
    createdAt: typeof raw.createdAt === 'number' ? raw.createdAt : null,
    priority: PRIORITIES.some((p) => p.key === raw.priority) ? raw.priority : 'medium',
    dueDate: isDateStr(raw.dueDate) ? raw.dueDate : null,
    tag: typeof raw.tag === 'string' ? raw.tag.trim() : '',
    memo: typeof raw.memo === 'string' ? raw.memo : '',
    subtasks,
    repeat: REPEATS.some((r) => r.key === raw.repeat) ? raw.repeat : 'none',
  }
}

export function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    const list = Array.isArray(parsed)
      ? parsed
      : Array.isArray(parsed?.todos)
        ? parsed.todos
        : []
    return list.map(normalizeTodo).filter(Boolean)
  } catch {
    return []
  }
}

// 기준 시각 기준으로 createdAt을 보기 좋게 포맷한다.
export const MINUTE = 60 * 1000
export const HOUR = 60 * MINUTE
export const DAY = 24 * HOUR
export function formatTime(ts, now = Date.now()) {
  if (!ts) return ''
  const diff = now - ts
  if (diff < MINUTE) return '방금 전'
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}분 전`
  if (diff < DAY) return `${Math.floor(diff / HOUR)}시간 전`
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(ts))
}

// ---- 날짜 도우미 (YYYY-MM-DD 로컬 기준) ----

export function toDateStr(d) {
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

export function todayStr(now = new Date()) {
  return toDateStr(now)
}

export function parseDateStr(s) {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function addDays(dateStr, days) {
  const d = parseDateStr(dateStr)
  d.setDate(d.getDate() + days)
  return toDateStr(d)
}

// 마감일 D-day 계산. today는 'YYYY-MM-DD' 문자열.
export function getDDay(dueDate, today) {
  if (!isDateStr(dueDate) || !isDateStr(today)) return null
  const due = parseDateStr(dueDate)
  const base = parseDateStr(today)
  const diff = Math.round((due - base) / DAY)
  if (Number.isNaN(diff)) return null
  if (diff < 0) return { diff, label: '지남', tone: 'overdue' }
  if (diff === 0) return { diff, label: 'D-Day', tone: 'today' }
  if (diff <= 1) return { diff, label: `D-${diff}`, tone: 'urgent' }
  if (diff <= 3) return { diff, label: `D-${diff}`, tone: 'soon' }
  return { diff, label: `D-${diff}`, tone: 'upcoming' }
}

export function formatDueDate(dueDate) {
  if (!isDateStr(dueDate)) return ''
  const d = parseDateStr(dueDate)
  return `${d.getMonth() + 1}월 ${d.getDate()}일`
}

// 반복 루틴의 다음 마감일. 마감일이 없거나 이미 지났으면 오늘을 기준으로 잡는다.
export function nextDueForRepeat(dueDate, repeat, now = new Date()) {
  const step = repeat === 'weekly' ? 7 : 1
  const today = todayStr(now)
  let base = isDateStr(dueDate) ? dueDate : today
  if (base < today) base = today
  return addDays(base, step)
}

// ---- 정렬 ----

export function sortTodos(list, sortKey) {
  const copy = [...list]
  if (sortKey === 'newest') {
    copy.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
  } else if (sortKey === 'priority') {
    copy.sort(
      (a, b) =>
        priorityOf(a.priority).rank - priorityOf(b.priority).rank ||
        (b.createdAt || 0) - (a.createdAt || 0),
    )
  } else if (sortKey === 'due') {
    copy.sort((a, b) => {
      if (!a.dueDate && !b.dueDate) return 0
      if (!a.dueDate) return 1
      if (!b.dueDate) return -1
      return a.dueDate.localeCompare(b.dueDate)
    })
  }
  return copy
}

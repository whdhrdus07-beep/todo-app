import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Clock from './Clock.jsx'
import FocusTimer from './FocusTimer.jsx'
import TodoItem from './TodoItem.jsx'
import {
  IconCheck,
  IconDownload,
  IconUpload,
  IconPlus,
  IconSearch,
  IconInbox,
  IconClose,
} from './icons.jsx'
import {
  STORAGE_KEY,
  PRIORITIES,
  TAG_PRESETS,
  SORTS,
  STATUS_FILTERS,
  loadTodos,
  normalizeTodo,
  makeId,
  nextPriorityKey,
  sortTodos,
  nextDueForRepeat,
  formatDueDate,
  todayStr,
} from './todoUtils.js'

const PRIORITY_CHIP_ACTIVE = {
  high: 'bg-coral/20 text-coral ring-coral/50',
  medium: 'bg-gold/15 text-gold ring-gold/45',
  low: 'bg-emerald-400/15 text-emerald-300 ring-emerald-400/40',
}

const CHIP_BTN =
  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 transition active:scale-95 '

function App() {
  const [todos, setTodos] = useState(loadTodos)
  const [now, setNow] = useState(() => Date.now())

  // 추가 폼
  const [text, setText] = useState('')
  const [priority, setPriority] = useState('medium')
  const [dueDate, setDueDate] = useState('')
  const [tag, setTag] = useState('')
  const [repeat, setRepeat] = useState('none')

  // 목록 도구
  const [statusFilter, setStatusFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [tagFilter, setTagFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('manual')

  // 인라인 수정 · 펼침
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')
  const [expandedId, setExpandedId] = useState(null)

  // 토스트 · 가져오기 확인
  const [toast, setToast] = useState(null)
  const [importPending, setImportPending] = useState(null)
  const fileInputRef = useRef(null)
  const toastTimer = useRef(null)

  // 할 일이 바뀔 때마다 localStorage(todo-app:todos)에 저장한다.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
    } catch {
      /* 저장 공간이 가득 찬 경우는 조용히 넘어간다 */
    }
  }, [todos])

  // 상대 시간·D-day가 시간이 지나도 맞도록 30초마다 기준 시각을 갱신한다.
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => () => clearTimeout(toastTimer.current), [])

  const today = useMemo(() => todayStr(new Date(now)), [now])

  const showToast = useCallback((msg, options = {}) => {
    const { actionLabel, onAction, duration = 2800 } = options
    clearTimeout(toastTimer.current)
    setToast({ msg, key: Date.now(), actionLabel, onAction })
    toastTimer.current = setTimeout(() => setToast(null), duration)
  }, [])

  const handleToastAction = () => {
    if (!toast || !toast.onAction) return
    const action = toast.onAction
    clearTimeout(toastTimer.current)
    setToast(null)
    action()
    showToast('↩️ 되돌렸어요', { duration: 2200 })
  }

  // ---- 추가 ----
  const handleAdd = (e) => {
    e.preventDefault()
    const value = text.trim()
    if (!value) return
    const item = {
      id: makeId(),
      text: value,
      completed: false,
      createdAt: Date.now(),
      priority,
      dueDate: dueDate || null,
      tag: tag.trim(),
      memo: '',
      subtasks: [],
      repeat,
    }
    setTodos((prev) => [item, ...prev])
    setText('')
    setDueDate('')
    setTag('')
    setRepeat('none')
  }

  // ---- 완료 체크 (+ 반복 루틴이면 다음 회차 생성) ----
  const toggleTodo = (id) => {
    const target = todos.find((t) => t.id === id)
    if (!target) return
    const willComplete = !target.completed
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: willComplete } : t)),
    )

    if (willComplete && target.repeat !== 'none') {
      const nextDue = nextDueForRepeat(target.dueDate, target.repeat)
      const next = {
        ...target,
        id: makeId(),
        completed: false,
        createdAt: Date.now(),
        dueDate: nextDue,
        subtasks: (target.subtasks ?? []).map((s) => ({
          ...s,
          id: makeId(),
          done: false,
        })),
      }
      setTodos((prev) => [next, ...prev])
      showToast(
        `🔁 ${target.repeat === 'daily' ? '매일' : '매주'} 루틴 · 다음 회차를 ${formatDueDate(nextDue)}로 만들었어요`,
      )
    }
  }

  const cyclePriority = useCallback((id) => {
    setTodos((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, priority: nextPriorityKey(t.priority) } : t,
      ),
    )
  }, [])

  const updateTodo = useCallback((id, patch) => {
    setTodos((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)))
  }, [])

  const deleteTodo = (id) => {
    const index = todos.findIndex((t) => t.id === id)
    if (index === -1) return
    const removed = todos[index]
    setTodos((prev) => prev.filter((t) => t.id !== id))
    setExpandedId((prev) => (prev === id ? null : prev))
    setEditingId((prev) => (prev === id ? null : prev))
    const label = removed.text.length > 16 ? removed.text.slice(0, 16) + '…' : removed.text
    showToast(`🗑️ '${label}' 삭제했어요`, {
      actionLabel: '되돌리기',
      duration: 5000,
      onAction: () => {
        setTodos((prev) => {
          if (prev.some((t) => t.id === removed.id)) return prev
          const next = [...prev]
          next.splice(Math.min(index, next.length), 0, removed)
          return next
        })
      },
    })
  }

  const clearCompleted = () => {
    const count = todos.filter((t) => t.completed).length
    if (count === 0) return
    const snapshot = todos
    setTodos((prev) => prev.filter((t) => !t.completed))
    setExpandedId((prev) => {
      const target = todos.find((t) => t.id === prev)
      return target?.completed ? null : prev
    })
    setEditingId((prev) => {
      const target = todos.find((t) => t.id === prev)
      return target?.completed ? null : prev
    })
    showToast(`🧹 완료 항목 ${count}개를 정리했어요`, {
      actionLabel: '되돌리기',
      duration: 5000,
      onAction: () => {
        setTodos((prev) => {
          const currentById = new Map(prev.map((t) => [t.id, t]))
          const snapshotIds = new Set(snapshot.map((t) => t.id))
          const extras = prev.filter((t) => !snapshotIds.has(t.id))
          const restored = snapshot.map((t) => currentById.get(t.id) ?? t)
          return [...extras, ...restored]
        })
      },
    })
  }

  // ---- 인라인 수정 ----
  const skipBlurCommitRef = useRef(false)

  const startEdit = useCallback(
    (todo) => {
      setEditingId(todo.id)
      setEditText(todo.text)
    },
    [],
  )

  const commitEdit = () => {
    if (skipBlurCommitRef.current) {
      skipBlurCommitRef.current = false
      return
    }
    const value = editText.trim()
    if (value && editingId != null) {
      setTodos((prev) =>
        prev.map((t) => (t.id === editingId ? { ...t, text: value } : t)),
      )
    }
    setEditingId(null)
    setEditText('')
  }

  const cancelEdit = () => {
    skipBlurCommitRef.current = true
    setEditingId(null)
    setEditText('')
  }

  // ---- 순서 직접 이동 (내 순서 정렬일 때 보이는 이웃과 자리를 바꾼다) ----
  const moveTodo = useCallback(
    (id, dir, orderedIds) => {
      const vi = orderedIds.indexOf(id)
      const vj = vi + dir
      if (vi < 0 || vj < 0 || vj >= orderedIds.length) return
      const otherId = orderedIds[vj]
      setTodos((prev) => {
        const arr = [...prev]
        const a = arr.findIndex((t) => t.id === id)
        const b = arr.findIndex((t) => t.id === otherId)
        if (a < 0 || b < 0) return prev
        ;[arr[a], arr[b]] = [arr[b], arr[a]]
        return arr
      })
    },
    [],
  )

  // ---- JSON 백업 / 복원 ----
  const exportJson = () => {
    const payload = {
      app: 'todo-app',
      version: 2,
      exportedAt: new Date().toISOString(),
      todos,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const d = new Date()
    const stamp = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`
    const a = document.createElement('a')
    a.href = url
    a.download = `todo-app-backup-${stamp}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    setTimeout(() => URL.revokeObjectURL(url), 1500)
    showToast(`💾 JSON 백업을 내려받았어요 (${todos.length}개)`)
  }

  const handleImportFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const raw = await file.text()
      const parsed = JSON.parse(raw)
      const list = Array.isArray(parsed)
        ? parsed
        : Array.isArray(parsed?.todos)
          ? parsed.todos
          : null
      if (!list) throw new Error('invalid')
      const items = list.map(normalizeTodo).filter(Boolean)
      if (items.length === 0) {
        showToast('가져올 항목이 없어요')
        return
      }
      setImportPending({ items, fileName: file.name })
    } catch {
      showToast('JSON 파일을 읽을 수 없어요. 백업 파일인지 확인해 주세요')
    }
  }

  const applyImport = (mode) => {
    if (!importPending) return
    const { items } = importPending
    if (mode === 'replace') {
      setTodos(items)
      setExpandedId(null)
      setEditingId(null)
      showToast(`📥 ${items.length}개 항목으로 복원했어요`)
    } else {
      const seen = new Set(todos.map((t) => t.id))
      const incoming = []
      for (const item of items) {
        if (seen.has(item.id)) continue
        seen.add(item.id)
        incoming.push(item)
      }
      setTodos((prev) => [...prev, ...incoming])
      showToast(`📥 ${incoming.length}개 항목을 목록에 합쳤어요`)
    }
    setImportPending(null)
  }

  // ---- 필터 · 정렬 ----
  const tags = useMemo(
    () => Array.from(new Set(todos.map((t) => t.tag).filter(Boolean))),
    [todos],
  )
  const effectiveTag = tagFilter !== 'all' && tags.includes(tagFilter) ? tagFilter : 'all'

  const visibleTodos = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = todos.filter((t) => {
      if (statusFilter === 'active' && t.completed) return false
      if (statusFilter === 'completed' && !t.completed) return false
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false
      if (effectiveTag !== 'all' && t.tag !== effectiveTag) return false
      if (q) {
        const hay = `${t.text} ${t.tag} ${t.memo}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
    return sortTodos(filtered, sort)
  }, [todos, statusFilter, priorityFilter, effectiveTag, query, sort])

  const visibleIds = useMemo(() => visibleTodos.map((t) => t.id), [visibleTodos])

  const total = todos.length
  const completedCount = todos.filter((t) => t.completed).length
  const activeCount = total - completedCount
  const pct = total > 0 ? Math.round((completedCount / total) * 100) : 0
  const statusCounts = {
    all: total,
    active: activeCount,
    completed: completedCount,
  }

  const hasFilter =
    statusFilter !== 'all' ||
    priorityFilter !== 'all' ||
    effectiveTag !== 'all' ||
    query.trim() !== ''

  return (
    <div className="relative min-h-screen px-3 pb-14 pt-5 sm:px-6 sm:pt-10">
      <div aria-hidden="true" className="atelier-bg" />
      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col gap-3.5 sm:gap-4">
        {/* ───── 헤더 ───── */}
        <header className="atelier-card relative overflow-hidden rounded-3xl p-5 sm:p-7">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-60 w-60 rounded-full bg-aqua/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-28 left-1/4 h-52 w-52 rounded-full bg-violet/15 blur-3xl"
          />

          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-aqua to-mint text-ink shadow-lg shadow-aqua/25">
                  <IconCheck className="h-5 w-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold tracking-[0.26em] text-aqua/80">
                    TODO ATELIER
                  </p>
                  <h1 className="mt-0.5 text-2xl font-extrabold tracking-tight text-mist sm:text-3xl">
                    할 일 아틀리에
                  </h1>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                오늘의 할 일을 차분히 정리하고, 하나씩 가볍게 지워보세요.
              </p>
            </div>

            <Clock />
          </div>

          {/* 진행률 */}
          <div className="relative mt-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="grid flex-1 grid-cols-3 gap-2 sm:flex sm:flex-none sm:gap-2.5">
                <div className="rounded-xl bg-white/[0.04] px-3 py-2 ring-1 ring-line">
                  <p className="text-[11px] text-muted">전체</p>
                  <p
                    className="text-xl font-bold tabular-nums text-mist"
                    data-testid="stat-total"
                  >
                    {total}
                  </p>
                </div>
                <div className="rounded-xl bg-aqua/[0.07] px-3 py-2 ring-1 ring-aqua/20">
                  <p className="text-[11px] text-aqua/80">진행 중</p>
                  <p
                    className="text-xl font-bold tabular-nums text-aqua"
                    data-testid="stat-active"
                  >
                    {activeCount}
                  </p>
                </div>
                <div className="rounded-xl bg-mint/[0.07] px-3 py-2 ring-1 ring-mint/20">
                  <p className="text-[11px] text-mint/80">완료</p>
                  <p
                    className="text-xl font-bold tabular-nums text-mint"
                    data-testid="stat-done"
                  >
                    {completedCount}
                  </p>
                </div>
              </div>

              <div className="ml-auto text-right">
                <p className="text-[10px] font-semibold tracking-[0.22em] text-muted">
                  PROGRESS
                </p>
                <p
                  className="bg-gradient-to-r from-aqua to-mint bg-clip-text text-2xl font-extrabold leading-tight tabular-nums text-transparent"
                  data-testid="progress-pct"
                >
                  {pct}%
                </p>
              </div>
            </div>

            <div
              className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/5 ring-1 ring-line"
              role="progressbar"
              aria-label="오늘의 진행률"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-aqua via-sky-400 to-mint transition-[width] duration-500 ease-out"
                style={{ width: `${pct}%` }}
                data-testid="progress-bar"
              />
            </div>
          </div>
        </header>

        {/* ───── 집중 타이머 ───── */}
        <FocusTimer todos={todos} notify={showToast} />

        {/* ───── 할 일 추가 ───── */}
        <form
          onSubmit={handleAdd}
          aria-label="할 일 추가"
          className="atelier-card rounded-2xl p-4 sm:p-5"
        >
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              aria-label="할 일 입력"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="새 할 일을 입력하세요…"
              autoComplete="off"
              className="h-12 min-w-0 flex-1 rounded-xl border border-line bg-ink-2/70 px-4 text-[15px] text-mist outline-none transition placeholder:text-muted/60 focus:border-aqua/60 focus:ring-4 focus:ring-aqua/10"
            />
            <button
              type="submit"
              disabled={!text.trim()}
              className="inline-flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-aqua to-mint px-5 text-sm font-bold text-ink shadow-lg shadow-aqua/20 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-35 disabled:shadow-none"
            >
              <IconPlus className="h-4 w-4" />
              추가
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            {/* 우선순위 칩 */}
            <div
              className="flex items-center gap-1.5"
              role="group"
              aria-label="우선순위 선택"
            >
              {PRIORITIES.map((p) => {
                const active = priority === p.key
                return (
                  <button
                    key={p.key}
                    type="button"
                    aria-pressed={active}
                    data-testid={`add-priority-${p.key}`}
                    onClick={() => setPriority(p.key)}
                    className={
                      'inline-flex h-9 items-center gap-1 rounded-full px-3 text-xs font-semibold ring-1 transition active:scale-95 ' +
                      (active
                        ? PRIORITY_CHIP_ACTIVE[p.key]
                        : 'bg-white/[0.04] text-muted ring-line hover:text-mist')
                    }
                  >
                    <span aria-hidden="true">{p.emoji}</span>
                    {p.label}
                  </button>
                )
              })}
            </div>

            <span className="mx-0.5 hidden h-5 w-px bg-line sm:block" aria-hidden="true" />

            {/* 마감일 */}
            <label className="flex items-center gap-1.5 rounded-xl border border-line bg-ink-2/70 px-2.5 text-xs text-muted focus-within:border-aqua/60 focus-within:ring-2 focus-within:ring-aqua/15">
              <span className="sr-only">마감일</span>
              <input
                type="date"
                aria-label="마감일"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-9 bg-transparent text-xs text-mist outline-none"
              />
            </label>

            {/* 태그 */}
            <input
              type="text"
              aria-label="태그"
              list="tag-presets"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              placeholder="태그 (선택)"
              maxLength={16}
              className="h-9 w-28 min-w-0 rounded-xl border border-line bg-ink-2/70 px-3 text-xs text-mist outline-none transition placeholder:text-muted/60 focus:border-aqua/60 focus:ring-2 focus:ring-aqua/15"
            />
            <datalist id="tag-presets">
              {TAG_PRESETS.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>

            {/* 반복 */}
            <select
              aria-label="반복"
              value={repeat}
              onChange={(e) => setRepeat(e.target.value)}
              className="h-9 rounded-xl border border-line bg-ink-2/70 px-2.5 text-xs text-mist outline-none transition focus:border-aqua/60 focus:ring-2 focus:ring-aqua/15"
            >
              <option value="none">반복 없음</option>
              <option value="daily">매일 반복</option>
              <option value="weekly">매주 반복</option>
            </select>
          </div>
        </form>

        {/* ───── 필터 · 검색 · 정렬 ───── */}
        <section
          aria-label="목록 도구"
          className="atelier-card rounded-2xl p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div
              className="flex shrink-0 gap-1 rounded-xl bg-white/5 p-1 ring-1 ring-line"
              role="group"
              aria-label="상태 필터"
            >
              {STATUS_FILTERS.map((f) => {
                const active = statusFilter === f.key
                return (
                  <button
                    key={f.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(f.key)}
                    className={
                      'inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition sm:text-sm ' +
                      (active
                        ? 'bg-gradient-to-r from-aqua/20 to-mint/15 text-aqua shadow-sm ring-1 ring-aqua/25'
                        : 'text-muted hover:text-mist')
                    }
                  >
                    {f.label}
                    <span
                      className={
                        'rounded-md px-1.5 py-0.5 text-[10px] tabular-nums ' +
                        (active ? 'bg-aqua/15 text-aqua' : 'bg-white/5 text-muted')
                      }
                    >
                      {statusCounts[f.key]}
                    </span>
                  </button>
                )
              })}
            </div>

            <div className="relative min-w-0 flex-1">
              <IconSearch className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
              <input
                type="search"
                aria-label="검색"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="검색 — 할 일 · 태그 · 메모"
                className="h-10 w-full rounded-xl border border-line bg-ink-2/70 pl-9 pr-3 text-sm text-mist outline-none transition placeholder:text-muted/60 focus:border-aqua/60 focus:ring-2 focus:ring-aqua/15"
              />
            </div>

            <select
              aria-label="정렬"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-10 shrink-0 rounded-xl border border-line bg-ink-2/70 px-3 text-sm text-mist outline-none transition focus:border-aqua/60 focus:ring-2 focus:ring-aqua/15"
            >
              {SORTS.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-1.5">
            <span className="mr-0.5 text-[11px] font-semibold text-muted">우선순위</span>
            <button
              type="button"
              aria-pressed={priorityFilter === 'all'}
              onClick={() => setPriorityFilter('all')}
              className={
                CHIP_BTN +
                (priorityFilter === 'all'
                  ? 'bg-aqua/15 text-aqua ring-aqua/30'
                  : 'bg-white/[0.04] text-muted ring-line hover:text-mist')
              }
            >
              전체
            </button>
            {PRIORITIES.map((p) => (
              <button
                key={p.key}
                type="button"
                aria-pressed={priorityFilter === p.key}
                data-testid={`filter-priority-${p.key}`}
                onClick={() =>
                  setPriorityFilter((prev) => (prev === p.key ? 'all' : p.key))
                }
                className={
                  CHIP_BTN +
                  (priorityFilter === p.key
                    ? PRIORITY_CHIP_ACTIVE[p.key]
                    : 'bg-white/[0.04] text-muted ring-line hover:text-mist')
                }
              >
                <span aria-hidden="true">{p.emoji}</span>
                {p.label}
              </button>
            ))}

            {tags.length > 0 && (
              <>
                <span className="mx-1 h-4 w-px bg-line" aria-hidden="true" />
                <span className="mr-0.5 text-[11px] font-semibold text-muted">태그</span>
                <button
                  type="button"
                  aria-pressed={effectiveTag === 'all'}
                  onClick={() => setTagFilter('all')}
                  className={
                    CHIP_BTN +
                    (effectiveTag === 'all'
                      ? 'bg-aqua/15 text-aqua ring-aqua/30'
                      : 'bg-white/[0.04] text-muted ring-line hover:text-mist')
                  }
                >
                  전체
                </button>
                {tags.map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={effectiveTag === t}
                    onClick={() => setTagFilter(t)}
                    className={
                      CHIP_BTN +
                      (effectiveTag === t
                        ? 'bg-violet/20 text-violet ring-violet/40'
                        : 'bg-white/[0.04] text-muted ring-line hover:text-violet')
                    }
                  >
                    #{t}
                  </button>
                ))}
              </>
            )}
          </div>
        </section>

        {/* ───── 목록 ───── */}
        {visibleTodos.length === 0 ? (
          <div className="atelier-card flex flex-col items-center gap-2 rounded-2xl border-dashed px-4 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/[0.04] text-muted ring-1 ring-line">
              <IconInbox className="h-6 w-6" />
            </span>
            <p className="text-sm text-muted" data-testid="empty-state">
              {total === 0
                ? '아직 할 일이 없어요. 위에서 첫 할 일을 추가해 보세요!'
                : hasFilter
                  ? '조건에 맞는 할 일이 없어요. 필터를 바꿔 보세요.'
                  : '표시할 할 일이 없어요.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5" data-testid="todo-list" aria-label="할 일 목록">
            {visibleTodos.map((todo, i) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                today={today}
                now={now}
                expanded={expandedId === todo.id}
                onToggleExpand={(id) =>
                  setExpandedId((prev) => (prev === id ? null : id))
                }
                editing={editingId === todo.id}
                editText={editText}
                onEditChange={setEditText}
                onStartEdit={() => startEdit(todo)}
                onCommitEdit={commitEdit}
                onCancelEdit={cancelEdit}
                onToggle={toggleTodo}
                onCyclePriority={cyclePriority}
                onDelete={deleteTodo}
                onUpdate={updateTodo}
                canReorder={sort === 'manual'}
                isFirst={i === 0}
                isLast={i === visibleTodos.length - 1}
                onMoveUp={() => moveTodo(todo.id, -1, visibleIds)}
                onMoveDown={() => moveTodo(todo.id, 1, visibleIds)}
              />
            ))}
          </ul>
        )}

        {/* ───── 하단 바: 정리 · 백업 ───── */}
        <div className="atelier-card flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl px-4 py-3">
          <span className="text-xs text-muted">
            남은 할 일{' '}
            <strong className="text-mist tabular-nums" data-testid="remaining-count">
              {activeCount}
            </strong>
            개
          </span>

          <div className="ml-auto flex flex-wrap items-center gap-1.5">
            {completedCount > 0 && (
              <button
                type="button"
                onClick={clearCompleted}
                aria-label="완료 항목 정리"
                className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-coral/10 px-3 text-xs font-semibold text-coral ring-1 ring-coral/25 transition hover:bg-coral/20 active:scale-95"
              >
                완료 항목 정리 ({completedCount})
              </button>
            )}
            <button
              type="button"
              onClick={exportJson}
              aria-label="JSON 내보내기"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white/[0.04] px-3 text-xs font-semibold text-mist ring-1 ring-line transition hover:bg-white/10 active:scale-95"
            >
              <IconDownload className="h-3.5 w-3.5" />
              내보내기
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="JSON 가져오기"
              className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-white/[0.04] px-3 text-xs font-semibold text-mist ring-1 ring-line transition hover:bg-white/10 active:scale-95"
            >
              <IconUpload className="h-3.5 w-3.5" />
              가져오기
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              aria-label="JSON 파일 선택"
              data-testid="import-input"
              className="hidden"
              onChange={handleImportFile}
            />
          </div>
        </div>

        <p className="text-center text-[11px] text-muted/70">
          데이터는 이 브라우저(localStorage ·{' '}
          <code className="font-mono text-muted">todo-app:todos</code>)에만 저장됩니다.
        </p>
      </div>

      {/* 가져오기 확인 모달 */}
      {importPending && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="JSON 복원"
        >
          <div className="fade-slide w-full max-w-sm rounded-2xl border border-line-strong bg-panel p-5 shadow-2xl shadow-black/60">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-mist">JSON 복원</h2>
                <p className="mt-1 break-all text-xs text-muted">
                  {importPending.fileName} · {importPending.items.length}개 항목
                </p>
              </div>
              <button
                type="button"
                onClick={() => setImportPending(null)}
                aria-label="닫기"
                className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-white/10 hover:text-mist"
              >
                <IconClose className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-sm leading-relaxed text-muted">
              가져온 항목을 지금 목록에 어떻게 반영할까요?
            </p>

            <div className="mt-4 grid gap-2">
              <button
                type="button"
                onClick={() => applyImport('merge')}
                className="h-11 rounded-xl bg-gradient-to-r from-aqua to-mint text-sm font-bold text-ink transition hover:brightness-110 active:scale-[0.98]"
              >
                기존 목록에 합치기
              </button>
              <button
                type="button"
                onClick={() => applyImport('replace')}
                className="h-11 rounded-xl bg-coral/15 text-sm font-semibold text-coral ring-1 ring-coral/30 transition hover:bg-coral/25 active:scale-[0.98]"
              >
                현재 목록 교체
              </button>
              <button
                type="button"
                onClick={() => setImportPending(null)}
                className="h-10 rounded-xl bg-white/[0.04] text-sm font-medium text-muted ring-1 ring-line transition hover:bg-white/10 hover:text-mist"
              >
                취소
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 토스트 */}
      {toast && (
        <div className="pointer-events-none fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
          <div
            key={toast.key}
            role="status"
            data-testid="toast"
            className={
              'toast-up flex max-w-full items-center gap-3 rounded-2xl border border-line-strong bg-panel-2/95 px-4 py-2.5 text-sm text-mist shadow-2xl shadow-black/50 backdrop-blur ' +
              (toast.actionLabel ? 'pointer-events-auto' : 'text-center')
            }
          >
            <span className="min-w-0 break-keep">{toast.msg}</span>
            {toast.actionLabel && (
              <button
                type="button"
                onClick={handleToastAction}
                data-testid="toast-undo"
                className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-aqua/15 px-3 text-xs font-bold text-aqua ring-1 ring-aqua/35 transition hover:bg-aqua/25 active:scale-95"
              >
                ↶ {toast.actionLabel}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default App

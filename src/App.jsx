import { useEffect, useMemo, useRef, useState } from 'react'
import Clock from './Clock.jsx'

const STORAGE_KEY = 'todo-app:todos'

// 필터 종류: 전체 / 진행 중 / 완료
const FILTERS = [
  { key: 'all', label: '전체' },
  { key: 'active', label: '진행 중' },
  { key: 'completed', label: '완료' },
]

// 우선순위 종류: 높음 / 보통 / 낮음
const PRIORITIES = [
  { key: 'high', label: '🔴 높음', dot: '🔴', badge: 'bg-rose-100 text-rose-700 ring-rose-200' },
  { key: 'medium', label: '🟡 보통', dot: '🟡', badge: 'bg-amber-100 text-amber-700 ring-amber-200' },
  { key: 'low', label: '🟢 낮음', dot: '🟢', badge: 'bg-emerald-100 text-emerald-700 ring-emerald-200' },
]

// 구버전 데이터 호환: priority가 없거나 알 수 없는 값이면 '보통'으로 정규화한다.
function normalizePriority(p) {
  return PRIORITIES.some((pr) => pr.key === p) ? p : 'medium'
}

// 우선순위 메타(레이블/배지 색)를 찾는다. 값이 없으면 '보통' 메타를 반환.
const priorityOf = (key) =>
  PRIORITIES.find((p) => p.key === key) ?? PRIORITIES[1]

// 우선순위를 한 단계씩 순환: high → medium → low → high
const nextPriorityKey = (key) => {
  const i = PRIORITIES.findIndex((p) => p.key === key)
  return PRIORITIES[(i + 1) % PRIORITIES.length].key
}

// localStorage에서 초기 할 일 목록을 불러온다.
function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    // priority가 없는 구버전 항목을 '보통'으로 채운다.
    return parsed.map((t) => ({ ...t, priority: normalizePriority(t.priority) }))
  } catch {
    return []
  }
}

// 기준 시각 기준으로 createdAt을 보기 좋게 포맷한다.
// createdAt이 없거나 falsy면 빈 문자열을 반환(구버전 데이터 호환).
const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR
function formatTime(ts) {
  if (!ts) return ''
  const diff = Date.now() - ts
  if (diff < MINUTE) return '방금 전'
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)}분 전`
  if (diff < DAY) return `${Math.floor(diff / HOUR)}시간 전`
  // 24시간을 넘기면 'M월 D일 HH:mm' 절대 시간으로 표시
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(ts))
}

function App() {
  const [todos, setTodos] = useState(loadTodos)
  const [text, setText] = useState('')
  const [filter, setFilter] = useState('all')
  const [editingId, setEditingId] = useState(null)
  const [editText, setEditText] = useState('')
  const [priority, setPriority] = useState('medium')

  // 할 일이 바뀔 때마다 localStorage에 저장한다.
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
  }, [todos])

  const addTodo = () => {
    const value = text.trim()
    if (!value) return
    setTodos((prev) => [
      { id: crypto.randomUUID(), text: value, completed: false, createdAt: Date.now(), priority },
      ...prev,
    ])
    setText('')
  }

  const toggleTodo = (id) =>
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)),
    )

  // 배지 클릭 시 우선순위를 한 단계 순환한다.
  const cyclePriority = (id) =>
    setTodos((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, priority: nextPriorityKey(t.priority) } : t,
      ),
    )

  const deleteTodo = (id) =>
    setTodos((prev) => prev.filter((t) => t.id !== id))

  const clearCompleted = () =>
    setTodos((prev) => prev.filter((t) => !t.completed))

  // 항목 더블클릭 시 수정 모드 진입
  const startEdit = (todo) => {
    setEditingId(todo.id)
    setEditText(todo.text)
  }

  // 수정 확정: Enter 또는 외부 클릭(blur) 시 호출. 빈 문자열이면 원래 유지.
  const skipBlurCommitRef = useRef(false)
  const commitEdit = () => {
    if (skipBlurCommitRef.current) {
      skipBlurCommitRef.current = false
      return
    }
    const value = editText.trim()
    if (value) {
      setTodos((prev) =>
        prev.map((t) => (t.id === editingId ? { ...t, text: value } : t)),
      )
    }
    setEditingId(null)
    setEditText('')
  }

  // 수정 취소: Esc
  const cancelEdit = () => {
    skipBlurCommitRef.current = true
    setEditingId(null)
    setEditText('')
  }

  // 선택한 필터에 맞춰 보여줄 목록
  const visibleTodos = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => !t.completed)
    if (filter === 'completed') return todos.filter((t) => t.completed)
    return todos
  }, [todos, filter])

  const remaining = todos.filter((t) => !t.completed).length
  const completedCount = todos.length - remaining

  return (
    <div className="min-h-full bg-gradient-to-br from-slate-100 via-indigo-50 to-slate-100 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-xl">
        {/* 헤더 */}
        <header className="mb-6 text-center">
          <h1 className="text-3xl font-bold tracking-tight text-slate-800 sm:text-4xl">
            📝 할 일 관리
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            오늘 해야 할 일을 적고 하나씩 지워보세요.
          </p>
        </header>

        <div className="rounded-2xl bg-white p-5 shadow-lg shadow-slate-200/60 ring-1 ring-slate-100 sm:p-7">
          {/* 입력 폼 */}
          <form
            onSubmit={(e) => {
              e.preventDefault()
              addTodo()
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="새 할 일을 입력하세요…"
              className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
            {/* 우선순위 선택 */}
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              aria-label="우선순위"
              className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            >
              {PRIORITIES.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={!text.trim()}
              className="shrink-0 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-40"
            >
              추가
            </button>
          </form>

          {/* 필터 */}
          <div className="mt-5 flex items-center justify-between">
            <div className="flex gap-1 rounded-xl bg-slate-100 p-1">
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  onClick={() => setFilter(f.key)}
                  className={
                    'rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm ' +
                    (filter === f.key
                      ? 'bg-white text-indigo-600 shadow-sm'
                      : 'text-slate-500 hover:text-slate-700')
                  }
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* 목록 */}
          <ul className="mt-4 space-y-2">
            {visibleTodos.length === 0 ? (
              <li className="rounded-xl border border-dashed border-slate-200 py-10 text-center text-sm text-slate-400">
                {todos.length === 0
                  ? '아직 할 일이 없어요. 위에서 추가해 보세요! ✨'
                  : '이 필터에 해당하는 할 일이 없어요.'}
              </li>
            ) : (
              visibleTodos.map((todo) => (
                <li
                  key={todo.id}
                  className="group flex items-center gap-3 rounded-xl border border-slate-100 bg-white px-3 py-3 transition hover:border-indigo-200 hover:bg-indigo-50/40"
                >
                  {editingId === todo.id ? (
                    <input
                      type="text"
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitEdit()
                        else if (e.key === 'Escape') cancelEdit()
                      }}
                      onBlur={commitEdit}
                      ref={(input) => {
                        if (input) {
                          input.focus()
                          input.select()
                        }
                      }}
                      className="min-w-0 flex-1 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-sm text-slate-700 outline-none transition focus:ring-4 focus:ring-indigo-100 sm:text-base"
                    />
                  ) : (
                    <>
                      {/* 완료 체크 */}
                      <button
                        onClick={() => toggleTodo(todo.id)}
                        aria-label={todo.completed ? '완료 취소' : '완료 처리'}
                        className={
                          'flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition ' +
                          (todo.completed
                            ? 'border-indigo-600 bg-indigo-600 text-white'
                            : 'border-slate-300 text-transparent hover:border-indigo-400')
                        }
                      >
                        <svg
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          className="h-3.5 w-3.5"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0L3.3 9.7a1 1 0 1 1 1.4-1.4l3.1 3.1 6.8-6.8a1 1 0 0 1 1.4 0Z"
                          />
                        </svg>
                      </button>

                      {/* 텍스트 — 더블클릭하여 수정 */}
                      <div
                        onDoubleClick={() => startEdit(todo)}
                        title="더블클릭하여 수정"
                        className="min-w-0 flex-1"
                      >
                        <span className="flex items-center gap-2">
                          {/* 우선순위 Badge — 클릭하면 high → medium → low → high 순환 */}
                          <button
                            type="button"
                            onClick={() => cyclePriority(todo.id)}
                            onDoubleClick={(e) => e.stopPropagation()}
                            aria-label="우선순위 변경"
                            title="클릭하여 우선순위 변경"
                            className={
                              'shrink-0 cursor-pointer rounded-full px-2 py-0.5 text-xs font-medium ring-1 transition hover:ring-2 ' +
                              priorityOf(todo.priority).badge
                            }
                          >
                            {priorityOf(todo.priority).label}
                          </button>
                          <span
                            className={
                              'min-w-0 break-words text-sm sm:text-base ' +
                              (todo.completed
                                ? 'text-slate-400 line-through'
                                : 'text-slate-700')
                            }
                          >
                            {todo.text}
                          </span>
                        </span>
                        {todo.createdAt && (
                          <span className="mt-0.5 block text-xs text-slate-400">
                            {formatTime(todo.createdAt)}
                          </span>
                        )}
                      </div>

                      {/* 삭제 */}
                      <button
                        onClick={() => deleteTodo(todo.id)}
                        aria-label="삭제"
                        className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-100 hover:text-rose-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-200"
                      >
                        <svg
                          viewBox="0 0 20 20"
                          fill="currentColor"
                          className="h-4 w-4"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M8 3a1 1 0 0 0-1 1v1H4a1 1 0 1 0 0 2h12a1 1 0 1 0 0-2h-3V4a1 1 0 0 0-1-1H8Zm-2 6a1 1 0 0 1 1 1v6a1 1 0 1 0 2 0v-6a1 1 0 1 1 2 0v6a1 1 0 1 0 2 0v-6a1 1 0 1 1 2 0v6a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-6a1 1 0 0 1 1-1h1Z"
                          />
                        </svg>
                      </button>
                    </>
                  )}
                </li>
              ))
            )}
          </ul>

          {/* 하단 요약 */}
          {todos.length > 0 && (
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
              <span>
                남은 할 일 <strong className="text-slate-700">{remaining}</strong>개
              </span>
              {completedCount > 0 && (
                <button
                  onClick={clearCompleted}
                  className="font-medium text-slate-500 transition hover:text-rose-600"
                >
                  완료된 항목 삭제 ({completedCount})
                </button>
              )}
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-slate-400">
          데이터는 이 브라우저(localStorage)에만 저장됩니다.
        </p>

        {/* 실시간 디지털 시계 */}
        <Clock />
      </div>
    </div>
  )
}

export default App

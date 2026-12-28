import { useState } from 'react'
import {
  REPEATS,
  priorityOf,
  getDDay,
  formatDueDate,
  formatTime,
  makeId,
  repeatLabel,
} from './todoUtils.js'
import {
  IconCheck,
  IconPencil,
  IconTrash,
  IconChevronDown,
  IconChevronUp,
  IconArrowUp,
  IconArrowDown,
  IconCalendar,
  IconRepeat,
  IconMemo,
  IconClose,
} from './icons.jsx'

const PRIORITY_STYLES = {
  high: 'bg-coral/15 text-coral ring-coral/35 hover:ring-coral/60',
  medium: 'bg-gold/10 text-gold ring-gold/30 hover:ring-gold/55',
  low: 'bg-emerald-400/10 text-emerald-300 ring-emerald-400/30 hover:ring-emerald-400/55',
}

// D-day 배지 톤: 오늘=골드 강조, D-1=코랄 펄스, D-3까지=골드, 지남=코랄 외곽선
const DDAY_TONES = {
  today:
    'bg-gradient-to-r from-gold to-amber-300 text-ink ring-gold/60 shadow-[0_0_18px_-4px_rgba(251,191,36,0.75)]',
  urgent: 'bg-coral/15 text-coral ring-coral/45 urgent-pulse',
  soon: 'bg-gold/10 text-gold ring-gold/30',
  upcoming: 'bg-white/5 text-slate-300 ring-line',
  overdue: 'bg-coral/10 text-coral/90 ring-coral/30',
  done: 'bg-white/5 text-muted ring-line',
}

const CHIP =
  'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ring-1'
const ICON_BTN =
  'inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-white/8 hover:text-mist focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua/50 active:scale-95'

function TodoItem({
  todo,
  today,
  now,
  expanded,
  onToggleExpand,
  editing,
  editText,
  onEditChange,
  onStartEdit,
  onCommitEdit,
  onCancelEdit,
  onToggle,
  onCyclePriority,
  onDelete,
  onUpdate,
  canReorder,
  isFirst,
  isLast,
  onMoveUp,
  onMoveDown,
}) {
  const [subInput, setSubInput] = useState('')

  const p = priorityOf(todo.priority)
  const dday = getDDay(todo.dueDate, today)
  const subtasks = todo.subtasks ?? []
  const doneSub = subtasks.filter((s) => s.done).length
  const allSubDone = subtasks.length > 0 && doneSub === subtasks.length

  const addSubtask = (e) => {
    e.preventDefault()
    const value = subInput.trim()
    if (!value) return
    onUpdate(todo.id, {
      subtasks: [...subtasks, { id: makeId(), text: value, done: false }],
    })
    setSubInput('')
  }

  const toggleSubtask = (sid) =>
    onUpdate(todo.id, {
      subtasks: subtasks.map((s) => (s.id === sid ? { ...s, done: !s.done } : s)),
    })

  const removeSubtask = (sid) =>
    onUpdate(todo.id, { subtasks: subtasks.filter((s) => s.id !== sid) })

  return (
    <li
      data-testid="todo-item"
      data-id={todo.id}
      data-completed={todo.completed ? 'true' : 'false'}
      className={
        'atelier-card rounded-2xl transition ' +
        (expanded ? 'border-aqua/25 ring-1 ring-aqua/15' : 'hover:border-line-strong') +
        (todo.completed ? ' opacity-80' : '')
      }
    >
      <div className="flex items-start gap-3 px-3 py-3 sm:px-4 sm:py-3.5">
        {/* 완료 체크 */}
        <button
          type="button"
          onClick={() => onToggle(todo.id)}
          aria-label={todo.completed ? '완료 취소' : '완료 처리'}
          aria-pressed={todo.completed}
          data-testid="toggle"
          className={
            'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border-2 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aqua/50 ' +
            (todo.completed
              ? 'check-box box-fill border-transparent bg-gradient-to-br from-aqua to-mint text-ink shadow-[0_0_14px_-2px_rgba(56,217,232,0.65)]'
              : 'border-white/25 text-transparent hover:border-aqua hover:bg-aqua/10')
          }
        >
          {todo.completed && <IconCheck className="check-pop h-4 w-4" />}
        </button>

        {/* 본문 */}
        <div className="min-w-0 flex-1">
          {editing ? (
            <input
              type="text"
              aria-label="할 일 수정"
              value={editText}
              onChange={(e) => onEditChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') onCommitEdit()
                else if (e.key === 'Escape') onCancelEdit()
              }}
              onBlur={onCommitEdit}
              ref={(input) => {
                if (input) {
                  input.focus()
                  input.select()
                }
              }}
              className="w-full rounded-lg border border-aqua/50 bg-ink-2/80 px-2.5 py-1.5 text-sm text-mist outline-none ring-2 ring-aqua/15 transition sm:text-base"
            />
          ) : (
            <p
              onDoubleClick={onStartEdit}
              title="더블클릭하여 수정"
              data-testid="todo-text"
              className={
                'break-words text-[15px] leading-snug sm:text-base ' +
                (todo.completed ? 'text-muted line-through' : 'text-mist')
              }
            >
              {todo.text}
            </p>
          )}

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            {/* 우선순위 뱃지 — 클릭하면 높음 → 보통 → 낮음 → 높음 순환 */}
            <button
              type="button"
              onClick={() => onCyclePriority(todo.id)}
              aria-label="우선순위 변경"
              title="클릭하여 우선순위 변경"
              data-testid="priority-badge"
              data-priority={p.key}
              className={
                CHIP + ' transition hover:ring-2 active:scale-95 ' + PRIORITY_STYLES[p.key]
              }
            >
              <span aria-hidden="true">{p.emoji}</span>
              {p.label}
            </button>

            {/* D-day 배지 */}
            {dday && (
              <span
                data-testid="dday-badge"
                data-tone={todo.completed ? 'done' : dday.tone}
                title={`마감일 ${formatDueDate(todo.dueDate)}`}
                className={
                  CHIP +
                  ' tabular-nums ' +
                  (DDAY_TONES[todo.completed ? 'done' : dday.tone] ?? DDAY_TONES.upcoming)
                }
              >
                {dday.label}
              </span>
            )}

            {todo.dueDate && (
              <span className={CHIP + ' bg-white/5 text-slate-300 ring-line'}>
                <IconCalendar className="h-3 w-3" />
                {formatDueDate(todo.dueDate)}
              </span>
            )}

            {todo.tag && (
              <span className={CHIP + ' bg-violet/10 text-violet ring-violet/30'}>
                #{todo.tag}
              </span>
            )}

            {todo.repeat !== 'none' && (
              <span
                data-testid="repeat-badge"
                className={CHIP + ' bg-aqua/10 text-aqua ring-aqua/25'}
              >
                <IconRepeat className="h-3 w-3" />
                {repeatLabel(todo.repeat)}
              </span>
            )}

            {subtasks.length > 0 && (
              <span
                data-testid="subtask-progress"
                className={
                  CHIP +
                  ' tabular-nums ' +
                  (allSubDone
                    ? 'bg-mint/15 text-mint ring-mint/40'
                    : 'bg-white/5 text-slate-300 ring-line')
                }
              >
                ☑ {doneSub}/{subtasks.length}
              </span>
            )}

            {todo.memo && !expanded && (
              <span
                data-testid="memo-chip"
                title={todo.memo}
                className={CHIP + ' bg-white/5 text-muted ring-line'}
              >
                <IconMemo className="h-3 w-3" />
                메모
              </span>
            )}

            {todo.createdAt && (
              <span className="text-[11px] text-muted/70">
                {formatTime(todo.createdAt, now)}
              </span>
            )}
          </div>
        </div>

        {/* 카드 액션 */}
        <div className="flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={onStartEdit}
            aria-label="수정"
            title="수정"
            className={ICON_BTN}
          >
            <IconPencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onToggleExpand(todo.id)}
            aria-label={expanded ? '접기' : '자세히 보기'}
            aria-expanded={expanded}
            data-testid="expand-toggle"
            title={expanded ? '접기' : '메모 · 하위 할 일'}
            className={
              ICON_BTN + (expanded ? ' bg-aqua/10 text-aqua hover:bg-aqua/15 hover:text-aqua' : '')
            }
          >
            {expanded ? (
              <IconChevronUp className="h-4 w-4" />
            ) : (
              <IconChevronDown className="h-4 w-4" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onDelete(todo.id)}
            aria-label="삭제"
            title="삭제"
            className={ICON_BTN + ' hover:bg-coral/15 hover:text-coral'}
          >
            <IconTrash className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* 펼침 패널: 반복 · 순서 · 메모 · 하위 할 일 */}
      {expanded && (
        <div className="fade-slide border-t border-line px-4 pb-4 pt-3 sm:pl-14 sm:pr-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <label className="flex items-center gap-2 text-[11px] font-semibold text-muted">
              <IconRepeat className="h-3.5 w-3.5 text-aqua/80" />
              반복
              <select
                aria-label="이 할 일의 반복"
                value={todo.repeat}
                onChange={(e) => onUpdate(todo.id, { repeat: e.target.value })}
                className="rounded-lg border border-line bg-ink-2/70 px-2 py-1.5 text-xs font-medium text-mist outline-none transition focus:border-aqua/60 focus:ring-2 focus:ring-aqua/20"
              >
                {REPEATS.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="ml-auto flex items-center gap-1">
              <span className="mr-1 text-[11px] font-semibold text-muted">순서</span>
              <button
                type="button"
                onClick={onMoveUp}
                disabled={!canReorder || isFirst}
                aria-label="위로 이동"
                title={canReorder ? '위로 이동' : '내 순서 정렬에서 이동할 수 있어요'}
                className={
                  'inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-muted ring-1 ring-line transition hover:bg-white/10 hover:text-mist disabled:opacity-30 disabled:hover:bg-white/5 disabled:hover:text-muted'
                }
              >
                <IconArrowUp className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onMoveDown}
                disabled={!canReorder || isLast}
                aria-label="아래로 이동"
                title={canReorder ? '아래로 이동' : '내 순서 정렬에서 이동할 수 있어요'}
                className={
                  'inline-flex h-8 w-8 items-center justify-center rounded-lg bg-white/5 text-muted ring-1 ring-line transition hover:bg-white/10 hover:text-mist disabled:opacity-30 disabled:hover:bg-white/5 disabled:hover:text-muted'
                }
              >
                <IconArrowDown className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* 한 줄 메모 */}
          <label className="mt-3 block">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-muted">
              <IconMemo className="h-3.5 w-3.5 text-aqua/80" />
              메모
            </span>
            <textarea
              aria-label="메모"
              data-testid="memo-input"
              rows={2}
              value={todo.memo}
              onChange={(e) => onUpdate(todo.id, { memo: e.target.value })}
              placeholder="짧은 메모를 남겨보세요…"
              className="mt-1.5 w-full resize-none rounded-xl border border-line bg-ink-2/70 px-3 py-2 text-sm text-mist outline-none transition placeholder:text-muted/60 focus:border-aqua/60 focus:ring-2 focus:ring-aqua/20"
            />
          </label>

          {/* 하위 할 일 */}
          <div className="mt-3">
            <div className="flex items-center justify-between">
              <p className="text-[11px] font-semibold text-muted">하위 할 일</p>
              {subtasks.length > 0 && (
                <span className="text-[11px] tabular-nums text-muted">
                  {doneSub}/{subtasks.length}
                </span>
              )}
            </div>

            {subtasks.length > 0 && (
              <ul className="mt-2 space-y-1.5">
                {subtasks.map((s) => (
                  <li
                    key={s.id}
                    data-testid="subtask-item"
                    className="flex items-center gap-2 rounded-xl bg-white/[0.03] px-2.5 py-1.5 ring-1 ring-line"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSubtask(s.id)}
                      aria-label={`하위 할 일 완료: ${s.text}`}
                      aria-pressed={s.done}
                      className={
                        'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ' +
                        (s.done
                          ? 'border-transparent bg-gradient-to-br from-aqua to-mint text-ink'
                          : 'border-white/25 text-transparent hover:border-aqua hover:bg-aqua/10')
                      }
                    >
                      {s.done && <IconCheck className="check-pop h-3 w-3" />}
                    </button>
                    <span
                      className={
                        'min-w-0 flex-1 break-words text-xs sm:text-sm ' +
                        (s.done ? 'text-muted line-through' : 'text-mist')
                      }
                    >
                      {s.text}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeSubtask(s.id)}
                      aria-label={`하위 할 일 삭제: ${s.text}`}
                      className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-muted transition hover:bg-coral/15 hover:text-coral"
                    >
                      <IconClose className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={addSubtask} className="mt-2 flex gap-2">
              <input
                type="text"
                aria-label="하위 할 일 입력"
                value={subInput}
                onChange={(e) => setSubInput(e.target.value)}
                placeholder="세부 항목을 추가해 보세요"
                className="min-w-0 flex-1 rounded-xl border border-line bg-ink-2/70 px-3 py-2 text-xs text-mist outline-none transition placeholder:text-muted/60 focus:border-aqua/60 focus:ring-2 focus:ring-aqua/20 sm:text-sm"
              />
              <button
                type="submit"
                disabled={!subInput.trim()}
                className="shrink-0 rounded-xl bg-white/8 px-3 py-2 text-xs font-semibold text-mist ring-1 ring-line transition hover:bg-aqua/15 hover:text-aqua hover:ring-aqua/30 disabled:opacity-40 sm:text-sm"
              >
                추가
              </button>
            </form>
          </div>
        </div>
      )}
    </li>
  )
}

export default TodoItem

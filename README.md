# 할 일 아틀리에 (Todo App v2.0)

> 라이브 데모: https://whdhrdus07-beep.github.io/todo-app/

React + Vite + Tailwind CSS로 만든 **다크 아틀리에 패밀리 톤**의 할 일 관리 웹앱입니다.
우선순위·마감일 D-day·태그·서브태스크·메모·반복 루틴·포모도로 집중 타이머·JSON 백업까지 한 화면에서 다룹니다.

## 기능

- **헤더**: 실시간 디지털 시계(오전/오후 · 날짜), 전체 / 진행 중 / 완료 카운터, 진행률 바
- **할 일 추가**: 텍스트 + 우선순위 칩(🔴 높음 / 🟡 보통 / 🟢 낮음) + 마감일 + 태그(프리셋·직접 입력) + 반복(없음 / 매일 / 매주) → Enter 또는 추가 버튼
- **목록**
  - 상태 필터(전체 / 진행 중 / 완료) · 우선순위 필터(토글) · 태그 필터 · 검색(할 일·태그·메모)
  - 정렬(내 순서 / 최신순 / 우선순위순 / 마감일순)
  - 우선순위 배지 클릭 순환(높음 → 보통 → 낮음 → 높음), 완료 체크 애니메이션
  - 인라인 수정(수정 버튼 또는 제목 더블클릭, Enter 저장 / Esc 취소), 삭제, 완료 항목 정리
  - **되돌리기 토스트**: 할 일 삭제 · 완료 항목 정리 후 5초 동안 뜨는 토스트의 `되돌리기`로 복구(복구 내용도 `localStorage`에 즉시 반영)
  - **D-day 배지**: `D-Day` / `D-1` / `D-2` / … / `지남` 자동 계산, 오늘·임박(≤3일)·지남 색상 강조
- **펼침 패널**(카드의 ˅ 버튼)
  - **하위 할 일(서브태스크)**: 추가 · 체크 · 삭제, 진행률(`2/4`) 표시
  - **한 줄 메모** 저장
  - **반복 루틴** 변경 · **순서 이동**(▲/▼, 내 순서 정렬에서)
- **반복 루틴**: 반복 할 일을 완료하면 다음 회차(매일 +1일 / 매주 +7일)가 체크 해제·서브태스크 초기화 상태로 자동 생성
- **집중 타이머**: 25분 집중 / 5분 휴식, 할 일 선택, 시작 · 일시정지 · 초기화
- **JSON 백업 / 복원**: 내보내기(`todo-app-backup-YYYYMMDD.json`) · 가져오기(합치기 / 현재 목록 교체)
- **모바일 대응**: 터치 타깃 36px 이상, 데스크톱·모바일 반응형, 가로 스크롤 없음

## 데이터 저장 (구버전 호환)

브라우저 `localStorage`의 `todo-app:todos` 키에 배열로 저장됩니다.
기존 항목 `{ id, text, completed, createdAt, priority }` 는 그대로 불러오고,
새 필드(`dueDate`, `tag`, `memo`, `subtasks`, `repeat`)는 없으면 기본값(`null`, `''`, `[]`, `'none'`)으로 채웁니다.

```json
{
  "id": "uuid",
  "text": "할 일",
  "completed": false,
  "createdAt": 1766920000000,
  "priority": "high",
  "dueDate": "2026-12-31",
  "tag": "업무",
  "memo": "짧은 메모",
  "subtasks": [{ "id": "uuid", "text": "세부 항목", "done": false }],
  "repeat": "daily"
}
```

## 사용 기술

| 분류 | 기술 |
|------|------|
| 프론트엔드 | React 19 |
| 빌드 도구 | Vite 8 (`base: './'` — GitHub Pages·Capacitor 겸용) |
| 스타일링 | Tailwind CSS v4 |
| 런타임 | Capacitor (Android 빌드 지원, `android/` · `capacitor.config.json` 유지) |

## 실행 방법

```bash
npm install
npm run dev      # 개발 서버
npm run build    # dist/ 빌드
npm run lint     # ESLint
npm run preview  # 빌드 미리보기
```

## 프로젝트 구조

```
todo-app/
├── index.html
├── vite.config.js          # base: './'
├── capacitor.config.json
├── android/                # Capacitor Android 프로젝트
└── src/
    ├── main.jsx            # 진입점
    ├── App.jsx             # 상태 · 헤더 · 입력 · 필터/정렬 · 백업/복원
    ├── Clock.jsx           # 헤더용 다크 디지털 시계
    ├── FocusTimer.jsx      # 25분/5분 집중 타이머
    ├── TodoItem.jsx        # 할 일 카드(뱃지 · 펼침 패널 · 서브태스크 · 메모)
    ├── todoUtils.js        # 상수 · 정규화 · D-day · 정렬 도우미
    ├── icons.jsx           # 인라인 SVG 아이콘
    └── index.css           # Tailwind 테마 · 애니메이션
```

## 배포

- `main` 브랜치: 소스
- `gh-pages` 브랜치: `dist/` 빌드 산출물 (GitHub Pages)
- 라이브: https://whdhrdus07-beep.github.io/todo-app/

## License

MIT

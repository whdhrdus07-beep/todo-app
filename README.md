# 📝 할 일 관리 (Todo App)

[![Deploy](https://img.shields.io/badge/Vercel-배포-000000?logo=vercel&logoColor=white)](https://todo-app-hawni.vercel.app)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](#license)
[![Bundle](https://img.shields.io/badge/gzip-~68_kB-success)](#성능--번들-사이즈)

> **🚀 라이브 데모**: <https://todo-app-hawni.vercel.app>

React + Vite + Tailwind CSS로 만든 깔끔하고 모바일 친화적인 할 일 관리 웹앱입니다.
추가·완료·수정·삭제, 우선순위, 실시간 시계, 필터까지 한 화면에서 빠른 조작으로 처리할 수 있습니다.
모든 데이터는 브라우저의 `localStorage`에 저장되어 새로고침해도 사라지지 않습니다.

<!-- 데모 이미지/GIF가 준비되면 아래 주석을 풀어 사용하세요 -->
<!-- ![데모 GIF](docs/demo.gif) -->

## ✨ 기능

- ➕ **할 일 추가** — 입력창에 텍스트를 적고 `추가` 버튼(또는 `Enter`)을 누르면 목록 맨 위에 추가됩니다.
- ✅ **완료 체크** — 항목 왼쪽의 원형 체크박스를 눌러 완료/미완료를 토글합니다. 완료한 항목은 취소선으로 표시됩니다.
- ✏️ **항목 수정** — 할 일 텍스트를 **더블 클릭**하면 수정 모드로 전환됩니다. `Enter` 또는 다른 곳을 클릭하면 저장, `Esc`로 취소합니다.
- 🔴🟡🟢 **우선순위** — 새 할 일을 추가할 때 우선순위(🔴 높음 / 🟡 보통 / 🟢 낮음)를 선택할 수 있습니다. 목록에는 색상 Badge로 한눈에 보이며 각 항목 데이터에 함께 저장됩니다. 이전 버전에서 만든 항목(`priority` 없음)은 자동으로 "보통"으로 처리됩니다.
- 🔄 **우선순위 순환 변경** — 목록의 **Badge를 클릭**하면 `🔴 높음 → 🟡 보통 → 🟢 낮음 → 🔴 높음` 순으로 한 번의 클릭만으로 변경됩니다. 드롭다운을 열 필요 없이 빠르게 우선순위를 조정할 수 있으며, 변경 즉시 `localStorage`에 저장됩니다.
- 🕒 **생성 시각 기록** — 새 할 일을 추가할 때 생성 시간(`createdAt`)을 함께 저장하고, 텍스트 아래에 보기 좋게 표시합니다. 1시간 이내는 `방금 전`/`N분 전`, 24시간 이내는 `N시간 전`, 그 이후는 `8월 1일 19:31` 형태로 보입니다.
- 🗑️ **삭제** — 항목 오른쪽의 휴지통 아이콘으로 개별 삭제할 수 있습니다.
- 🧹 **완료된 항목 일괄 삭제** — 하단의 "완료된 항목 삭제" 버튼으로 완료 항목을 한 번에 지웁니다.
- 🔎 **필터** — `전체 / 진행 중 / 완료` 탭으로 목록을 걸러 볼 수 있습니다.
- 💾 **로컬 저장** — `localStorage`에 자동 저장되어 페이지를 닫았다 열어도 상태가 유지됩니다.
- 📱 **모바일 반응형** — 화면 크기에 맞춰 레이아웃이 자동 조정됩니다.
- ⏰ **실시간 디지털 시계** — 화면 하단 중앙에 초 단위로 갱신되는 시계가 표시됩니다. **12시간제(오전/오후)** `오전/오후 HH:MM:SS`와 날짜/요일이 보이며, `setInterval`로 1초마다 업데이트됩니다. 컴포넌트가 언마운트될 때 `clearInterval`로 정리하여 메모리 누수를 방지합니다.

## ⌨️ 키보드 조작

| 조작 | 동작 |
|------|------|
| `Enter` | 할 일 **추가** / 수정 **확정** |
| **더블 클릭** | 항목 **수정 모드** 진입 |
| `Esc` | 수정 **취소** |
| **Badge 클릭** | 우선순위 **순환 변경** (🔴→🟡→🟢→🔴) |
| 다른 곳 클릭 | 수정 **저장**(blur) |

## 🛠️ 사용 기술

- **React 19** — 함수형 컴포넌트 + Hooks
- **Vite 8** — 빌드 도구 및 개발 서버(HMR)
- **Tailwind CSS v4** — `@tailwindcss/vite` 플러그인 기반 스타일링

## 📦 설치 및 실행

> Node.js 18 이상이 설치되어 있어야 합니다.

### 1) 패키지 설치

```bash
npm install
```

### 2) 개발 서버 실행

```bash
npm run dev
```

기본적으로 `http://localhost:5173` 에서 실행됩니다. 터미널에 안내된 주소를 브라우저로 열면 됩니다.
소스를 수정하면 저장 시 자동으로 화면이 새로고침됩니다(HMR).

### 3) 프로덕션 빌드

```bash
npm run build
```

최적화된 결과물이 `dist/` 폴더에 생성됩니다.

### 4) 빌드 결과 미리보기

```bash
npm run preview
```

빌드된 결과물을 로컬에서 확인할 수 있습니다.

### 5) 린트 검사

```bash
npm run lint
```

## 📁 프로젝트 구조

```
todo-app/
├─ index.html          # HTML 진입점
├─ vite.config.js      # Vite + Tailwind 플러그인 설정
├─ package.json
└─ src/
   ├─ main.jsx         # React 앱 진입점
   ├─ App.jsx          # 할 일 관리 앱 메인 컴포넌트
   ├─ Clock.jsx        # 실시간 디지털 시계 컴포넌트 (1초 갱신)
   └─ index.css        # Tailwind CSS 임포트
```

## 🏗️ 아키텍처 노트

- **단일 컴포넌트 구조** — 현재 `App.jsx`가 상태·로직·UI를 모두 보유하고 있습니다. 규모가 커지면 `TodoItem`·`TodoForm`·`FilterTabs` 컴포넌트와 `useTodos` 커스텀 훅으로 분리할 계획입니다.
- **독립 시계** — `Clock`만 별도 파일로 분리해 자체 상태·effect를 캡슐화했습니다. `setInterval` 정리(cleanup)를 컴포넌트 안에 가두어 메모리 누수를 방지합니다.
- **파생 상태 최적화** — 필터링된 목록은 `useMemo`로 메모이제이션하고, 저장은 `useEffect`의 `todos` 의존성으로 자동 동기화합니다.
- **구버전 데이터 호환** — `loadTodos()`에서 `createdAt`/`priority`가 없는 항목을 정규화해 기존 localStorage 데이터가 깨지지 않습니다.
- **접근성** — 체크박스·삭제·배지 등 주요 조작 요소에 `aria-label`/`title`을 부여했습니다.

## 💡 데이터 저장 안내

- 할 일 데이터는 `localStorage`의 `todo-app:todos` 키에 JSON 배열 형태로 저장됩니다.
- 각 항목은 `{ id, text, completed, createdAt, priority }` 구조이며, `createdAt`은 생성 시각(timestamp), `priority`는 `'high' | 'medium' | 'low'` 중 하나입니다.
- 이전 버전에서 만든 항목(`createdAt` 또는 `priority`가 없는 항목)도 그대로 표시됩니다 — 생성 시각/우선순위가 없으면 각각 표시 생략·"보통"으로 자동 처리될 뿐 오류는 발생하지 않습니다.
- 서버로 전송되지 않으며, 브라우저/기기별로 개별 저장됩니다.

## 성능 / 번들 사이즈

프로덕션 빌드 기준(gzip 압축):

| 항목 | 크기(gzip) |
|------|-----------|
| JS | ~63 kB |
| CSS | ~5 kB |
| HTML | ~0.3 kB |

> 가벼운 번들로 빠른 초기 로딩을 유지합니다. Tailwind v4는 사용한 유틸리티 클래스만 생성해 번들을 최소화합니다.

## 🗺️ 개선 로드맵 (Roadmap)

- [ ] 드래그 앤 드롭으로 순서 변경
- [ ] 마감일 설정 및 알림
- [ ] 다크 모드 지원
- [ ] 클라우드 동기화(계정 기반)
- [ ] 컴포넌트/커스텀 훅 분리(`TodoItem`, `useTodos`)
- [ ] 완료율 통계 차트

## License

MIT © 2026

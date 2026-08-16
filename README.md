# Todo App

> 라이브 데모: https://todo-app-hawni.vercel.app

React + Vite + Tailwind CSS로 만든 할 일 관리 웹앱입니다.
우선순위 지정, 실시간 시계, 필터링, 로컬 저장을 한 화면에서 제공합니다.

## 기능

- 할 일 추가·완료·수정·삭제
- 우선순위 관리 (높음 / 보통 / 낮음) —Badge 클릭으로 순환 변경
- 필터 (전체 / 진행 중 / 완료)
- 생성 시간 기록 및 상대적 표시 (방금 전, N분 전, N시간 전 등)
- 실시간 디지털 시계 (12시간제, 초 단위 갱신)
- localStorage 기반 자동 저장

## 사용 기술

| 분류 | 기술 |
|------|------|
| 프론트엔드 | React 19 |
| 빌드 도구 | Vite 8 |
| 스타일링 | Tailwind CSS v4 |
| 런타임 | Capacitor (Android 빌드 지원) |

## 실행 방법

```bash
npm install
npm run dev
```

기본 주소: http://localhost:5173

프로덕션 빌드:

```bash
npm run build
npm run preview
```

## 프로젝트 구조

```
todo-app/
├── index.html
├── vite.config.js
├── capacitor.config.json
└── src/
    ├── main.jsx          # 진입점
    ├── App.jsx           # 할 일 관리 (상태, CRUD, 필터, localStorage)
    ├── Clock.jsx         # 실시간 디지털 시계 컴포넌트
    └── index.css         # Tailwind CSS
```

## 구현 특징

- `useMemo`로 필터링 결과 메모이제이션
- `useEffect`로 todos 변경 시 localStorage 자동 동기화
- `crypto.randomUUID()`으로 고유 ID 생성
- 구버전 데이터(priority, createdAt 누락) 자동 정규화로 호환성 유지
- 시계 컴포넌트의 `setInterval` cleanup으로 메모리 누수 방지

## 데이터 저장

브라우저 `localStorage`의 `todo-app:todos` 키에 저장됩니다.
각 항목은 `{ id, text, completed, createdAt, priority }` 구조입니다.
서버로 전송되지 않으며 브라우저별로 개별 저장됩니다.

## License

MIT
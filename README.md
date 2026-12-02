# todolist_sqlite_vibe — 개발자 가이드

같은 요구사항 **"심플메모(simplememo) — SQLite 기반 한줄 메모장"** 을 여러 AI IDE / 플랫폼으로 구현해 비교하는 바이브 코딩 실습 저장소입니다.
각 하위 폴더는 서로 독립된 프로젝트이며, 폴더마다 원본 요구사항 문서 `simplememo.md` 가 있습니다.

---

## 1. 저장소 구조

```
todolist_sqlite_vibe/
├── .gitignore                         # Gradle / Kotlin / Node / IDE 공통 무시 규칙
├── antigravity_ide_android/           # [Antigravity IDE] Android 네이티브 앱
│   ├── simplememo.md                  # 요구사항(프롬프트) 문서
│   └── gemini38fresh/                 # Kotlin + SQLiteOpenHelper 프로젝트
├── antigravity_ide_react_webapp/      # [Antigravity IDE] React 웹앱
│   ├── simplememo.md
│   └── gemini38fresh/                 # React(Vite) + Express + node:sqlite 프로젝트
└── cursor_react_webapp/               # [Cursor] React 웹앱 — 요구사항 문서만 있음(미구현)
    └── simplememo.md
```

| 폴더 | 도구 / 모델 | 플랫폼 | 스택 | 상태 |
|---|---|---|---|---|
| [antigravity_ide_android/gemini38fresh](antigravity_ide_android/gemini38fresh/) | Antigravity (Gemini) | Android | Kotlin, SQLiteOpenHelper, ViewBinding, Material 3 | 구현 완료 |
| [antigravity_ide_react_webapp/gemini38fresh](antigravity_ide_react_webapp/gemini38fresh/) | Antigravity (Gemini) | Web | React 19, Vite 8, Express 5, `node:sqlite` | 구현 완료 |
| [cursor_react_webapp](cursor_react_webapp/) | Cursor | Web | React + SQLite (예정) | 요구사항만 존재 |

> 폴더 이름 규칙: `<사용한 IDE>_<플랫폼>/<모델·세션명>/`. 새 구현을 추가할 때도 같은 규칙을 따르세요.

---

## 2. 공통 요구사항 (simplememo.md 요약)

- 한줄 메모 **등록**
- **목록**에서 메모를 선택하면 **상세 페이지**로 이동
- 상세 페이지 하단에 **목록 / 수정 / 삭제** 버튼
  - 목록: 목록 페이지로 이동
  - 수정: (웹) 수정 페이지로 전환 후 저장·취소 / (Android) 상세 화면에서 바로 편집 후 저장
  - 삭제: 확인 후 삭제하고 목록으로 이동
- 데이터는 **SQLite** 에 저장
- Android 패키지(namespace): `kr.co.tkinfo.simplememo`

### 공통 데이터 모델

두 구현 모두 `memos` 테이블 하나를 사용합니다. PK 컬럼명만 다릅니다.

| 컬럼 | Android | Web | 설명 |
|---|---|---|---|
| PK | `_id` | `id` | INTEGER AUTOINCREMENT |
| `content` | TEXT NOT NULL | TEXT NOT NULL | 메모 본문 (앞뒤 공백 trim 후 저장) |
| `created_at` | TEXT | DATETIME | `yyyy-MM-dd HH:mm:ss` (로컬 시간) |
| `updated_at` | TEXT | DATETIME | 수정 시 갱신 |

목록 정렬은 두 구현 모두 **`id DESC`(최신 등록순)** 입니다. 수정해도 순서는 바뀌지 않습니다.

---

## 3. Android 앱 — `antigravity_ide_android/gemini38fresh`

### 3.1 환경

| 항목 | 값 |
|---|---|
| Gradle / AGP / Kotlin | Gradle 8.9 (wrapper), AGP 8.5.2, Kotlin 1.9.24 |
| JDK | 17 이상 |
| SDK | compileSdk / targetSdk 34, minSdk 24 (Android 7.0) |
| 빌드 기능 | ViewBinding 사용 (Compose 미사용) |
| 주요 의존성 | core-ktx, appcompat, material 1.12, constraintlayout, recyclerview, cardview |

### 3.2 빌드·실행

Android Studio에서 `antigravity_ide_android/gemini38fresh` 폴더를 **프로젝트 루트로** 여세요 (저장소 루트가 아님).

```bash
cd antigravity_ide_android/gemini38fresh

./gradlew assembleDebug          # APK: app/build/outputs/apk/debug/app-debug.apk
./gradlew testDebugUnitTest      # JVM 단위 테스트
./gradlew installDebug           # 연결된 기기/에뮬레이터에 설치
```

Windows PowerShell 에서는 `.\gradlew.bat assembleDebug` 를 사용합니다.
`local.properties`(SDK 경로)는 `.gitignore` 대상이므로 Android Studio 가 처음 열 때 자동 생성합니다.

### 3.3 코드 구조

```
app/src/main/java/kr/co/tkinfo/simplememo/
├── data/
│   ├── Memo.kt            # data class (Serializable): id, content, createdAt, updatedAt
│   └── MemoDbHelper.kt    # SQLiteOpenHelper — DB명 simplememo.db, 버전 1, CRUD 메서드
└── ui/
    ├── MainActivity.kt    # 런처. 입력 카드(등록) + RecyclerView 목록 + 빈 화면 + 개수 뱃지
    ├── DetailActivity.kt  # 상세: 내용 편집, 수정/삭제/목록 버튼, 삭제 확인 다이얼로그
    └── MemoAdapter.kt     # RecyclerView.Adapter (클릭 콜백 람다)
app/src/main/res/          # layout(activity_main, activity_detail, item_memo), drawable 아이콘, strings/colors/themes
app/src/test/.../MemoModelTest.kt   # Memo 모델 단위 테스트
```

### 3.4 동작 흐름

```
MainActivity ──(Intent: EXTRA_MEMO_ID)──▶ DetailActivity
     ▲                                        │ 수정 → updateMemo() → finish()
     │                                        │ 삭제 → 확인 다이얼로그 → deleteMemo() → finish()
     └──────── onResume() 에서 loadMemos() ◀───┘ 목록 / 뒤로가기 → finish()
```

- 화면 간에는 **메모 ID만** 전달하고, `DetailActivity` 가 DB에서 다시 조회합니다.
- 목록 갱신은 `MainActivity.onResume()` 에서 전체 재조회로 처리합니다 (별도 결과 콜백 없음).
- DB 접근은 메인 스레드에서 동기로 수행합니다 (데이터가 작은 실습용 앱 전제).

### 3.5 `MemoDbHelper` API

| 메서드 | 반환 | 비고 |
|---|---|---|
| `insertMemo(content)` | 새 row id (실패 시 -1) | created/updated 를 현재 시각으로 설정 |
| `getAllMemos()` | `List<Memo>` | `ORDER BY _id DESC` |
| `getMemoById(id)` | `Memo?` | |
| `updateMemo(id, newContent)` | 영향 행 수 | `updated_at` 갱신 |
| `deleteMemo(id)` | 영향 행 수 | |

> ⚠️ `onUpgrade()` 는 테이블을 **DROP 후 재생성**합니다. `DATABASE_VERSION` 을 올리면 기존 데이터가 모두 삭제되므로, 스키마 변경 시 `ALTER TABLE` 기반 마이그레이션으로 바꾸세요.

---

## 4. React 웹앱 — `antigravity_ide_react_webapp/gemini38fresh`

### 4.1 환경

| 항목 | 값 |
|---|---|
| Node.js | **22.13 이상 권장** — 서버가 내장 모듈 `node:sqlite`(`DatabaseSync`)를 사용하며, Vite 8 도 최신 Node 를 요구 |
| 프론트엔드 | React 19, Vite 8 (`@vitejs/plugin-react`), lucide-react 아이콘, 순수 CSS |
| 백엔드 | Express 5 + cors, `node:sqlite` (별도 네이티브 모듈 설치 불필요) |
| 린터 | oxlint (`.oxlintrc.json`) |

### 4.2 실행

```bash
cd antigravity_ide_react_webapp/gemini38fresh
npm install

npm run dev          # API 서버(3001) + Vite(5173) 동시 실행 (concurrently)
# 브라우저: http://localhost:5173
```

| 스크립트 | 설명 |
|---|---|
| `npm run dev` | `node server.js` + `vite` 동시 실행 |
| `npm run dev:server` | API 서버만 실행 (포트 `PORT` 환경변수, 기본 3001) |
| `npm run dev:client` | Vite 개발 서버만 실행 (5173) |
| `npm run build` | `dist/` 로 프로덕션 빌드 |
| `npm start` | `node server.js` — `dist/` 가 있으면 정적 파일까지 함께 서빙 (단일 포트 배포) |
| `npm run lint` | oxlint 실행 |

프로덕션 형태로 확인하려면 `npm run build && npm start` 후 `http://localhost:3001` 에 접속합니다.

### 4.3 아키텍처

```
브라우저 (React, :5173)
   │  fetch('/api/memos...')        ← src/api.js
   ▼
Vite dev proxy  (/api → http://localhost:3001)   ← vite.config.js
   ▼
Express 서버 server.js (:3001)
   ▼
simplememo.db  (server.js 와 같은 폴더, 없으면 자동 생성 + 환영 메모 3건 시드)
```

### 4.4 REST API

모든 응답은 `{ success: boolean, data?: ..., error?: string }` 형태입니다.

| Method | Path | Body | 성공 | 실패 |
|---|---|---|---|---|
| GET | `/api/memos` | – | 200 `data: Memo[]` (id DESC) | 500 |
| GET | `/api/memos/:id` | – | 200 `data: Memo` | 404, 500 |
| POST | `/api/memos` | `{ "content": "..." }` | 201 `data: Memo` | 400(빈 내용), 500 |
| PUT | `/api/memos/:id` | `{ "content": "..." }` | 200 `data: Memo` | 400, 404, 500 |
| DELETE | `/api/memos/:id` | – | 200 `message` | 404, 500 |

```bash
curl http://localhost:3001/api/memos
curl -X POST http://localhost:3001/api/memos -H "Content-Type: application/json" -d '{"content":"테스트"}'
```

### 4.5 프론트엔드 구조

```
src/
├── main.jsx               # 엔트리 (StrictMode)
├── App.jsx                # 전역 상태 + 화면 전환(view: 'list' | 'detail' | 'edit')
├── api.js                 # memoApi: getAll / getById / create / update / delete
├── App.css, index.css     # 스타일 및 라이트/다크 테마 변수
└── components/
    ├── Header.jsx         # 로고, DB 연결 상태 뱃지, 전체 개수, 테마 토글
    ├── MemoList.jsx       # 등록 폼(최대 150자) + 검색 + 목록
    ├── MemoDetail.jsx     # 상세 + 목록/수정/삭제 버튼
    ├── MemoEdit.jsx       # 수정 폼 (저장 / 취소)
    ├── DeleteModal.jsx    # 삭제 확인 모달 (ESC 로 닫기)
    └── Toast.jsx          # 알림 토스트 (3.2초 자동 닫힘)
```

- **라우터 라이브러리 없이** `App.jsx` 의 `view` 상태로 화면을 전환합니다. URL 은 바뀌지 않습니다.
- 메모 목록은 앱 시작 시 한 번 조회하고, 이후 등록/수정/삭제는 API 응답으로 로컬 `memos` 상태를 직접 갱신합니다.
- 테마는 `localStorage('simplememo_theme')` 에 저장되며, 없으면 OS 설정(`prefers-color-scheme`)을 따릅니다.
- 목록 조회 실패 시 Header 의 DB 뱃지가 "연결 확인중" 으로 바뀌고 에러 토스트가 뜹니다 → API 서버가 떠 있는지 확인하세요.

---

## 5. 개발 시 참고 사항

- **각 프로젝트 폴더에서 명령을 실행**하세요. 저장소 루트에는 빌드 설정이 없습니다.
- 루트 `.gitignore` 가 `node_modules/`, `dist/`, `build/`, `.gradle/`, `.idea/`, `.env*`, `local.properties`, `.vite/` 등을 공통으로 제외합니다.
- SQLite DB 파일(`*.db`, `*.sqlite`, `*.sqlite3` 및 `-journal`/`-wal`/`-shm`)은 **커밋하지 않습니다.** 웹앱의 `simplememo.db` 는 서버 첫 실행 시 자동 생성·시드되므로 저장소에 둘 필요가 없습니다.
- 웹 서버에는 인증·CORS 제한이 없습니다(`cors()` 전체 허용). 로컬 실습 용도로만 사용하세요.
- 테스트: Android 는 `MemoModelTest`(모델 단위 테스트)만 있고, 웹앱에는 자동화 테스트가 없습니다.

### 새 구현 추가하기 (예: `cursor_react_webapp`)

1. `<IDE>_<플랫폼>/<세션명>/` 폴더를 만들고 같은 폴더의 `simplememo.md` 를 프롬프트로 사용합니다.
2. 비교가 쉽도록 `memos` 테이블 스키마와 2장의 기능 요구사항을 맞춥니다.
3. 해당 프로젝트 폴더에 실행 방법을 담은 `README.md` 를 두고, 이 문서의 1장 표에 행을 추가합니다.

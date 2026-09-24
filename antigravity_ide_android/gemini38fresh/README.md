# 심플메모 (simplememo) - Android Native App

한 줄로 간편하게 일상을 기록하고 관리할 수 있는 안드로이드 네이티브 한줄메모장 애플리케이션입니다.

---

## 📌 프로젝트 정보
- **프로젝트명**: `simplememo`
- **패키지/네임스페이스**: `kr.co.tkinfo.simplememo`
- **개발 언어 & 스택**: Android (Kotlin) + SQLite (`SQLiteOpenHelper`) + Material Design 3
- **지원 SDK**: minSdk 24 (Android 7.0+) ~ targetSdk 34 (Android 14)

---

## ✨ 핵심 기능 명세

1. **한줄메모장 목록 화면 (`MainActivity`)**
   - 상단 앱바 타이틀 및 전체 메모 개수 표시 뱃지 제공
   - 최신 등록/수정 순으로 정렬된 한줄메모 목록 표시 (`RecyclerView`)
   - 카드뷰 기반 모던한 UI 디자인 (코너 라운딩, 그림자, 클릭 터치 효과)
   - 등록된 메모가 없을 경우 친절한 빈 상태 안내 화면 (Empty View)
   - 상세페이지에서 수정 또는 삭제 후 복귀 시 목록 자동 갱신 (`onResume`)

2. **한줄메모 등록 기능**
   - 상단 입력 카드에서 단일 행 한줄 메모 입력 (`EditText`)
   - "등록" 버튼 클릭 및 소프트 키보드의 "완료(Done)" 액션으로 즉시 등록
   - 빈 문자열 유효성 검사 및 성공 토스트 피드백 제공

3. **메모 상세 페이지 (`DetailActivity`)**
   - 목록에서 원하는 메모를 탭하면 상세 페이지로 전환 (`Intent` 데이터 전달)
   - 상단 뒤로가기 버튼(Up Button) 제공
   - 메모 최초 작성일시 및 최근 수정일시 안내 레이블
   - 메모 본문 편집 가능한 멀티라인 텍스트 영역 제공

4. **상세 페이지 하단 액션 버튼 바**
   - **수정 버튼**: 수정한 내용을 SQLite DB에 반영하고 목록으로 복귀
   - **삭제 버튼**: 실수 방지를 위한 삭제 확인 팝업 다이얼로그(`MaterialAlertDialogBuilder`) 표시 후 안전하게 삭제 및 목록으로 복귀
   - **목록 버튼**: 내용 변경 없이 바로 목록 화면으로 돌아가는 버튼 제공

---

## 🏗️ 아키텍처 및 패키지 구조

```
kr.co.tkinfo.simplememo
├── data/
│   ├── Memo.kt              # 메모 데이터 모델 (id, content, createdAt, updatedAt)
│   └── MemoDbHelper.kt      # SQLiteOpenHelper 기반 로컬 DB 매니저 (CRUD 지원)
└── ui/
    ├── MainActivity.kt      # 메인 목록 및 메모 등록 액티비티
    ├── DetailActivity.kt    # 메모 상세 보기, 수정, 삭제, 목록 복귀 액티비티
    └── MemoAdapter.kt       # RecyclerView 목록 렌더링 어댑터
```

### SQLite 데이터베이스 스키마 (`simplememo.db`)
```sql
CREATE TABLE memos (
    _id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);
```

---

## 🚀 빌드 및 실행 방법

### 요구 사항
- Android Studio Iguana 이상 권장
- JDK 17 이상 (JDK 21 지원)
- Android SDK Platform 34

### 빌드 명령어 (터미널)
```bash
# Debug APK 빌드 및 단위 테스트 실행
./gradlew assembleDebug testDebugUnitTest
```

생성된 APK 위치:
`app/build/outputs/apk/debug/app-debug.apk`

---
Status: FINAL
Owner: Builder Planner
Inputs: docs/MVP_SPEC.md (REQ-001~REQ-012), docs/researcher/RESEARCH_REPORT.md, docs/PROJECT_CONTEXT.md, docs/DECISION_LOG.md (DEC-001, DEC-002), CLAUDE.md §2/§2.1
Last Updated: 2026-07-23
Related Decisions/Requirements: REQ-001~REQ-012, DEC-001(읽기 전용), DEC-002(file://+서버), Q-001/Q-002/Q-003/Q-004
---

# INDEX_HTML_ARCHITECTURE — 단일 index.html 내부 구조

> 최종 제품인 **standalone `index.html` 하나**의 내부 아키텍처를 정의한다. 실제 코드는 담지 않는다(Codex Desktop이 구현). **공유 표면(state 필드·CSS 변수·selector·섹션 앵커)은 골격 단계에서 동결**되며, 이후 기능 worktree는 spine을 수정하지 않고 자기 앵커 블록만 채운다.

**확정 결정 반영:**
- **DEC-001 상세 패널 읽기 전용** — 상세는 표시 전용. 편집 컨트롤(`#edit-*`)·`updateField`·편집 이벤트·요청 저장경로는 **제거**. 요청 배열은 정적 mock read-only.
- **DEC-002 실행환경 file://+로컬서버 둘 다** — `probePersistence` + try/catch 폴백 + `persistenceAvailable` 플래그 유지.
- **localStorage 저장 대상 = 필터 선택 상태만** (Product Specifier 최종 판단 대기). 요청 데이터는 저장하지 않는다(편집이 없어 저장할 사용자 변경분이 없음).

Researcher [RECOMMENDATION] 채택: 우측 고정 패널(CSS Grid 2열) + 라이브러리 0개 + `<aside>`(dialog 미사용).

---

## 1. 전체 파일 골격 트리

```text
index.html
├─ <head>
│  ├─ <meta charset> · <meta viewport>
│  ├─ <title>요청 트리아지 보드</title>
│  └─ <style>  ← 임베드, 섹션 앵커로 분할 (§4)
│       /* ==== STYLE: TOKENS ==== */    CSS custom properties (골격, 동결)
│       /* ==== STYLE: RESET ==== */     최소 reset (골격)
│       /* ==== STYLE: LAYOUT ==== */    #app-root grid 2열 (골격)
│       /* ==== STYLE: TOOLBAR ==== */   wt-ui
│       /* ==== STYLE: LIST ==== */      wt-ui
│       /* ==== STYLE: DETAIL ==== */    wt-ui
│       /* ==== STYLE: STATE-MSG ==== */ wt-ui (빈/미선택/저장안내)
│       /* ==== STYLE: RESPONSIVE ==== */ wt-ui (@media)
├─ <body>
│  ├─ <div id="app-root">                       골격 (동결)
│  │  ├─ <header id="toolbar"> …               <!-- ==== SECTION: TOOLBAR ==== -->
│  │  ├─ <main id="list-region"> …             <!-- ==== SECTION: LIST ==== -->
│  │  └─ <aside id="detail-panel"> …           <!-- ==== SECTION: DETAIL ==== -->
│  └─ <script>  ← 임베드, 섹션 앵커로 분할 (§5)
│       // ==== JS: MOCK ====        초기 mock 배열 (골격, 동결, read-only)
│       // ==== JS: STATE ====       state 객체 + STORAGE_KEY (골격, 동결)
│       // ==== JS: DOM-REFS ====    querySelector 캐시 (골격, 동결)
│       // ==== JS: SELECTORS ====   getSortedFilteredRequests 등 순수 함수 (골격)
│       // ==== JS: RENDER ====      render 디스패치 + renderList/renderDetail/renderToolbar
│       // ==== JS: EVENTS ====      selectRequest / applyFilter
│       // ==== JS: PERSIST ====     probePersistence / loadState / saveState (필터 상태만)
│       // ==== JS: INIT ====        초기화 순서 (골격)
```

- `<head><style>` 1개, `<body>` 끝 `<script>` 1개. 외부 파일·CDN·프레임워크 없음.
- **골격(동결)** 앵커는 App Shell 선행 Task(TASK-001)가 만들고 이후 아무도 수정하지 않는다.
- **소유 정리(3 worktree):** 모든 CSS·모든 render 함수·상태 메시지 토글 = **wt-ui**. 이벤트·persistence·init 바인딩 = **wt-interaction**. 테스트 자산 = **wt-tests**.

---

## 2. 공유 표면 (골격에서 동결 — 이후 수정 금지)

### 2.1 state 객체 스키마

```text
state = {
  requests: RequestItem[],   // 정적 mock read-only (편집 없음, DEC-001)
  selectedId: string | null, // 현재 선택된 요청 id, 없으면 null
  filter: "ALL"|"P0"|"P1"|"P2", // 현재 우선순위 필터, 초기 "ALL"
  persistenceAvailable: boolean // localStorage 사용 가능 여부(probe 결과, DEC-002)
}
```

RequestItem 필드(=MVP_SPEC §3, 중첩 없음, 모두 read-only 표시):

| 필드 | 타입 | 값 |
|---|---|---|
| `id` | string | `"req-1"` … 고유·불변 |
| `title` | string | 요청 제목 |
| `priority` | enum | `"P0"｜"P1"｜"P2"` |
| `needsReview` | enum | `"필요"｜"불필요"` (Q-002 임시: 2단계) |
| `assignee` | string | 담당자명, 빈 문자열이면 "미배정" 표시 |
| `nextAction` | enum | `"리뷰 대기"｜"수정 요청"｜"머지 대기"｜"완료"` (DEC-005: 4개 고정값, 표시 전용) |
| `type` | enum | `"리뷰"｜"이슈"` |

**초기 mock 최소 6건** — P0/P1/P2 각 ≥1, needsReview 필요/불필요 혼합, assignee 배정/미배정 혼합, type 리뷰/이슈 혼합.

### 2.2 localStorage 저장 대상 (축소)

- 저장 키(`STORAGE_KEY`) 1개에 **필터 선택 상태만** 저장: `{ filter: "ALL"|"P0"|"P1"|"P2" }`. (Product Specifier 최종 판단 대기 — "필터도 저장 안 함"으로 결정되면 `saveState`/`loadState`는 no-op, persistence는 `probePersistence`+안내 배너만 남는다. 어느 쪽이든 worktree 구조 동일.)
- **요청 데이터는 저장하지 않는다** — 편집이 없어(DEC-001) 사용자 변경분이 없음. 요청은 항상 `MOCK_REQUESTS`에서 로드.

### 2.3 상태별 값

| 상태 | selectedId | filter | 화면 |
|---|---|---|---|
| 초기(REQ-001) | null | 복원값 또는 "ALL" | 목록 렌더, 상세 미선택 안내 |
| 선택(REQ-004) | 선택 id | 유지 | 활성 row + 상세 read-only 표시 |
| 빈-필터/데이터(REQ-006) | null 또는 유지 | 특정 P | 목록에 "표시할 요청이 없습니다" |
| 미선택(REQ-007) | null | 유지 | 상세 "왼쪽 목록에서 요청을 선택하세요" |
| 오류/손상(REQ-008) | null | "ALL" | 정상 초기 화면 + (persistenceAvailable=false 시) 저장안내 배너 |

- 필터로 현재 선택 항목이 사라지면 `selectedId=null`(MVP_SPEC §5.4).

---

## 3. DOM 영역 · selector (골격에서 확정 — Tester가 이걸로 검증)

| selector | 요소 | 소유 worktree | 표시/숨김 조건 |
|---|---|---|---|
| `#app-root` | 최상위 grid 컨테이너 | 골격 | 항상 |
| `#toolbar` | 상단 툴바 | 골격(뼈대) | 항상 |
| `#app-title` | 제목 텍스트 | 골격 | 항상, 텍스트 "요청 트리아지 보드" |
| `#filter-select` | 우선순위 필터 (`<select>`) | 골격(요소)/wt-ui(값 반영)/wt-interaction(이벤트) | 항상, 옵션 전체/P0/P1/P2 |
| `#list-region` | 목록 영역 컨테이너 | 골격 | 항상 |
| `#app-list` | 요청 목록 (`<ul role="list">`) | wt-ui | 항상 존재(비어도 컨테이너 유지) |
| `.list-item` | 목록 row (`<li>`), `data-id`, `tabindex="0"`, `role="option"` | wt-ui | 필터 통과 항목마다 |
| `.list-item[aria-selected]` | row 활성 상태(항상 "true"/"false" 명시) | wt-ui/wt-interaction | selectedId 일치=`"true"`, 그 외=`"false"` (속성 제거 금지) |
| `.badge-priority` | 우선순위 뱃지(텍스트 "P0" 등 포함) | wt-ui | row마다 |
| `.badge-type` | type 뱃지 | wt-ui | row마다 |
| `.review-flag` | 리뷰 필요 표식 | wt-ui | needsReview="필요"일 때 |
| `#list-empty` | 목록 빈 상태 문구 | wt-ui | 필터결과 0건일 때만 표시(`hidden` 속성 토글) |
| `#detail-panel` | 우측 상세 패널(`<aside>`) | 골격 | 항상 존재 |
| `#detail-empty` | 미선택 안내 | wt-ui | selectedId=null일 때 표시(`hidden` 속성 토글) |
| `#detail-content` | 상세 필드 컨테이너(read-only) | wt-ui | selectedId≠null일 때 표시(`hidden` 속성 토글) |
| `#detail-title` | 상세 제목 표시 | wt-ui | 선택 시 |
| `#detail-priority` | 우선순위 표시(텍스트) | wt-ui | 선택 시 |
| `#detail-review` | 리뷰필요 표시(텍스트) | wt-ui | 선택 시 |
| `#detail-assignee` | 담당 표시(텍스트, 없으면 "미배정") | wt-ui | 선택 시 |
| `#detail-nextaction` | 다음액션 표시(텍스트) | wt-ui | 선택 시 |
| `#detail-type` | type 표시(텍스트) | wt-ui | 선택 시 |
| `#persistence-notice` | 저장 불가 안내 배너 | wt-ui(표시)/wt-interaction(probe로 플래그 설정) | persistenceAvailable=false일 때만(`hidden` 속성 토글) |

- selector 이름은 **골격에서 확정·동결**. 기능 worktree가 이름을 바꾸지 않는다.
- **편집 컨트롤(`#edit-*`)은 DEC-001로 제거**됨. 상세는 `<dl>`/텍스트 표시 전용.

### 3.1 표시/숨김 판정 방식 (골격 동결 — Tester 계약)

- **모든 조건부 요소의 표시/숨김은 `hidden` 속성 토글로 통일**(`display:none`·클래스 토글 금지). 대상: `#list-empty`, `#detail-empty`, `#detail-content`, `#persistence-notice`. 표시=`hidden` 제거, 숨김=`hidden` 부여. (Tester [REVISION_REQUEST] 반영)
- **`.list-item`의 `aria-selected`는 항상 명시적 값**: 선택=`"true"`, 나머지=`"false"`. **속성 제거 금지** — 렌더 시 모든 row에 "true"/"false" 중 하나 명시. TEST-006 판정 가능하도록 동결. (Tester [REVISION_REQUEST] 반영)

---

## 4. CSS 섹션과 반응형 분기

| 앵커 | 책임 | 소유 |
|---|---|---|
| `STYLE: TOKENS` | custom properties(§4.1) 동결 | 골격 |
| `STYLE: RESET` | box-sizing·margin 최소화 | 골격 |
| `STYLE: LAYOUT` | `#app-root { display:grid; grid-template-columns: 1fr var(--detail-width); }`, toolbar는 row span | 골격 |
| `STYLE: TOOLBAR` | 툴바·필터 배치 | wt-ui |
| `STYLE: LIST` | 목록 row·뱃지·활성 하이라이트 | wt-ui |
| `STYLE: DETAIL` | 상세 패널 필드 레이아웃(read-only) | wt-ui |
| `STYLE: STATE-MSG` | 빈/미선택/저장안내 문구 스타일 | wt-ui |
| `STYLE: RESPONSIVE` | `@media (max-width:767px)` grid 1열 전환 | wt-ui |

### 4.1 CSS custom properties (골격 동결)

```text
--detail-width: 35%;      /* 상세 패널 폭, Q-004 임시값 */
--color-p0 / --color-p1 / --color-p2  /* 우선순위 색, 텍스트 병기라 색만 의존 안 함 */
--color-selected-bg       /* 활성 row 배경 */
--gap / --pad             /* 간격 토큰 */
```

- 반응형(REQ-010): `≥768px` 2열, `<768px` 1열 세로 스택. **CSS만으로 전환**(matchMedia 불필요). 가로 스크롤 없음.

---

## 5. JS 함수 목록 (책임 단위)

| 앵커 | 함수 | 책임 | 소유 |
|---|---|---|---|
| MOCK | `MOCK_REQUESTS` | 초기 mock 배열 상수(≥6건, read-only) | 골격 |
| STATE | `state`, `STORAGE_KEY` | 공유 state·저장 키 | 골격 |
| DOM-REFS | `els` | §3 selector 캐시 | 골격 |
| SELECTORS | `getSortedFilteredRequests()` | filter 적용 후 P0→P1→P2 정렬 배열(순수) | 골격 |
| SELECTORS | `getById(id)` | id로 RequestItem 조회(순수) | 골격 |
| RENDER | `render()` | 디스패치: renderToolbar→renderList→renderDetail | 골격(디스패치)/wt-ui(내부) |
| RENDER | `renderList()` | 목록·뱃지·활성(aria-selected 명시)·`#list-empty` 토글 | wt-ui |
| RENDER | `renderDetail()` | 상세 read-only 필드 채움 / `#detail-content`·`#detail-empty` 토글 | wt-ui |
| RENDER | `renderToolbar()` | `#filter-select` 현재값 반영 + `#persistence-notice` 토글 | wt-ui |
| EVENTS | `selectRequest(id)` | selectedId 갱신 후 render | wt-interaction |
| EVENTS | `applyFilter(value)` | filter 갱신, 선택 사라지면 selectedId=null, saveState 호출, render | wt-interaction |
| PERSIST | `probePersistence()` | setItem/removeItem 테스트로 persistenceAvailable 판정(DEC-002) | wt-interaction |
| PERSIST | `loadState()` | STORAGE_KEY에서 필터 복원·파싱 실패 시 조용히 "ALL" 폴백(REQ-008) | wt-interaction |
| PERSIST | `saveState()` | try/catch로 필터 상태 저장, 실패 무음 | wt-interaction |
| INIT | `init()` | probePersistence→loadState→이벤트 바인딩→render | 골격(순서)/wt-interaction(바인딩) |

- **`updateField`는 DEC-001로 제거**. 요청 필드 변경 경로 없음.

### 5.1 초기화 순서 (골격 동결)

```text
1. probePersistence()  → state.persistenceAvailable 설정
2. loadState()         → state.filter = 복원값 || "ALL" (파싱 실패 시 조용히 "ALL"). requests는 항상 MOCK_REQUESTS
3. 이벤트 리스너 등록  → 목록 클릭/키보드(선택), 필터 change
4. render()            → 초기 화면(목록 렌더, 상세 미선택, 배너는 persistenceAvailable=false일 때만)
```

---

## 6. 접근성 속성 지점 (REQ-011)

- `#app-list` = `role="list"`(또는 `<ul>`), 각 `.list-item` = `role="option"` + `tabindex="0"` + `aria-selected`("true"/"false" 명시).
- 목록 row: 클릭 및 키보드 `Enter`/`Space`로 `selectRequest`(MVP_SPEC §8).
- `#detail-panel` = `<aside>` + `aria-label="요청 상세"`.
- 상세 read-only 필드는 `<dl>`(dt=필드명, dd=값) 등 의미 구조 권장.
- 우선순위 뱃지는 색+텍스트("P0") 병기(색맹 대응).

---

## 7. [HANDOFF] → Tester (검증용 selector·상태변화)

- **안정 selector 전량**: §3 표. 이 이름으로 자동/수동 테스트 병렬 작성 가능.
- **표시/숨김 판정 계약(§3.1)**: `#list-empty`/`#detail-empty`/`#detail-content`/`#persistence-notice`는 `hidden` 속성 유무로 판정. `.list-item`은 모두 `aria-selected="true|false"` 명시(속성 제거 없음).
- **초기 렌더**: `#app-list .list-item` 개수 = 필터 기준 mock 건수(≥6, "ALL"이면 전량), 순서 P0→P1→P2.
- **선택**: `.list-item[data-id=X]` 클릭 → 그 row `aria-selected="true"`(나머지 "false"), `#detail-content` 표시(`hidden` 제거)·`#detail-empty` 숨김, `#detail-title` 텍스트 = title.
- **필터**: `#filter-select`="P0" → 목록에 P0만; 선택항목이 사라지면 `#detail-empty` 재표시. 필터 변경이 localStorage에 반영(가능 환경).
- **빈 상태**: 필터결과 0 → `#list-empty` 표시. 미선택 → `#detail-empty` 표시.
- **손상 폴백(REQ-008)**: localStorage 깨진 JSON → 앱 정상 렌더(필터 "ALL" 폴백), 예외 미노출.
- **저장 불가(DEC-002)**: probe 실패 → `#persistence-notice` 표시, 앱은 메모리로 정상 동작.
- **편집 관련 TEST는 전부 삭제**(DEC-001) — 상세는 read-only. 상세 필드 값이 원본과 일치하는지만 검증.

## 8. [HANDOFF] → Reviewer (복잡도·통합 위험)

- 단일 파일 통합 위험은 **공유 spine 동시 수정**에서만 발생 → 골격을 TASK-001로 선점·동결해 제거.
- **DEC-001로 편집 제거 → 범위 축소**: worktree 4→3개. CSS/렌더 전량이 wt-ui, 상태변이+persistence가 wt-interaction으로 갈려 코드영역 겹침 없음.
- persistence가 필터 상태만 저장하므로 매우 작음 → 독립 worktree 불필요, wt-interaction에 흡수(근거: IMPLEMENTATION_PLAN §5).

## 9. [CHALLENGE] 이력 (RESOLVED)

- **[CHALLENGE→RESOLVED]** 상세 편집이 실습 범위를 초과한다고 반박 → **DEC-001로 읽기 전용 확정**. 편집·저장경로·편집 테스트 제거로 규모가 상한 안으로 축소됨.

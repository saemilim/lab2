---
Status: FINAL
Owner: Builder Planner
Inputs: docs/builder/INDEX_HTML_ARCHITECTURE.md, docs/builder/IMPLEMENTATION_PLAN.md, docs/MVP_SPEC.md, docs/researcher/RESEARCH_REPORT.md, docs/DECISION_LOG.md (DEC-001, DEC-002)
Last Updated: 2026-07-23
Related Decisions/Requirements: REQ-001~REQ-012, DEC-001(읽기 전용), DEC-002(file://+서버), Q-002/Q-003
---

# TASK_BREAKDOWN — Task 정의 · 코드영역/Worktree 매핑

> 각 Task는 하나의 코드 책임을 갖고 최소 1개 AC와 연결. 같은 코드 영역은 동시 수정하지 않는다. **DEC-001(읽기 전용) 확정으로 편집 Task 제거, worktree 3개.** AC/TEST 번호는 Product Specifier·Tester가 확정한다.

---

## TASK-001 — App Shell (공용 골격, 선행·단독)

- **Goal:** 단일 index.html의 spine과 공유 표면(state·CSS 변수·selector·섹션 앵커)을 만들고 동결.
- **User Value:** 화면 골격이 뜬다(제목·툴바·좌 목록 영역·우 상세 영역). 이후 모든 기능의 계약.
- **Input Documents:** INDEX_HTML_ARCHITECTURE §1~§5, MVP_SPEC §3/§4.
- **Allowed Code Areas:** HTML `#app-root`/`#toolbar`(`#app-title`·`#filter-select`)/`#list-region`(`#app-list`)/`#detail-panel`(`#detail-content`·`#detail-empty` 뼈대), 모든 섹션 앵커; CSS TOKENS/RESET/LAYOUT + 기능 STYLE 앵커 빈 블록; JS MOCK/STATE/DOM-REFS/SELECTORS/`render` 디스패치/`init` 순서 + 기능 함수 빈 스텁.
- **Forbidden Code Areas:** 기능 앵커 블록 본문(TOOLBAR/LIST/DETAIL/STATE-MSG 스타일·렌더·이벤트·persist 구현) — 스텁만.
- **Dependencies:** 없음(최선행).
- **Implementation Requirements:** state 4필드(requests/selectedId/filter/persistenceAvailable), MOCK_REQUESTS ≥6건(P0/P1/P2·필요/불필요·배정/미배정·리뷰/이슈 혼합, read-only), §3 selector 전부 존재(빈 상태라도 컨테이너), `getSortedFilteredRequests`(P0→P1→P2)·`getById` 구현, `render()`는 renderToolbar→renderList→renderDetail 호출만. `updateField`·`#edit-*` 없음(DEC-001).
- **Acceptance Criteria:** REQ-001. AC: `#app-root`·`#toolbar`·`#app-title`(텍스트 "요청 트리아지 보드")·`#list-region`·`#app-list`·`#detail-panel`이 DOM에 존재.
- **Required Tests:** 구조 존재 테스트(selector present), `getSortedFilteredRequests` 정렬 단위 테스트.
- **Definition of Done:** 브라우저에서 열면 제목·툴바·좌우 영역 골격이 보이고, `state.requests.length>=6`, `#detail-panel`·`#app-list` selector 존재.
- **Codex 붙여넣기 프롬프트:**
  ```
  docs/builder/INDEX_HTML_ARCHITECTURE.md대로 index.html 골격만 만들어라.
  state 4필드·MOCK 6건(read-only)·§3 selector·섹션 앵커 주석·render 디스패치·init 순서를 두되,
  기능 함수(renderList/renderDetail/renderToolbar/selectRequest/applyFilter/probePersistence/loadState/saveState)는 빈 스텁으로 남겨라.
  selector 이름·state 필드명·앵커 주석은 이후 절대 바뀌지 않을 계약이니 정확히 지켜라. 편집 컨트롤(#edit-*)은 만들지 마라.
  ```
- **Handoff Target:** wt-ui·wt-interaction(이 spine 위에서 작업).
- **Merge Order:** 0 (최초, 단독 병합·동결).
- **Known Risks:** RISK-001 selector/state 이름이 여기서 확정되지 않으면 병렬 worktree 충돌 → T1 리뷰 필수.

---

## TASK-002 — All CSS & Render (wt-ui)

- **Goal:** 모든 CSS + 모든 렌더 함수(목록·상세 read-only·툴바 값·상태 메시지 토글). state→DOM 전담(View).
- **User Value:** 요청이 우선순위 순 목록으로 보이고, 선택된 항목 상세가 우측에 read-only로 보이며, 빈/미선택/저장불가 안내가 뜬다.
- **Input Documents:** INDEX_HTML §3/§4/§5(RENDER), MVP_SPEC §4/§6/§7.
- **Allowed Code Areas:** CSS TOOLBAR/LIST/DETAIL/STATE-MSG/RESPONSIVE, JS `renderList()`·`renderDetail()`·`renderToolbar()`.
- **Forbidden Code Areas:** 이벤트 핸들러(selectRequest/applyFilter), persist 함수(probe/load/save), spine(state·selector·MOCK). **직접 addEventListener 금지**(바인딩은 wt-interaction).
- **Dependencies:** TASK-001.
- **Implementation Requirements:** `renderList`이 `getSortedFilteredRequests()` 결과로 `.list-item`(data-id·tabindex·role·`.badge-priority`텍스트·`.badge-type`·needsReview="필요"시 `.review-flag`·assignee 없으면 "미배정") 렌더. **모든 row에 `aria-selected` 명시("true"/"false"), 속성 제거 금지**. 필터결과 0→`#list-empty` `hidden` 제거. `renderDetail`이 selectedId 있으면 `#detail-content` `hidden` 제거 + 각 필드(`#detail-title`/`#detail-priority`/`#detail-review`/`#detail-assignee`/`#detail-nextaction`/`#detail-type`) read-only 텍스트 채움, 없으면 `#detail-content`에 `hidden` 부여·`#detail-empty` `hidden` 제거. `renderToolbar`이 `#filter-select` 값=state.filter, persistenceAvailable=false면 `#persistence-notice` `hidden` 제거. **표시/숨김은 `hidden` 속성 토글로 통일**(display:none·클래스 금지, INDEX_HTML §3.1). 반응형 `@media(max-width:767px)` 1열, 가로 스크롤 없음. 뱃지 색+텍스트 병기.
- **Acceptance Criteria:** REQ-002/REQ-003/REQ-006/REQ-007/REQ-010. AC: 초기 `.list-item` 수 = 필터기준 mock 건수, 순서 P0→P1→P2; 선택 시 `#detail-title`=title; 미선택 시 `#detail-empty` 표시.
- **Required Tests:** 목록 건수·정렬, 뱃지 텍스트 존재, 상세 read-only 값 일치, 빈/미선택 문구, 반응형 열 수(<768px).
- **Definition of Done:** `#app-list`에 mock 항목이 P0→P1→P2로 렌더되고 각 row에 뱃지·담당(또는 "미배정")이 보이며, `#detail-content`가 state에 따라 채워지고 `#detail-empty`/`#list-empty`가 조건대로 토글된다.
- **Codex 붙여넣기 프롬프트:**
  ```
  index.html의 STYLE:TOOLBAR/LIST/DETAIL/STATE-MSG/RESPONSIVE와 renderList()/renderDetail()/renderToolbar()만 채워라.
  getSortedFilteredRequests() 결과로 .list-item(data-id, .badge-priority 텍스트, .badge-type, .review-flag, 담당/"미배정")을 렌더하고 모든 row에 aria-selected="true|false"를 명시하라(속성 제거 금지).
  상세는 read-only 텍스트로 채우고, #detail-content/#detail-empty/#list-empty/#persistence-notice는 hidden 속성 토글로만 표시/숨김하라.
  이벤트 바인딩·persistence 함수·spine은 수정하지 마라. @media(max-width:767px)에서 1열, 가로 스크롤 없게 하라.
  ```
- **Handoff Target:** wt-interaction(생성된 `.list-item`에 이벤트 부착), Tester.
- **Merge Order:** 1.
- **Known Risks:** RISK-002 렌더가 `render()` 경로 밖에서 DOM을 직접 만지면 통합 충돌. RISK-004 상세를 input으로 만들면 DEC-001 위반 → 반드시 텍스트 표시.

---

## TASK-003 — Interaction & Persistence (wt-interaction)

- **Goal:** 선택·필터 상태 변이 + persistence(probe/load/save 필터 상태) + 이벤트 바인딩. state·저장 전담(Controller/Model).
- **User Value:** 항목을 골라 상세를 보고, 필터로 좁히며, 필터 선택이 새로고침 후에도 유지된다(가능 환경). 저장 불가 환경에서도 앱이 깨지지 않는다.
- **Input Documents:** INDEX_HTML §5(EVENTS/PERSIST)/§5.1, MVP_SPEC §5.2/§5.4/§6, RESEARCH_REPORT §5.3.
- **Allowed Code Areas:** JS `selectRequest()`·`applyFilter()`·`probePersistence()`·`loadState()`·`saveState()`, init 이벤트 바인딩 지점.
- **Forbidden Code Areas:** 모든 CSS, 모든 render 함수 내부, spine. **직접 innerHTML/DOM 텍스트 조작 금지**(화면 갱신은 `render()` 호출로만).
- **Dependencies:** TASK-001(필수), TASK-002(권장 — `.list-item`이 있어야 클릭 대상 존재; selector 계약만 지키면 코드 병렬 가능).
- **Implementation Requirements:** `.list-item` 클릭 및 Enter/Space→`selectRequest(id)`→selectedId 갱신→`render()`. `#filter-select` change→`applyFilter(value)`→filter 갱신, 필터로 선택 사라지면 `selectedId=null`, `saveState()` 호출, `render()`. `probePersistence`가 setItem/removeItem 테스트로 `persistenceAvailable` 판정. `loadState`가 STORAGE_KEY에서 필터 복원, 파싱 실패 시 조용히 "ALL" 폴백(예외 미노출, REQ-008). `saveState`는 try/catch로 필터 저장, 실패 무음. 요청 데이터는 저장/편집하지 않음(DEC-001).
- **Acceptance Criteria:** REQ-004/REQ-009/REQ-011 + REQ-008 폴백 + 필터 영속. AC: row 클릭→상세 채움+aria-selected="true"; 필터=P0→P0만; 필터 새로고침 유지(가능 환경); 손상 JSON→정상 렌더.
- **Required Tests:** 선택→상세, 키보드 선택, 필터, 필터로 선택 해제, 필터 저장→복원, 손상 폴백, 저장불가 배너.
- **Definition of Done:** row 클릭/Enter로 상세가 채워지고 활성 표시되며, `#filter-select` 변경으로 목록이 필터되고 새로고침 후 필터가 유지되며(가능 환경), 깨진 localStorage에도 앱이 정상 렌더된다.
- **Codex 붙여넣기 프롬프트:**
  ```
  index.html의 selectRequest/applyFilter/probePersistence/loadState/saveState와 init의 이벤트 바인딩만 채워라.
  .list-item 클릭·Enter·Space로 selectRequest, #filter-select change로 applyFilter(사라진 선택은 selectedId=null 후 saveState),
  probePersistence로 persistenceAvailable 판정, loadState는 파싱 실패 시 조용히 "ALL" 폴백(예외 노출 금지), saveState는 try/catch로 필터만 저장하라.
  CSS·render 함수 내부·spine은 수정하지 말고, 화면 갱신은 render() 호출로만 하라. 요청 데이터는 저장/편집하지 마라.
  ```
- **Handoff Target:** Tester, Reviewer.
- **Merge Order:** 2.
- **Known Risks:** RISK-003 이벤트 핸들러가 render를 우회해 DOM을 직접 만지면 wt-ui와 충돌. RISK-005 file://에서 probe 실패 흔함 → 배너 상시(설계상 정상). RISK-006 PS가 "필터 저장 안 함" 결정 시 save/load no-op(구조 불변).

---

## TASK-004 — Test Assets (wt-tests, 병렬 안전)

- **Goal:** §3 selector 계약 기반 자동/수동 테스트 자산(별도 파일).
- **User Value:** 각 병합 후 회귀를 자동 확인.
- **Input Documents:** Tester의 TEST_PLAN/TEST_CASES(작성되면), INDEX_HTML §7.
- **Allowed Code Areas:** `tests/` 디렉토리. **index.html 미접촉.**
- **Forbidden Code Areas:** index.html 전체.
- **Dependencies:** TASK-001 selector 계약(구현 완료 전에도 계약만으로 작성 시작 가능).
- **Implementation Requirements:** Tester 소유 TEST_CASES를 실행 가능한 형태로. **편집 관련 케이스는 없음(DEC-001)** — 상세는 read-only 값 일치만 검증. 테스트가 없으면 최소 MANUAL_REVIEW_CHECKLIST 기준 수동 절차. **TEST-011(데이터 0건) 픽스처 주입:** 정상 실행 중엔 mock 6건 강제라 0건 도달 경로가 없으므로, 테스트가 로드 전 `localStorage`에 빈 배열/빈 상태를 미리 심어 재현한다. 이 픽스처 주입은 `tests/` 안에서만 하고 index.html은 미접촉.
- **Acceptance Criteria:** 전체 REQ의 Required Tests 연결.
- **Required Tests:** 본 Task가 곧 테스트.
- **Definition of Done:** 각 병합 후 실행해 통과/실패가 판정되는 테스트 절차 존재.
- **Codex 붙여넣기 프롬프트:**
  ```
  docs/tester/TEST_CASES.md의 케이스를 tests/ 아래 실행 가능한 자산으로 만들어라(index.html은 절대 수정 금지).
  §3 selector 계약(#app-list, .list-item[aria-selected], #detail-content, #filter-select, #list-empty, #detail-empty, #persistence-notice)으로 검증하고, 표시/숨김은 hidden 속성 유무로 판정하라. 편집 관련 케이스는 없다(read-only).
  TEST-011(데이터 0건)은 로드 전 localStorage에 빈 상태를 심는 픽스처로 재현하라(tests/ 안에서만, index.html 미접촉).
  ```
- **Handoff Target:** Main(회귀), Reviewer.
- **Merge Order:** 3.
- **Known Risks:** RISK-007 테스트가 미확정 selector를 참조하면 깨짐 → T1 동결 selector만 사용.

---

## [HANDOFF] → Main: FILE_OWNERSHIP 입력 (코드 영역 소유권 계약)

| worktree | 소유(수정 가능) | 금지(수정 불가) |
|---|---|---|
| 골격/TASK-001 | spine 전부(동결 후엔 아무도 수정 X) | — |
| wt-ui | CSS TOOLBAR/LIST/DETAIL/STATE-MSG/RESPONSIVE, `renderList`/`renderDetail`/`renderToolbar` | 이벤트 핸들러·persist 함수·spine, 직접 addEventListener |
| wt-interaction | `selectRequest`/`applyFilter`/`probePersistence`/`loadState`/`saveState`, init 이벤트 바인딩 | 모든 CSS, render 함수 내부, spine, 직접 innerHTML/DOM 조작 |
| wt-tests | `tests/**`(별도 파일) | index.html 전체 |

- 겹침 없음(View=wt-ui / Controller·Model=wt-interaction / Tests=wt-tests). 유일한 접점은 **selector·state·`render()` 시그니처** = T1 동결 계약(공유이나 수정 대상 아님).

## [HANDOFF] → Main: 런북 입력 (턴별 스텝)

| 턴 | worktree/명령 | Codex 붙여넣기 프롬프트 | 완료 체크포인트 |
|---|---|---|---|
| T1 | (base) main 브랜치, git worktree 불필요 | TASK-001 프롬프트 | 제목·툴바·좌우 골격, state 4필드, MOCK 6건, selector 존재 |
| T2 | `git worktree add ../wt-ui -b feat/ui` (Win: `..\wt-ui`) | TASK-002 프롬프트 | `#app-list` P0→P1→P2 렌더, 뱃지·담당, 상세 read-only 채움, 빈/미선택 토글, 반응형 1열 |
| T3 | `git worktree add ../wt-interaction -b feat/interaction` | TASK-003 프롬프트 | 클릭/Enter 선택, 필터, 필터 새로고침 유지, 손상 폴백, 저장불가 배너 |
| T4 | `git worktree add ../wt-tests -b feat/tests` | TASK-004 프롬프트 | 테스트 통과, TEST-011은 localStorage 빈 상태 픽스처로 재현 |
| T5~ | Main 순차 병합 ui→interaction→tests + 매 병합 회귀 | — | IMPLEMENTATION_PLAN §4 검증표 |

(Windows 경로 `..\wt-ui` 등은 Main이 WORKTREE_PLAN에서 병기.)

---

## [DECISION_REQUEST] 이력 (RESOLVED)

- **DEC-001** 상세 패널 읽기 전용 확정 → 편집 Task 제거, worktree 4→3.
- **DEC-002** 실행환경 file://+로컬서버 둘 다 → probe·폴백·`persistenceAvailable` 유지.
- **미해결 1건(비차단, PS 판단 대기):** localStorage 저장 대상을 "필터 상태"로 할지 "저장 안 함"으로 할지. 어느 쪽이든 worktree 구조·FILE_OWNERSHIP 불변(§IMPLEMENTATION_PLAN §5).

## [CHALLENGE] 이력 (RESOLVED)

- **[CHALLENGE→RESOLVED]** MVP_SPEC §4.3/§5.3 상세 편집이 실습 범위를 초과한다고 반박 → DEC-001로 읽기 전용 확정, 편집·저장경로·편집 테스트 제거로 규모 축소.

---
Status: FINAL
Owner: Tester
Inputs: docs/tester/TEST_PLAN.md, docs/builder/INDEX_HTML_ARCHITECTURE.md §3/§7 (동결 selector), docs/MVP_SPEC.md (REQ-001~REQ-011), docs/builder/TASK_BREAKDOWN.md (worktree 3개: wt-ui/wt-interaction/wt-tests), docs/DECISION_LOG.md (DEC-001 읽기전용, DEC-002 file://+서버·필터값만 저장)
Last Updated: 2026-07-23
Related Decisions/Requirements: REQ-001~REQ-012, DEC-001, DEC-002, AC-001~AC-017, TEST-001~TEST-015
---

# TEST_CASES — 자동/반자동 Test Case 목록 (최종 확정)

> 각 TEST-###는 하나 이상 AC-###를 검증한다. 모든 대상 요소는 INDEX_HTML §3의 **동결 selector**로만 지정한다. `[자동]`=결정적 자동 판정, `[반자동]`=자동 부분 판정 + 수동 보완.
> **DEC-001(상세 읽기 전용) 확정:** 편집 관련 케이스(구 TEST-009/010/016)와 AC(구 AC-010/011)는 **완전히 제거**했다. 상세는 read-only 텍스트 표시만 검증한다. **DEC-002(file://+서버 둘 다, 저장 대상=필터 선택값 1개):** 영속 검증은 "필터값 유지"로 정의한다(요청 데이터는 저장하지 않음).
> 표시/숨김은 Builder가 동결한 **`hidden` 속성 토글**로 판정한다(display:none·클래스 아님). 비선택 row는 `aria-selected="false"`를 명시 유지한다.

---

## A. Acceptance Criteria (REQ → AC, [HANDOFF]로 Main에 전달)

> AC 문구 원안은 Product Specifier 소유. 여기서는 **검증 가능한 조건**과 **검증 유형**을 Tester가 부여한다. Main은 이 AC/검증방법을 ACCEPTANCE_CRITERIA·REQUIREMENT_TRACEABILITY 조립에 사용한다.

| AC | REQ | 조건 (모호 표현 금지) | 검증 유형 | 대상 TEST |
|---|---|---|---|---|
| AC-001 | REQ-001 | 진입 시 `#app-root`·`#toolbar`·`#app-title`(텍스트 "요청 트리아지 보드")·`#list-region`·`#app-list`·`#detail-panel`이 DOM에 존재 | 자동 | TEST-001 |
| AC-002 | REQ-001 | 진입 시 상세 미선택(`#detail-empty` 표시=`hidden` 없음, `#detail-content` 숨김=`hidden` 있음), 필터=전체 | 자동 | TEST-002 |
| AC-003 | REQ-002 | 필터 "전체" 시 `#app-list .list-item` 개수 = state.requests 건수(≥6) | 자동 | TEST-003 |
| AC-004 | REQ-002 | `.list-item`의 `.badge-priority` 텍스트 순서가 P0→P1→P2 오름차순 | 자동 | TEST-004 |
| AC-005 | REQ-002 | 각 row에 `.badge-priority`(텍스트 "P0/P1/P2")·`.badge-type`·assignee(빈 값이면 "미배정") 존재; needsReview="필요"인 항목에만 `.review-flag` 존재 | 자동 | TEST-005 |
| AC-006 | REQ-004 | `.list-item[data-id=X]` 클릭 → 그 row `aria-selected="true"`·나머지 전부 `aria-selected="false"`(속성 제거 금지), `#detail-content` 표시·`#detail-empty` 숨김, `#detail-title` 텍스트=해당 title | 자동 | TEST-006 |
| AC-007 | REQ-011 | `.list-item`이 `tabindex="0"`·`role="option"` 보유, 포커스 후 Enter/Space로 선택되어 AC-006과 동일 결과 | 자동 | TEST-007 |
| AC-008 | REQ-009 | `#filter-select`="P0" → 표시된 `.list-item` 전부 P0; "전체" 복귀 시 전체 재표시 | 자동 | TEST-008 |
| AC-009 | REQ-009 | 항목 선택 후 그 항목이 필터로 사라지면 `#detail-empty` 재표시(selectedId=null) | 자동 | TEST-008b |
| AC-010 | REQ-003 | 항목 선택 시 상세 read-only 필드(`#detail-priority`·`#detail-review`·`#detail-assignee`·`#detail-nextaction`·`#detail-type`)가 해당 요청 값으로 채워짐. `#detail-nextaction`은 4개 고정 열거값("리뷰 대기"/"수정 요청"/"머지 대기"/"완료") 중 하나와 **정확히 일치**(DEC-005). 편집 컨트롤(`<input>`/`<select>`)은 상세에 존재하지 않음(DEC-001) | 자동 | TEST-006 |
| AC-012 | REQ-009 | (로컬 서버 환경) `#filter-select`를 P0로 바꾼 뒤 새로고침 → 필터값 "P0" 유지. file:// 환경이면 `#persistence-notice` 표시로 대체 검증 | 자동(로컬서버 가정) | TEST-014 |
| AC-013 | REQ-006 | 표시 요청 0건(데이터 자체가 0건) → `#list-empty`(문구 "표시할 요청이 없습니다") 표시, `.list-item` 0개 | 자동 | TEST-011 |
| AC-014 | REQ-007 | 미선택 상태 → `#detail-empty`(문구 "왼쪽 목록에서 요청을 선택하세요") 표시 | 자동 | TEST-002 |
| AC-015 | REQ-008 | localStorage에 손상 값 주입 후 진입 → 필터 "ALL" 폴백·mock 렌더 정상, 콘솔/화면에 예외 미노출 | 자동 | TEST-012 |
| AC-016 | REQ-010 | desktop(≥768px) `#app-root` computed grid 2열, mobile(<768px) 1열, mobile에서 문서 가로 스크롤 없음(scrollWidth ≤ clientWidth) | 자동 | TEST-013 |
| AC-017 | REQ-012 | probePersistence 실패(또는 강제 실패) → `#persistence-notice` 표시, 앱은 메모리로 정상 동작 | 자동 | TEST-015 |

- **제거된 AC(DEC-001 읽기 전용):** 구 AC-010(우선순위 편집→재정렬)·구 AC-011(텍스트 필드 편집)은 삭제. AC-010 번호는 위 표에서 "상세 read-only 필드 채움"으로 **재정의**했다. 구 AC-012(편집 후 값 유지)는 "필터값 유지"(DEC-002)로 **재정의**했다.

---

## B. Test Cases

### TEST-001 — 골격 요소 존재 `[자동]`
- **대상 AC:** AC-001
- **사전조건:** localStorage 비움. desktop viewport. index.html 로드.
- **조작:** 페이지 로드 완료 대기.
- **기대결과:** `#app-root`·`#toolbar`·`#app-title`·`#list-region`·`#app-list`·`#detail-panel` 각 1개 존재. `#app-title` 텍스트 === "요청 트리아지 보드".
- **selector:** `#app-root`,`#toolbar`,`#app-title`,`#list-region`,`#app-list`,`#detail-panel`
- **viewport:** desktop

### TEST-002 — 초기 미선택 상태 `[자동]`
- **대상 AC:** AC-002, AC-014
- **사전조건:** localStorage 비움. index.html 로드.
- **조작:** 로드 후 관찰(선택 조작 없음).
- **기대결과:** `#detail-empty` 표시(`hidden` 없음), 텍스트에 "왼쪽 목록에서 요청을 선택하세요" 포함. `#detail-content`는 `hidden` 보유(숨김). `#filter-select` 현재값="전체/ALL".
- **selector:** `#detail-empty`,`#detail-content`,`#filter-select`
- **viewport:** desktop

### TEST-003 — 초기 목록 건수 `[자동]`
- **대상 AC:** AC-003
- **사전조건:** localStorage 비움(→ MOCK_REQUESTS 사용). 필터=전체.
- **조작:** 로드 후 `#app-list .list-item` 개수 세기.
- **기대결과:** 개수 === mock 건수(≥6). (하드코딩 6 대신 "≥6 그리고 mock 배열 길이와 일치"로 판정.)
- **selector:** `#app-list`,`.list-item`
- **viewport:** desktop

### TEST-004 — 우선순위 정렬순서 `[자동]`
- **대상 AC:** AC-004
- **사전조건:** TEST-003과 동일.
- **조작:** `.list-item .badge-priority` 텍스트를 위→아래 순서로 수집.
- **기대결과:** 시퀀스가 P0..→P1..→P2.. 오름차순(내림 없음). 예: [P0,P0,P1,P2,P2,P2] 허용, [P1,P0,...] 실패.
- **selector:** `.list-item`,`.badge-priority`
- **viewport:** desktop

### TEST-005 — row 필드 표시 `[자동]`
- **대상 AC:** AC-005
- **사전조건:** TEST-003과 동일. mock에 assignee 배정/미배정, needsReview 필요/불필요, type 리뷰/이슈 혼합 포함(MVP_SPEC §3).
- **조작:** 각 row 내부 요소 조회.
- **기대결과:** 모든 row에 `.badge-priority`(텍스트 P0/P1/P2 중 하나)·`.badge-type` 존재. assignee 빈 항목은 "미배정" 표시. needsReview="필요" 항목에만 `.review-flag` 존재(불필요 항목엔 없음).
- **selector:** `.list-item`,`.badge-priority`,`.badge-type`,`.review-flag`
- **viewport:** desktop

### TEST-006 — 항목 선택 → 상세 read-only 채움 (클릭) `[자동]`
- **대상 AC:** AC-006, AC-010
- **사전조건:** 초기 렌더 완료. 첫 번째가 아닌 임의 row(data-id=X) 대상.
- **조작:** `.list-item[data-id=X]` 클릭 → 이어서 다른 row(Y) 클릭.
- **기대결과:** X 클릭 후 그 row `aria-selected="true"`, 다른 모든 row `aria-selected="false"`(명시 유지). `#detail-content`에서 `hidden` 제거·`#detail-empty`에 `hidden` 부여. `#detail-title` 텍스트 === X.title, `#detail-priority`/`#detail-review`/`#detail-assignee`(빈 값이면 "미배정")/`#detail-type`가 X 값과 일치. **`#detail-nextaction` 텍스트는 4개 고정 열거값 집합 {"리뷰 대기","수정 요청","머지 대기","완료"} 중 하나와 정확히 일치하고 X.nextAction 값과 같다(DEC-005 — 자유 텍스트 아님).** **상세에 `<input>`/`<select>` 편집 컨트롤이 없음(read-only, DEC-001).** Y 클릭 시 X의 `aria-selected`가 "false"로 해제되고 Y가 "true".
- **selector:** `.list-item`,`.list-item[aria-selected="true"]`,`#detail-content`,`#detail-empty`,`#detail-title`,`#detail-priority`,`#detail-review`,`#detail-assignee`,`#detail-nextaction`,`#detail-type`
- **viewport:** desktop

### TEST-007 — 키보드 선택 (Enter/Space) `[자동]`
- **대상 AC:** AC-007
- **사전조건:** 초기 렌더 완료.
- **조작:** Tab/focus로 첫 `.list-item`에 포커스 → Enter 키. 별도로 Space 키도 확인.
- **기대결과:** `.list-item`이 `tabindex="0"`·`role="option"` 보유. Enter(및 Space) 후 TEST-006과 동일 결과(aria-selected·상세 채움).
- **selector:** `.list-item`,`#detail-content`,`#detail-title`
- **viewport:** desktop

### TEST-008 — 우선순위 필터 `[자동]`
- **대상 AC:** AC-008
- **사전조건:** 초기 렌더 완료(전체).
- **조작:** `#filter-select` 값을 "P0"으로 change → 관찰 → "전체"로 복귀.
- **기대결과:** "P0" 시 표시된 모든 `.list-item`의 `.badge-priority` 텍스트가 "P0". "전체" 복귀 시 개수가 mock 전체로 회복. (P1/P2도 동일 방식으로 최소 1회 확인 권장.)
- **selector:** `#filter-select`,`.list-item`,`.badge-priority`
- **viewport:** desktop

### TEST-008b — 필터로 선택 해제 `[자동]`
- **대상 AC:** AC-009
- **사전조건:** P1 항목 하나를 선택해 상세 표시 중.
- **조작:** `#filter-select`="P0"으로 change(선택했던 P1 항목이 목록에서 사라짐).
- **기대결과:** `#detail-empty` 재표시, `#detail-content` `hidden`(selectedId=null 복귀). 필터를 다시 "전체"로 돌려도 자동 재선택되지 않음.
- **selector:** `#filter-select`,`#detail-empty`,`#detail-content`
- **viewport:** desktop

### TEST-011 — 빈 상태 (`#list-empty` 표시) `[자동]`
- **대상 AC:** AC-013
- **사전조건(확정):** 기본 mock은 P0·P1·P2 각 ≥1건이 **강제**되므로(MVP_SPEC §3) 단일 우선순위 필터로는 0건이 되지 않는다. DEC-001(읽기 전용)로 편집 경로도 불가. 따라서 **유일한 경로**: localStorage에 **유효한 빈 배열 `[]`을 시드**해 로드 → 데이터 자체가 0건. (손상 값은 mock 폴백이므로 쓰지 않음 — 반드시 파싱 성공하는 빈 배열.)
  - 참고: 필터 저장은 되지만 요청 데이터는 저장 안 함(DEC-002)이므로, 요청 배열을 0건으로 만드는 것은 테스트가 앱 로직을 우회해 state.requests를 빈 배열로 시드하거나, mock 자체를 빈 배열로 교체한 테스트 픽스처로 검증한다.
- **조작:** 빈 데이터 상태로 로드.
- **기대결과:** `.list-item` 0개, `#list-empty` 표시(`hidden` 없음, 텍스트 "표시할 요청이 없습니다" 포함). `#app-list`는 항목 없이도 컨테이너 존재. 상세는 `#detail-empty` 표시.
- **selector:** `#list-empty`,`.list-item`,`#app-list`,`#detail-empty`
- **viewport:** desktop

### TEST-012 — 손상 값 폴백 `[자동]`
- **대상 AC:** AC-015
- **사전조건:** 로드 전 `localStorage.setItem(STORAGE_KEY, "{깨진 json ==")` 주입(형식 불일치 케이스도 별도로: 필터값이 열거 밖인 `"XYZ"` 등).
- **조작:** index.html 로드. 콘솔 에러 캡처 활성화.
- **기대결과:** 앱이 필터 "ALL" 폴백 + mock 데이터로 정상 렌더(`.list-item` ≥6). **未캐치 예외가 화면/콘솔에 노출되지 않음**(throw로 렌더 중단 없음). 콘솔 경고 1줄은 허용(선택). 상세 미선택.
- **selector:** `.list-item`,`#detail-empty`,`#filter-select`
- **viewport:** desktop
- **실패 증거:** 콘솔 스택트레이스 캡처 필수.

### TEST-013 — 반응형 레이아웃 `[자동]`
- **대상 AC:** AC-016
- **사전조건:** 초기 렌더.
- **조작:** desktop(1280)·경계 768·경계 767·mobile(375)에서 각각 computed style 조회.
- **기대결과:** ≥768px → `#app-root` `grid-template-columns`가 2개 트랙(목록+상세). <768px → 1개 트랙(세로 스택). mobile(375)에서 `document.documentElement.scrollWidth <= clientWidth`(가로 스크롤 없음).
- **selector:** `#app-root`,`#list-region`,`#detail-panel`
- **viewport:** desktop / 768 / 767 / mobile

### TEST-014 — 필터값 저장→복원 `[자동]` (로컬 서버 환경 가정, DEC-002)
- **대상 AC:** AC-012
- **사전조건:** persistence 가능 환경(로컬 서버). 초기 렌더.
- **조작:** `#filter-select`를 "P0"으로 change → 페이지 새로고침(reload).
- **기대결과:** 새로고침 후 `#filter-select` 현재값이 "P0"으로 유지되고 목록이 P0만 표시(localStorage에서 필터값 복원). **요청 데이터는 저장 대상이 아니므로(DEC-002) mock 그대로.** file:// 환경이면 저장 실패가 정상 → 이 케이스 대신 TEST-015로 대체 검증(SKIPPED 사유="file:// 환경, 배너로 대체").
- **selector:** `#filter-select`,`.list-item`,`.badge-priority`
- **viewport:** desktop

### TEST-015 — 저장 불가 배너 `[자동]`
- **대상 AC:** AC-017
- **사전조건:** probePersistence 실패를 강제(예: localStorage.setItem을 throw하도록 stub, 또는 file:// + Firefox 실제 환경).
- **조작:** index.html 로드.
- **기대결과:** `#persistence-notice` 표시(`hidden` 없음, 저장 불가 안내). 앱은 메모리 상태로 정상 렌더·선택·필터 동작. 저장 성공 환경에서는 `#persistence-notice`가 `hidden`.
- **selector:** `#persistence-notice`,`.list-item`,`#filter-select`
- **viewport:** desktop

---

## C. AC ↔ TEST ↔ Task 매핑 (Main REQUIREMENT_TRACEABILITY 조립용)

> worktree 3개 확정: **wt-ui**(모든 CSS + renderList/renderDetail/renderToolbar), **wt-interaction**(selectRequest/applyFilter/probe/load/save + 이벤트 바인딩), **wt-tests**(TASK-004, 별도 파일). 표시/숨김은 렌더가 `hidden` 토글로 수행하므로 상태 문구 요소는 wt-ui 소유.

| REQ | AC | TEST | 담당 Task/Worktree | 검증유형 | 종속 결정 |
|---|---|---|---|---|---|
| REQ-001 | AC-001,002,014 | TEST-001,002 | TASK-001 골격 / TASK-002 wt-ui(문구 렌더) | 자동 | — |
| REQ-002 | AC-003,004,005 | TEST-003,004,005 | TASK-002 wt-ui | 자동 | Q-001(노출 필드, 임시값 진행) |
| REQ-003 | AC-006,010 | TEST-006 | TASK-002 wt-ui | 자동 | **DEC-001**(read-only 텍스트) |
| REQ-004 | AC-006 | TEST-006,007 | TASK-003 wt-interaction(선택 이벤트) / TASK-002 wt-ui(렌더) | 자동 | — |
| REQ-006 | AC-013 | TEST-011 | TASK-002 wt-ui(#list-empty 토글) / TASK-003(빈 데이터 로드) | 자동 | 확정(빈 배열 시드 경로) |
| REQ-007 | AC-014 | TEST-002 | TASK-002 wt-ui(#detail-empty 토글) | 자동 | — |
| REQ-008 | AC-015 | TEST-012 | TASK-003 wt-interaction(probe/load/폴백) | 자동 | **DEC-002**(file://+서버) |
| REQ-012 | AC-017 | TEST-015 | TASK-002 wt-ui(#persistence-notice 토글) / TASK-003 wt-interaction(probe) | 자동 | **DEC-002**(가용성 배너) |
| REQ-009 | AC-008,009,012 | TEST-008,008b,014 | TASK-003 wt-interaction | 자동 | **DEC-002**(필터값만 저장) |
| REQ-010 | AC-016 | TEST-013 | TASK-002 wt-ui | 자동 | Q-004(폭, ±5%p 느슨한 경계) |
| REQ-011 | AC-007 | TEST-007 | TASK-002 wt-ui(속성) / TASK-003(키보드 이벤트) | 자동 | — |

- REQ-005(상세 편집)는 **DEC-001로 제거** — 해당 REQ의 편집 AC/TEST는 삭제, 상세 read-only 표시는 REQ-003/AC-010(TEST-006)으로 흡수.
- 자동 검증 불가능한 의미 품질(디자인·"다음 액션" 유용성·색 대비·시각적 활성 구분·저장 배너 이해도)은 매핑 밖 → MANUAL_REVIEW_CHECKLIST.

### 제거·재정의 이력 (DEC-001/DEC-002 반영)
- **완전 제거:** 구 TEST-009(우선순위 편집→재정렬), 구 TEST-010(담당/다음액션 편집), 구 TEST-016(편집 컨트롤 label) — 상세 편집 없음(DEC-001). TEST 번호 009/010/016은 **결번**(재사용 안 함, 추적성 보존).
- **AC 제거:** 구 AC-011(텍스트 필드 편집). 
- **재정의:** AC-010 → "상세 read-only 필드 채움", AC-012 → "필터값 새로고침 유지"(구 "편집 후 값 유지"), TEST-014 → "필터값 저장·복원"(구 "편집값 저장·복원"), TEST-011 → "빈 배열 시드" 단일 경로(편집 경로 삭제), TEST-012 손상 폴백은 "필터 ALL 폴백"으로 명확화(요청 데이터는 애초에 미저장).

---

## D. [CHALLENGE] / [REVISION_REQUEST] 이력 (RESOLVED)

### [RESOLVED] → Builder Planner (INDEX_HTML_ARCHITECTURE 대상)
- **[REVISION_REQUEST→RESOLVED] 표시/숨김 판정 기준** — Builder가 `hidden` 속성 토글로 통일 확정(TASK_BREAKDOWN §TASK-002, INDEX_HTML §3.1). 모든 자동 케이스가 `hidden` 유무로 결정적 판정.
- **[CHALLENGE→RESOLVED] 비선택 row `aria-selected`** — Builder가 모든 row에 `aria-selected` "true"/"false" 명시 유지·속성 제거 금지로 동결. TEST-006의 "나머지 false" 판정 가능.

### [RESOLVED] → Product Specifier (MVP_SPEC 대상)
- **[CHALLENGE] Q-003 "다음 액션" 자유 텍스트 검증성** — 상세 read-only 확정(DEC-001)으로 다음 액션은 **표시 전용**이 되어 값 편집 검증이 사라짐. TEST-006에서 `#detail-nextaction` 텍스트가 요청 값과 일치하는지만 자동 검증하고, 문구의 실질 유용성은 MANUAL_REVIEW_CHECKLIST M-3으로 유지(mock 데이터 품질 대상). Q-003 형태 확정은 mock 작성 시 반영.

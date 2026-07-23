---
Status: FINAL
Owner: Main
Inputs: docs/builder/TASK_BREAKDOWN.md ([HANDOFF] FILE_OWNERSHIP 입력)
Last Updated: 2026-07-23
Related Decisions/Requirements: DEC-001, DEC-002, TASK-001~TASK-004
---

# FILE_OWNERSHIP — 단일 index.html 코드 영역 소유권 계약

worktree/Task별로 어떤 HTML/CSS/JS 영역을 소유(수정 가능)하고 무엇을 건드리면 안 되는지 정의한다. 겹치는 코드 영역은 없다.

| worktree | 브랜치 | 소유(수정 가능) | 금지(수정 불가) |
|---|---|---|---|
| (base) 골격 — TASK-001 | main | spine 전부: `#app-root`/`#toolbar`/`#app-title`/`#filter-select`/`#list-region`/`#app-list`/`#detail-panel` 뼈대, 모든 섹션 앵커, CSS `TOKENS`/`RESET`/`LAYOUT`, JS `MOCK`/`STATE`/`DOM-REFS`/`SELECTORS`/`render` 디스패치/`init` 순서 + 기능 함수 빈 스텁 | 동결 후(T1 병합 후) 어떤 worktree도 이 영역을 수정하지 않는다 |
| wt-ui | `feat/ui` | CSS `TOOLBAR`/`LIST`/`DETAIL`/`STATE-MSG`/`RESPONSIVE` 전 섹션, JS `renderList()`·`renderDetail()`·`renderToolbar()` | 이벤트 핸들러(`selectRequest`/`applyFilter`), persist 함수(`probePersistence`/`loadState`/`saveState`), spine, 직접 `addEventListener` |
| wt-interaction | `feat/interaction` | JS `selectRequest()`·`applyFilter()`·`probePersistence()`·`loadState()`·`saveState()`, `init()`의 이벤트 바인딩 지점 | 모든 CSS, render 함수 내부, spine, 직접 `innerHTML`/DOM 텍스트 조작(화면 갱신은 `render()` 호출로만) |
| wt-tests | `feat/tests` | `tests/**`(index.html과 분리된 별도 파일) | `index.html` 전체 |

## 접점 (공유이나 수정 대상 아님)

- selector 이름, `state` 필드명(`requests`/`selectedId`/`filter`/`persistenceAvailable`), `render()` 함수 시그니처 — T1(골격)에서 동결된 계약. 모든 worktree가 참조하지만 아무도 수정하지 않는다.
- 표시/숨김은 `hidden` 속성 토글로 통일(display:none·클래스 토글 금지). `.list-item`의 `aria-selected`는 항상 `"true"`/`"false"` 명시(속성 제거 금지).

## 병합 순서

T1(골격, 단독) → wt-ui → wt-interaction → wt-tests. 매 병합 후 회귀 테스트 실행(`docs/worktree_execution_guide/TEST_AND_RETRY_LOOP.md` 참조).

## 겹침 없음 확인 (Reviewer 검토 완료)

View(wt-ui) / Controller·Model(wt-interaction) / Tests(wt-tests)로 책임이 완전히 분리되어 동일 코드 영역을 두 worktree가 동시에 수정하는 경우가 없다. DEC-001(읽기 전용) 확정으로 편집 관련 코드 영역(`#edit-*`, `updateField`)은 애초에 존재하지 않는다.

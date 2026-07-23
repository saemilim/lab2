---
Status: FINAL
Owner: Main
Inputs: docs/MVP_SPEC.md (REQ 문구), docs/tester/TEST_CASES.md (AC 조건·검증유형), docs/builder/TASK_BREAKDOWN.md (Task 연결)
Last Updated: 2026-07-23
Related Decisions/Requirements: REQ-001~REQ-012, DEC-001, DEC-002
---

# ACCEPTANCE_CRITERIA

AC 문구는 Product Specifier, 검증 조건·유형은 Tester, Task 연결은 Builder Planner의 산출을 Main이 조립했다. 전부 존재·위치·건수·순서 등 구체 조건으로 서술되어 모호함이 없다.

| AC | REQ | 조건 | 검증 유형 | 대상 TEST | 담당 Task |
|---|---|---|---|---|---|
| AC-001 | REQ-001 | 진입 시 `#app-root`·`#toolbar`·`#app-title`(텍스트 "요청 트리아지 보드")·`#list-region`·`#app-list`·`#detail-panel`이 DOM에 존재 | 자동 | TEST-001 | TASK-001 |
| AC-002 | REQ-001 | 진입 시 상세 미선택(`#detail-empty` 표시, `#detail-content` 숨김), 필터="전체" | 자동 | TEST-002 | TASK-001/002 |
| AC-003 | REQ-002 | 필터 "전체" 시 `#app-list .list-item` 개수 = state.requests 건수(≥6) | 자동 | TEST-003 | TASK-002 |
| AC-004 | REQ-002 | `.list-item`의 `.badge-priority` 텍스트 순서가 P0→P1→P2 오름차순 | 자동 | TEST-004 | TASK-002 |
| AC-005 | REQ-002 | 각 row에 `.badge-priority`·`.badge-type`·담당(빈 값이면 "미배정") 존재, needsReview="필요"인 항목에만 `.review-flag` 존재 | 자동 | TEST-005 | TASK-002 |
| AC-006 | REQ-004 | `.list-item[data-id=X]` 클릭 → 그 row `aria-selected="true"`·나머지 전부 `"false"`, `#detail-content` 표시·`#detail-empty` 숨김, `#detail-title`=title | 자동 | TEST-006 | TASK-002/003 |
| AC-007 | REQ-011 | `.list-item`이 `tabindex="0"`·`role="option"` 보유, Enter/Space로 선택되어 AC-006과 동일 결과 | 자동 | TEST-007 | TASK-002/003 |
| AC-008 | REQ-009 | `#filter-select`="P0" → 표시된 `.list-item` 전부 P0, "전체" 복귀 시 전체 재표시 | 자동 | TEST-008 | TASK-003 |
| AC-009 | REQ-009 | 선택 항목이 필터로 사라지면 `#detail-empty` 재표시 | 자동 | TEST-008b | TASK-003 |
| AC-010 | REQ-003 | 항목 선택 시 상세 read-only 필드(제목·우선순위·리뷰필요·담당·다음액션·type)가 값으로 채워짐, 편집 컨트롤(input/select) 없음(DEC-001) | 자동 | TEST-006 | TASK-002 |
| AC-012 | REQ-009 | (로컬 서버 환경) 필터를 P0로 바꾼 뒤 새로고침 → 필터값 "P0" 유지. file:// 환경이면 배너로 대체 검증 | 자동(로컬서버 가정) | TEST-014 | TASK-003 |
| AC-013 | REQ-006 | 데이터 0건 → `#list-empty`("표시할 요청이 없습니다") 표시, `.list-item` 0개 | 자동 | TEST-011 | TASK-002 |
| AC-014 | REQ-007 | 미선택 상태 → `#detail-empty`("왼쪽 목록에서 요청을 선택하세요") 표시 | 자동 | TEST-002 | TASK-002 |
| AC-015 | REQ-008 | localStorage 손상 값 → 필터 "ALL" 폴백·mock 렌더 정상, 예외 미노출 | 자동 | TEST-012 | TASK-003 |
| AC-016 | REQ-010 | desktop(≥768px) 2열, mobile(<768px) 1열, mobile 가로 스크롤 없음 | 자동 | TEST-013 | TASK-002 |
| AC-017 | REQ-012 | probePersistence 실패 → `#persistence-notice` 표시, 앱은 메모리로 정상 동작 | 자동 | TEST-015 | TASK-002/003 |

- AC-011(구, 텍스트 필드 편집)은 DEC-001로 제거됨. 번호 결번 유지(추적성 보존).
- 자동 검증 불가능한 항목(디자인 완성도·"다음 액션" 내용 유용성·색 대비 등)은 `docs/tester/MANUAL_REVIEW_CHECKLIST.md` 참조.

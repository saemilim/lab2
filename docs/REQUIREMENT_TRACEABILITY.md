---
Status: FINAL
Owner: Main
Inputs: docs/MVP_SPEC.md, docs/builder/TASK_BREAKDOWN.md, docs/tester/TEST_CASES.md
Last Updated: 2026-07-23
Related Decisions/Requirements: REQ-001~REQ-012, DEC-001, DEC-002
---

# REQUIREMENT_TRACEABILITY

요구사항 → 화면 → Task/Worktree → AC → Test 전체 연결. worktree는 3개: **wt-ui**(모든 CSS+렌더), **wt-interaction**(선택/필터/persistence 이벤트), **wt-tests**(별도 테스트 자산).

| REQ | 화면 영역 | AC | TEST | Task/Worktree | 종속 결정 |
|---|---|---|---|---|---|
| REQ-001 진입 | 전체 골격 | AC-001,002,014 | TEST-001,002 | TASK-001 골격 / TASK-002 wt-ui | — |
| REQ-002 목록 표시·정렬 | 목록(좌) | AC-003,004,005 | TEST-003,004,005 | TASK-002 wt-ui | Q-001(노출 필드, 임시값) |
| REQ-003 상세 표시 | 상세(우) | AC-006,010 | TEST-006 | TASK-002 wt-ui | **DEC-001**(읽기 전용) |
| REQ-004 목록 선택 | 목록↔상세 | AC-006 | TEST-006,007 | TASK-003 wt-interaction(이벤트) / TASK-002 wt-ui(렌더) | — |
| REQ-006 빈 상태 | 목록(좌) | AC-013 | TEST-011 | TASK-002 wt-ui / TASK-004 wt-tests(픽스처) | 확정(빈 배열 시드 경로) |
| REQ-007 미선택 상태 | 상세(우) | AC-014 | TEST-002 | TASK-002 wt-ui | — |
| REQ-008 손상 폴백 | 전체 | AC-015 | TEST-012 | TASK-003 wt-interaction | — |
| REQ-009 필터 | 툴바 | AC-008,009,012 | TEST-008,008b,014 | TASK-003 wt-interaction | **DEC-002**(필터값만 저장) |
| REQ-010 반응형 | 전체 | AC-016 | TEST-013 | TASK-002 wt-ui | Q-004(폭 ~35%, ±5%p 허용) |
| REQ-011 접근성 | 목록·상세 | AC-007 | TEST-007 | TASK-002 wt-ui(속성) / TASK-003(키보드) | — |
| REQ-012 가용성 배너 | 툴바 | AC-017 | TEST-015 | TASK-002 wt-ui(표시) / TASK-003 wt-interaction(probe) | **DEC-002** |

- REQ-005(구, 상세 편집)는 **DEC-001로 제거**되어 REQ-003(읽기 전용 표시)에 흡수됐다.
- 모든 REQ가 최소 1개 AC·TEST·Task/Worktree와 연결되어 있고, 구현을 막는 미결정은 없다.

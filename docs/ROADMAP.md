---
Status: FINAL
Owner: Main
Inputs: docs/MVP_SPEC.md, docs/builder/**, docs/tester/**, docs/reviewer/**
Last Updated: 2026-07-23
Related Decisions/Requirements: DEC-001, DEC-002
---

# ROADMAP

## 완료된 설계 단계

1. 사용자 원문 보존(PROJECT_CONTEXT.md) 및 5 teammate(Researcher·Product Specifier·Builder Planner·Tester·Reviewer) 병렬·순차 실행
2. BLOCKER 2건(Q-005 편집 가능 여부, Q-007 실행 환경) 사용자 확정 → DEC-001(읽기 전용), DEC-002(file://+로컬서버 둘 다 지원)
3. 결정 전파 → MVP_SPEC.md/builder/**/tester/** 전면 갱신, worktree 4개→3개로 축소
4. Reviewer 최종 재검토 → 조건부 승인 → 경미 정합성 항목(REQ-012 매핑, POST_MVP 문구, 테스트 도구 우선순위) Main이 정리 완료
5. Main이 ACCEPTANCE_CRITERIA·REQUIREMENT_TRACEABILITY·FILE_OWNERSHIP·worktree_execution_guide·CODEX_HANDOFF 조립

## 다음 단계 — Codex Desktop 구현

`docs/CODEX_HANDOFF.md`부터 읽고 `docs/worktree_execution_guide/WORKTREE_PLAN.md`의 턴별 스텝(T1~T5)을 그대로 따른다. 예상 규모: worktree 3개(wt-ui/wt-interaction/wt-tests, §2.1 상한 3~4개 이내), 약 5턴(6~8턴 상한 이내), 2~2시간 30분.

## 남은 비차단 선택(OPEN_DECISIONS.md, 임시값으로 진행 가능)

- Q-001 목록 노출 필드, Q-002 리뷰필요 상태값, Q-003 다음 액션 형태, Q-004 필터/패널폭, Q-006 영속 세부(이미 필터값으로 확정 반영됨) — 필요 시 사용자가 추후 값을 바꾸면 MVP_SPEC.md 소폭 갱신 후 해당 Task만 재작업.

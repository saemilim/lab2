---
Status: FINAL
Owner: Main
Inputs: docs/builder/TASK_BREAKDOWN.md ([HANDOFF] 런북 입력), docs/FILE_OWNERSHIP.md
Last Updated: 2026-07-23
Related Decisions/Requirements: DEC-001, DEC-002
---

# worktree_execution_guide — 실습 런북 개요

이 폴더는 교육생이 Codex Desktop에서 **추가 질문 없이** 이 MVP를 완성할 수 있게 하는 실행 교안이다. 예상 규모: worktree 3개(3~4개 상한 이내), 약 5턴(6~8턴 상한 이내), 2~2시간 30분.

## 읽는 순서

1. `docs/CODEX_HANDOFF.md` — 시작 브리프
2. `docs/FILE_OWNERSHIP.md` — 코드 영역 소유권
3. `docs/ROADMAP.md` — 전체 진행 상태
4. `WORKTREE_PLAN.md` — 턴별 실행 스텝(git 명령 + Codex 붙여넣기 프롬프트 + 완료 체크포인트)
5. `PARALLEL_EXECUTION.md` — 무엇을 병렬로, 무엇을 순차로 할지
6. `HANDOFF_PROTOCOL.md` — Builder→Tester→Reviewer→Main 전달 계약
7. `TEST_AND_RETRY_LOOP.md` — 구현→테스트→실패시 재작업 루프
8. `MERGE_GUIDE.md` — 병합 순서와 체크리스트

## 사이클 요약

**골격 선(先)확정 → wt-ui/wt-interaction 순차 또는 얕은 병렬 → wt-tests는 언제든 병렬 → Main이 순차 병합·매 병합 후 회귀.** "문서와 commit이 계약"이다 — TASK_BREAKDOWN.md의 Allowed/Forbidden Code Areas를 벗어나면 통합 시 충돌한다.

## 왜 4개가 아니라 3개인가

사용자가 상세 패널을 **읽기 전용**으로 결정(DEC-001)해 편집 관련 코드(`#edit-*`, `updateField`, 저장 경로)가 통째로 사라졌다. 그 결과 persistence(필터 저장)가 아주 작아져 wt-interaction에 흡수됐다. View(wt-ui)/Controller·Model(wt-interaction)/Tests(wt-tests) 3분할로 충분하다.

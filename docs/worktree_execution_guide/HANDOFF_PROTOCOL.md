---
Status: FINAL
Owner: Main
Inputs: docs/builder/TASK_BREAKDOWN.md, docs/tester/TEST_CASES.md, docs/reviewer/FINAL_REVIEW.md
Last Updated: 2026-07-23
---

# HANDOFF_PROTOCOL

## Builder → Tester

각 Task의 "Required Tests"와 selector 계약(§3 INDEX_HTML_ARCHITECTURE)이 전달 단위다. Tester는 구현 완료 여부와 무관하게 selector 계약만으로 테스트를 먼저 작성할 수 있다.

## Tester → Builder / Main

테스트가 실패하면: (1) selector가 계약과 다르면 Builder 담당 worktree로 반환, (2) 요구사항 자체가 모호해서 실패 판정이 안 되면 Main에 에스컬레이션(MVP_SPEC 갱신 필요 여부 판단).

## Reviewer → Main

병합 직전 Reviewer 기준(단일 파일 제약·코드 영역 겹침·§2.1 상한)을 벗어난 변경이 발견되면 Main이 병합을 보류하고 해당 worktree에 수정 요청.

## 실패 시 제품/테스트 문제 구분

- 테스트가 존재하지 않는 selector를 참조 → **테스트 문제**(wt-tests 수정).
- selector는 존재하나 값·상태가 기대와 다름 → **제품 문제**(해당 기능 worktree 수정).
- 판단이 애매하면 `docs/builder/INDEX_HTML_ARCHITECTURE.md` §3 계약을 기준으로 판정한다.

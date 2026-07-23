---
Status: FINAL
Owner: Main
Inputs: docs/FILE_OWNERSHIP.md, docs/worktree_execution_guide/WORKTREE_PLAN.md
Last Updated: 2026-07-23
---

# MERGE_GUIDE

## 병합 전 체크

- [ ] 해당 worktree의 diff가 `FILE_OWNERSHIP.md`의 "소유(수정 가능)" 영역 안에서만 발생했는가(금지 영역·spine 미변경 확인)
- [ ] WORKTREE_PLAN.md의 완료 체크포인트를 만족하는가
- [ ] 관련 TEST-###가 통과했는가(또는 수동 체크리스트 확인 완료)

## 병합 순서

T1(골격, 이미 main) → wt-ui → wt-interaction → wt-tests. 순서를 바꾸지 않는다(코드 영역은 겹치지 않지만, wt-interaction 테스트는 wt-ui의 렌더 결과가 있어야 의미가 있다).

## 충돌 처리

이론상 코드 영역이 겹치지 않으므로 충돌이 나면 **spine(동결 영역)을 누군가 건드렸다는 신호**다. 해당 worktree로 되돌려 spine 외 영역만 남기고 다시 커밋한다. 임의로 우리 쪽 변경을 강제 채택(force)하지 않는다.

## 정리

병합 완료된 worktree는 `git worktree remove ../wt-<name>`으로 정리한다(Windows: `..\wt-<name>`). 브랜치는 병합 확인 후 삭제한다.

## 회귀

매 병합 직후 wt-tests의 전체 케이스를 재실행한다. 직전까지 통과하던 케이스가 깨지면 방금 병합한 worktree를 의심하고, 필요 시 해당 커밋만 되돌린다.

## 완료 보고

전체 병합·회귀 통과 후, `docs/tester/MANUAL_REVIEW_CHECKLIST.md`의 수동 항목을 육안으로 확인하고 스크린샷을 저장하면 MVP 완성이다.

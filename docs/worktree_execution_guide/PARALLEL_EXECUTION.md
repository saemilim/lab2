---
Status: FINAL
Owner: Main
Inputs: docs/builder/IMPLEMENTATION_PLAN.md, docs/FILE_OWNERSHIP.md
Last Updated: 2026-07-23
---

# PARALLEL_EXECUTION

## 원칙

골격(T1)이 병합·동결되기 전에는 어떤 worktree도 만들지 않는다. 골격 확정 후:

- **wt-ui, wt-interaction**: 코드 영역이 완전히 분리(CSS+render vs 이벤트+persist)되어 있어 **동시에 생성해 병렬 작업 가능**. 단, wt-interaction은 `.list-item`이 이미 렌더되어야 클릭 대상이 있으므로, 완전 동시 진행보다 wt-ui를 먼저 병합한 뒤 wt-interaction을 시작하는 편이 통합 시 혼란이 적다(교육생 실습에서는 순차 T2→T3 권장).
- **wt-tests**: selector 계약(T1에서 동결)만 있으면 구현 완료 전에도 작성 시작 가능 — **진짜 병렬 안전**, 언제 시작해도 무방.

## 턴별 병렬/순차 배정

| 턴 | 작업 | 병렬/순차 |
|---|---|---|
| T1 | 골격 확정 | 단독(선행) |
| T2 | wt-ui | 순차(T1 이후) |
| T3 | wt-interaction | 순차(T2 이후 권장, selector만 맞으면 T2와 동시 진행도 가능) |
| T4 | wt-tests | T1 완료 즉시 아무 때나 병렬 가능 |
| T5~ | Main 순차 병합 + 회귀 | 순차 |

## 충돌 구역 분리

- 겹치는 코드 영역 없음(`docs/FILE_OWNERSHIP.md` 참조). 유일한 공유 접점은 T1에서 동결된 selector·state·`render()` 시그니처이며, 이는 "공유되지만 수정 대상 아님"이다.
- Main은 각 worktree 병합 전 diff에서 spine(동결 영역) 변경 여부를 확인하고, 변경이 있으면 병합을 보류하고 해당 worktree에 되돌린다.

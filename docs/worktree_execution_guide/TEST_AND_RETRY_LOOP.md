---
Status: FINAL
Owner: Main
Inputs: docs/tester/TEST_PLAN.md, docs/tester/TEST_CASES.md
Last Updated: 2026-07-23
---

# TEST_AND_RETRY_LOOP

1. 해당 worktree에서 Task 구현
2. 완료 체크포인트(WORKTREE_PLAN.md) 육안 확인
3. commit
4. wt-tests의 관련 TEST-### 실행(또는 아직 없으면 MANUAL_REVIEW_CHECKLIST로 수동 확인)
5. 실패 시: 실패 증거 저장(콘솔 로그·스크린샷·재현 절차 — `docs/tester/TEST_PLAN.md` §실패증거 규칙)
6. 제품 문제인지 테스트 문제인지 구분(HANDOFF_PROTOCOL.md) 후 해당 worktree에서 수정
7. 재검증 → 통과하면 다음 단계로, 반복 실패(2회 이상)하면 Main에 승격해 설계 문제(문서 자체의 모순) 여부 재검토
8. Reviewer 기준(단일 파일 제약·코드 영역 준수) 통과 확인
9. 병합(MERGE_GUIDE.md)
10. 병합 후 **이전에 통과했던 테스트를 포함해 전체 재실행**(회귀) — 하나라도 깨지면 직전 병합을 의심하고 롤백 검토

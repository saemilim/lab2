---
Status: RESOLVED
Owner: Main
Inputs: docs/MVP_SPEC.md, docs/researcher/RESEARCH_REPORT.md, docs/builder/**, docs/tester/**, docs/reviewer/**
Last Updated: 2026-07-23
Related Decisions/Requirements: DEC-003~DEC-007 (docs/DECISION_LOG.md)
---

# OPEN_DECISIONS (전부 확정됨 — DEC-003~DEC-007 참조)

사용자가 모든 항목을 권장안으로 확정하도록 지시(2026-07-23). Q-001/Q-002/Q-004/Q-006은 임시값=권장안이라 변경 없이 확정. **Q-003만 임시값(자유 텍스트)에서 권장안(고정 선택지)으로 실제 변경.** 아래는 확정 이력으로 보존한다.

---

## Q-001 — 목록(왼쪽) row에 노출할 필드

- **분류:** USER_FEEDBACK
- **선택지:**
  - A) 우선순위 뱃지 + 제목만 (가장 단순)
  - B) 우선순위 뱃지 + 제목 + 담당자 + 타입 + 리뷰필요 표식 (Product Specifier 임시값/권장)
- **권장안:** B — 한눈에 트리아지하려는 원문 취지에 맞고, 단일 파일에서 구현량이 크지 않음.
- **임시 적용값:** B
- **영향:** 목록 row DOM 구조(`.list-item` 내부 요소 수), CSS 레이아웃, TEST-002 등 존재 검증 대상.

## Q-002 — "리뷰 필요 여부" 상태값 형태

- **분류:** USER_FEEDBACK
- **선택지:**
  - A) 2단계(필요/불필요, boolean) — Product Specifier·Builder 임시값/권장
  - B) 다단계(예: 불필요/검토중/필요)
- **권장안:** A — 트리아지 MVP에서 2단계로 충분하고 뱃지·필터 로직이 단순해짐.
- **임시 적용값:** A
- **영향:** state의 `needsReview` 필드 타입(boolean vs enum), `.review-flag` 렌더 규칙, 관련 편집 컨트롤(편집 허용 시).

## Q-003 — "다음 액션" 필드 형태

- **분류:** USER_FEEDBACK (Reviewer 판정: 임시값으로도 구현·테스트 성립하므로 BLOCKER 아님)
- **선택지:**
  - A) 자유 텍스트 입력/표시 (Product Specifier 임시값)
  - B) 고정 선택지(예: "리뷰 대기"/"수정 요청"/"머지 대기"/"완료") — Tester·Product Specifier 권장(자동 검증 강도가 높아짐: 옵션 열거 대조로 검증 가능, 자유 텍스트는 존재/변경 여부만 자동 검증되고 내용 유용성은 수동 검토 대상)
- **권장안:** B — 검증 가능성과 트리아지 일관성이 높아짐.
- **임시 적용값:** A(자유 텍스트) — 확정 시 B로 전환하면 `<input>`→`<select>` 및 옵션 상수 추가만 필요(state 구조 불변).
- **영향:** 상세 패널의 "다음 액션" 컨트롤 종류, 관련 AC/TEST의 검증 강도.

## Q-004 — 필터/정렬 범위 및 상세 패널 폭

- **분류:** USER_FEEDBACK
- **선택지(필터):**
  - A) 우선순위 필터 1개만 (Product Specifier 임시값/권장)
  - B) 우선순위 + 담당자 다중 필터
- **선택지(패널 폭):**
  - A) 화면의 약 35% (임시값/권장)
  - B) 다른 비율(예: 40%, 50%)
- **권장안:** 필터=A, 폭=A(~35%) — §2.1 상호작용 상한(1~2개) 안에서 가장 단순.
- **임시 적용값:** 필터=A, 폭=A
- **영향:** `#filter-select` 옵션 구성, CSS Grid 컬럼 비율, TEST-013 폭 회귀 검증 허용 오차(±5%p로 느슨하게 설정됨).

## Q-006 — 새로고침 후 데이터 유지(localStorage) 필요 여부

- **분류:** USER_FEEDBACK
- **선택지:**
  - A) 영속함(localStorage에 저장, 새로고침 후 유지) — 임시값/권장
  - B) 영속 안 함(매번 mock으로 리셋)
- **권장안:** A — "담당·다음 액션"을 다루는 트리아지 도구에서 편집 결과가 사라지면 실용성이 떨어짐. Q-007(실행환경) 결정과 함께 최종 확정.
- **임시 적용값:** A
- **영향:** TASK-004(wt-persistence) 존재 여부, `loadState`/`saveState`/`probePersistence` 구현 필요성.

---

## 참고 — BLOCKER로 승격되어 별도 질문된 항목 (여기 기록하지 않음)

- Q-005(상세 패널 편집 가능 여부), Q-007(실행 환경: file:// vs 로컬 서버) → `AskUserQuestion`으로 직접 질문, 답변은 `DECISION_LOG.md`에 기록.

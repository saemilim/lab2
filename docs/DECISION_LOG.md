---
Status: FINAL
Owner: Main
Inputs: 사용자 AskUserQuestion 응답 (2026-07-23)
Last Updated: 2026-07-23
Related Decisions/Requirements: Q-005, Q-007
---

# DECISION_LOG

확정된 사용자 결정. 우선순위: 이 로그 > MVP_SPEC.md > ACCEPTANCE_CRITERIA.md > 에이전트 문서 > 권장 기본값.

## DEC-001 — 상세 패널 편집 가능 여부 (Q-005)

- **결정:** 읽기 전용. 상세 패널(오른쪽)에서 우선순위·담당·다음 액션 등 값을 직접 고쳐 저장하는 기능은 만들지 않는다.
- **발의/검토:** Builder Planner, Product Specifier / Reviewer, Researcher, Tester
- **근거:** 구현량 최소화, worktree 4개→3개로 축소, 2~3시간 실습 상한 안에 확실히 들어옴.
- **영향(반영 대상):**
  - Product Specifier(MVP_SPEC.md): REQ 중 편집 관련 요구사항 제거 또는 POST_MVP 이동, 상세 패널을 표시 전용으로 재서술.
  - Builder Planner: TASK-003의 `updateField`/`#edit-*`/편집 이벤트 제거, wt-persistence를 wt-interaction에 흡수 검토(worktree 3개), INDEX_HTML_ARCHITECTURE의 `#edit-*` selector·편집 관련 상태 전이 제거.
  - Tester: TEST-009/010/014/016 등 편집 관련 케이스와 TEST-011의 (a) 편집 경로 제거, (b) 빈 데이터 시드 경로만 유지.
  - Reviewer: 재검토 시 worktree 개수·AC 목록 갱신 확인.
- **POST_MVP:** 상세 편집·저장 기능은 향후 과제로 분리.

## DEC-002 — 실행 환경 (Q-007)

- **결정:** file:// 더블클릭과 로컬 서버 실행 둘 다 지원한다. localStorage 사용 가능 여부를 `probePersistence()`로 감지하고, 저장 불가 환경에서는 `#persistence-notice` 안내 배너를 표시하며 앱은 정상 작동한다(try/catch 폴백 필수).
- **발의/검토:** Researcher, Builder Planner / Product Specifier
- **근거:** file://로 연 페이지에서 일부 브라우저(Firefox 등)가 localStorage를 SecurityError로 차단할 수 있음([FACT], RESEARCH_REPORT §5.3). 교육생 실습 환경 다양성을 감안해 두 환경 모두 안전하게 동작해야 함.
- **영향(반영 대상):**
  - Builder Planner: `probePersistence`/폴백 로직은 이미 설계에 반영됨(TASK-004) — DEC-001로 편집이 없어졌으니 **영속 대상이 무엇인지 재정의 필요**(아래 참고).
  - Tester: TEST-014(로컬서버, 새로고침 유지)와 TEST-015(file://, 배너 표시)를 배타 케이스로 유지.

## DEC-003 — Q-001 목록 노출 필드

- **결정:** B(우선순위 뱃지+제목+담당+type+리뷰필요 표식). 임시값=권장안 그대로 확정. 문서 변경 불필요(이미 반영됨).

## DEC-004 — Q-002 "리뷰 필요 여부" 상태값

- **결정:** A(2단계 boolean: 필요/불필요). 임시값=권장안 그대로 확정. 문서 변경 불필요(이미 반영됨).

## DEC-005 — Q-003 "다음 액션" 필드 형태

- **결정:** B(고정 선택지: "리뷰 대기"/"수정 요청"/"머지 대기"/"완료"). **임시값(A=자유 텍스트)에서 변경.**
- **근거:** 자동 검증 강도(옵션 열거 대조)와 트리아지 일관성이 높아짐. Tester·Product Specifier 권장안.
- **영향(반영 대상):**
  - Product Specifier(MVP_SPEC.md): `nextAction` 필드를 자유 텍스트에서 4개 고정 열거값으로 변경, mock 데이터도 이 값들로 구성, §10 갱신.
  - Builder Planner: `INDEX_HTML_ARCHITECTURE.md` §2.1 `nextAction` 타입을 enum으로, `#detail-nextaction` 표시값은 열거값 중 하나(읽기 전용이므로 컨트롤 변경 없음, 표시 텍스트만 열거값).
  - Tester: AC-010/TEST-006에서 `#detail-nextaction` 값이 4개 열거값 중 하나인지 자동 검증하도록 강화.

## DEC-006 — Q-004 필터/정렬 범위 및 상세 패널 폭

- **결정:** 필터=A(우선순위 필터 1개), 폭=A(~35%). 임시값=권장안 그대로 확정. 문서 변경 불필요.

## DEC-007 — Q-006 새로고침 후 데이터 유지 여부

- **결정:** A(영속함). DEC-002와 결합해 이미 "필터 선택값만 영속"으로 구체화·반영됨. 문서 변경 불필요.

### DEC-001과의 상호작용 — 영속 대상 재정의 필요

읽기 전용이 되면서 사용자가 바꿀 수 있는 값이 사라졌다. localStorage로 저장할 대상은 **필터 선택 상태(`#filter-select`의 현재 값)** 로 좁혀 제안한다(선택 항목 id는 새로고침 시 리셋되어도 무방). Product Specifier·Builder Planner는 이 좁혀진 범위로 MVP_SPEC/아키텍처를 재조정하거나, 필터 영속조차 불필요하다고 판단하면 [CHALLENGE]로 Main에 보고할 것.

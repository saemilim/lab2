---
Status: FINAL
Owner: Tester
Inputs: docs/MVP_SPEC.md (REQ-001~REQ-011), docs/builder/INDEX_HTML_ARCHITECTURE.md §3/§7 (동결 selector), docs/builder/TASK_BREAKDOWN.md (worktree 3개), docs/researcher/RESEARCH_REPORT.md §5.3/§5.4, docs/DECISION_LOG.md (DEC-001, DEC-002)
Last Updated: 2026-07-23
Related Decisions/Requirements: REQ-001~REQ-011, DEC-001(읽기전용), DEC-002(file://+서버·필터값만 저장), AC-001~AC-017
---

# TEST_PLAN — 요청 트리아지 보드 테스트 전략

> 이 문서는 **무엇을·어떻게·어디까지** 검증할지의 전략과 경계를 정의한다. 개별 케이스는 `TEST_CASES.md`, 사람이 판단하는 항목은 `MANUAL_REVIEW_CHECKLIST.md`에 있다. 모든 테스트는 Builder Planner가 **골격에서 동결한 안정 selector**(INDEX_HTML_ARCHITECTURE §3)만 참조한다. 구현 내부 함수명에는 결합하지 않는다.

---

## 1. 테스트 범위 (실습 규모 = 스모크 수준 핵심만)

2~3시간 실습 규모이므로 **소수 핵심 스모크 테스트**만 만든다. 전수·엣지 폭증 테스트는 하지 않는다. 커버 대상:

- 요소 존재 (골격 selector 5종 + 목록/상세 컨테이너)
- 초기 렌더: 목록 건수·정렬순서(P0→P1→P2)
- 목록 선택 → 상세 채워짐 (클릭 + 키보드 Enter/Space)
- 목록 ↔ 상세 연동 (활성 표시 aria-selected)
- 우선순위 필터 동작 + 필터로 선택 사라질 때 상세 미선택 복귀
- 상세 read-only 필드 값 일치 (DEC-001, 편집 컨트롤 부재)
- 위치·크기·비율 (반응형 2열/1열, 상세 폭)
- 반응형 (뷰포트 <768px 세로 스택, 가로 스크롤 없음)
- 키보드 접근성 (tabindex·Enter/Space·aria-selected)
- 빈/오류 상태 (데이터 0건·손상 값 폴백·미선택)
- localStorage 필터값 저장/복원 + probe 실패 배너

**커버 안 함(POST_MVP 또는 범위 외):** 항목 추가·삭제·**편집(DEC-001)**, 검색·정렬, 다중 필터, 실제 외부 API, 다중 사용자.

---

## 2. 자동 / 수동 경계 원칙 (핵심)

| 구분 | 판정 기준 | 예 |
|---|---|---|
| **자동 검증 가능** | DOM 존재·개수·순서·속성값·텍스트 일치·computed style(수치·열 수)·상태 전이가 결정적으로 참/거짓 판정됨 | 목록 건수, 정렬순서, aria-selected 토글, `#detail-title` 텍스트=title, 필터 후 건수, `#list-empty` 표시, 손상 JSON 시 예외 미발생, computed grid-template-columns 열 수 |
| **수동 검토 필요** | 사람이 "유용한가/보기 좋은가/의미가 맞는가"를 판단해야 함 | 디자인 완성도, 활성 하이라이트가 시각적으로 구분되는지, "다음 액션" 자유 텍스트의 내용 유용성, 색 대비 |

- **자동 검증 불가능한 의미 품질을 통과했다고 주장하지 않는다.** 예: "다음 액션" 자유 텍스트(Q-003)는 **존재/변경 여부만** 자동 검증하고, 문구가 실제로 유용한지는 `MANUAL_REVIEW_CHECKLIST.md`로 분리한다.
- 우선순위 뱃지 색맹 대응은 "텍스트('P0' 등)가 함께 존재하는지"만 자동 검증(존재), "색 대비가 충분한지"는 수동.

---

## 3. 도구

- **자동:** 브라우저에서 바로 여는 standalone 테스트 러너(`tests/*.html`, 권장 — 교육생 환경에 npm 설치 없이 즉시 실행) 또는 Playwright(선택, 팀 환경에 이미 있으면 사용). 제품 `index.html`에는 어떤 빌드·프레임워크·npm 의존성도 요구하지 않는다. 테스트 자산은 **제품과 분리된 별도 파일**(`tests/`)로만 둔다(TASK-004, 단일 파일 제약 준수).
- selector 기반 locator + computed style 조회로 검증. 구현 내부 함수(`renderList` 등) 직접 호출 금지 — DOM 관찰로만 판정.
- **수동:** 브라우저 육안 + 스크린샷 저장.

---

## 4. Viewport 기준값 (동결)

반응형 분기는 INDEX_HTML §4.1의 `@media (max-width:767px)` 경계를 따른다.

| 이름 | width × height | 용도 | 기대 레이아웃 |
|---|---|---|---|
| desktop | 1280 × 800 | 2열 검증 | `#app-root` grid 2열 (목록 + 상세) |
| mobile | 375 × 812 | 1열 검증 | grid 1열 세로 스택, 가로 스크롤 없음 |
| 경계(desktop 하한) | 768 × 800 | 2열 유지 확인 | ≥768px → 2열 |
| 경계(mobile 상한) | 767 × 800 | 1열 전환 확인 | <768px → 1열 |

- 상세 폭 검증: desktop에서 `#detail-panel` 너비 ≈ 뷰포트의 35%(`--detail-width` 임시값, Q-004). **정확 35%가 아니라 허용 오차 ±5%p로 판정**(폭은 사용자 미확정값이라 회귀 방지용 느슨한 경계).

---

## 5. 실패 증거 저장 규칙

각 실패는 아래 3종을 남긴다(수동/자동 공통):

1. **로그** — 어떤 TEST-###/AC-###가, 어떤 selector에서, 기대값 vs 실제값이 무엇인지 한 줄.
2. **스크린샷** — 실패 시점 뷰포트 전체. 파일명 `TEST-<번호>_<viewport>_<타임스탬프>.png`, `tests/evidence/`에 저장.
3. **재현 절차** — 사전조건(localStorage 상태 포함) → 조작 순서 → 관찰 지점. 다른 사람이 그대로 재현 가능해야 함.

- 콘솔 에러도 캡처한다(특히 REQ-008 손상 폴백: **예외가 화면/콘솔에 노출되면 실패**).
- **실행하지 않은 테스트를 통과로 기록하지 않는다.** 미실행은 `SKIPPED`로 표기하고 사유(예: "file:// 환경")를 남긴다.

---

## 6. 확정된 결정이 테스트에 미친 영향 (DEC-001/DEC-002 반영 완료)

| 결정 | 테스트 반영 |
|---|---|
| **DEC-001 상세 읽기 전용** (편집 기능 없음) | 편집 관련 케이스(구 TEST-009/010/016)·AC(구 AC-010 편집분/011) **완전 제거**, `#edit-*` selector 검증 삭제. 상세는 read-only 텍스트 필드(`#detail-priority`/`#detail-review`/`#detail-assignee`/`#detail-nextaction`/`#detail-type`)가 요청 값과 일치하는지만 TEST-006에서 검증. TEST 번호 009/010/016은 결번(추적성 보존). |
| **DEC-002 file://+로컬서버 둘 다, 저장 대상=필터 선택값 1개** | 영속 검증(TEST-014)을 "편집값 유지" → **"필터값 유지"** 로 재정의(로컬 서버 가정). file:// 환경은 저장 실패가 정상 → `#persistence-notice` 표시(TEST-015)로 대체 검증. 손상 폴백(TEST-012)은 필터 "ALL" 폴백으로 명확화(요청 데이터는 애초에 미저장). |
| **Q-003 "다음 액션" 형태** | 상세 read-only 확정으로 편집 검증 소멸. TEST-006에서 `#detail-nextaction` 텍스트가 요청 값과 일치하는지만 자동 검증, 문구 유용성은 수동(MANUAL M-3, mock 품질 대상). |

---

## 7. [HANDOFF] → Reviewer (자동/수동 경계 요약)

- **자동 커버:** 요소 존재·목록 건수/정렬·선택 상태전이·상세 read-only 값 일치·필터·빈 상태 토글·손상 폴백(예외 미발생)·필터값 영속·반응형 열 수·상세 폭 근사. → TEST_CASES.md 대부분.
- **수동 커버(자동 불가):** 디자인/시각적 활성 구분·"다음 액션" 내용 유용성·색 대비·전반적 UX 완성도. → MANUAL_REVIEW_CHECKLIST.md.
- **회귀 원칙:** 매 병합(ui→interaction→tests, worktree 3개) 후 자동 스모크 전량 재실행. wt-tests는 별도 파일이라 병렬 안전.
- **Reviewer 확인 요청:** (a) AC 중 "자동"으로 분류한 것이 실제로 결정적 판정 가능한지, (b) 수동 항목을 자동으로 착각해 통과 처리하지 않는지 최종 점검.

## 8. [HANDOFF] → Main (ACCEPTANCE_CRITERIA / REQUIREMENT_TRACEABILITY 조립용)

- AC 문구 원안은 Product Specifier 소유이나, 아래 **검증 방법(자동/수동)** 을 Main이 REQUIREMENT_TRACEABILITY에 연결하라. AC↔TEST 매핑은 TEST_CASES.md §C 매핑표 참조.
- REQ→AC→TEST 연결이 끊긴 곳 없음. REQ-005(상세 편집)는 DEC-001로 제거되어 상세 read-only 표시(REQ-003/AC-010)로 흡수됨을 트레이스에 명시.

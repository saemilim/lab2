---
Status: FINAL
Owner: Reviewer
Inputs: docs/PROJECT_CONTEXT.md, docs/MVP_SPEC.md, docs/researcher/RESEARCH_REPORT.md, docs/builder/INDEX_HTML_ARCHITECTURE.md, docs/builder/IMPLEMENTATION_PLAN.md, docs/builder/TASK_BREAKDOWN.md, docs/tester/TEST_PLAN.md, docs/tester/TEST_CASES.md, docs/tester/MANUAL_REVIEW_CHECKLIST.md, CLAUDE.md §2/§2.1
Last Updated: 2026-07-23
Related Decisions/Requirements: REQ-001~REQ-011, Q-001~Q-006, persistence(BLOCKER)
---

# SCOPE_REVIEW — 범위·원문 대조·단일 파일 제약 검토

> Reviewer의 독립 비판 검토. 요약이 아니라 **차단·축소·정합성 결함**을 낸다. 미확정 BLOCKER(편집·다음액션 형태·실행환경·리뷰필요 상태값)는 "어느 쪽으로 결정되든 문서가 일관되게 대응하는지"를 기준으로 검토한다.

---

## 1. 원문 대조 결과

사용자 원문(PROJECT_CONTEXT §11):
> 요청 목록에서 항목을 고르면 우선순위(P0/P1/P2)·리뷰 필요 여부·담당·다음 액션을 **오른쪽 상세로 보여주는** 단일 페이지 웹앱

원문에서 직접 도출되는 요구:

| 원문 요구 | MVP_SPEC 반영 | 판정 |
|---|---|---|
| 목록에서 항목 선택 | REQ-004 §5.2 | 유지됨 ✅ |
| 선택 시 우측 상세 표시 | REQ-003 §4.3 | 유지됨 ✅ |
| 상세 필드: 우선순위 P0/P1/P2 | 데이터모델 `priority` §3 | 유지됨 ✅ |
| 상세 필드: 리뷰 필요 여부 | `needsReview` §3 | 유지됨 ✅ |
| 상세 필드: 담당 | `assignee` §3 | 유지됨 ✅ |
| 상세 필드: 다음 액션 | `nextAction` §3 | 유지됨 ✅ |
| 단일 페이지 웹앱 | 단일 index.html | 유지됨 ✅ |

**누락:** 없음. 원문의 모든 명시 요구가 남아 있다.

**원문 초과(침범) — 아래 §2 R1 참조:** 원문의 동사는 "보여주는(표시)"이다. **편집·저장은 원문에 없다.** MVP_SPEC이 편집을 핵심 상호작용 #2로 승격한 것은 원문 범위를 넘어선 확장이다.

---

## 2. MVP 범위 판정 (§2.1 상한)

### [CHALLENGE] R1 — 편집 기능은 원문 초과 + 범위 과다 (핵심 반박)

- **문제:** MVP_SPEC §2가 "핵심 상호작용 2개"를 (1)선택 (2)**편집**으로 정의하고, 여기에 §4.1/§5.4의 우선순위 필터까지 더하면 실질 상호작용은 **선택 + 필터 + 편집 = 3개**가 되어 §2.1 상한("핵심 상호작용 1~2개")을 **초과**한다.
- **근거 교차:** Researcher는 상호작용을 선택(#1) + 필터(#2) 2개로 상한 유지하고 상세 편집을 명시적으로 POST_MVP로 내렸다(RESEARCH_REPORT §6 [CHALLENGE]). Builder Planner도 read-only 권장 + 편집 시 wt-interaction·wt-persistence·wt-tests가 모두 커진다고 경고(TASK_BREAKDOWN §CHALLENGE, INDEX_HTML §9). **5명 중 Researcher·Builder 2명이 이미 편집 제거를 권고**했고 Product Specifier만 임시값으로 편집을 유지 중이다.
- **Reviewer 판정:** **읽기 전용(read-only)을 기본 권고.** 원문 동사가 "표시"이고, 편집을 빼면 (a)원문에 정확히 부합, (b)상호작용 2개(선택+필터)로 상한 준수, (c)worktree 3개로 축소, (d)2~3시간 확실. 편집은 POST_MVP(§9)로 이미 분류 가능. → **Q-005는 BLOCKER로 사용자에게 질문하되, 권장안을 "읽기 전용"으로 제시할 것**을 요청.
- **주의:** 사용자가 편집을 명시적으로 선택하면 그 결정을 존중한다(CLAUDE.md §6.5 우선순위). 그 경우에도 상호작용 3개가 상한을 스치므로 "필터"를 단순 유지(정렬 UI·다중필터 없음)해 총량을 관리해야 한다.

### R2 — 그 외 범위는 상한 내

| 상한 항목 | 현재 설계 | 판정 |
|---|---|---|
| 화면 1개 | 목록+상세 1뷰 | ✅ |
| worktree 3~4개 | 4개(편집 시) / 3개(read-only 시) | ✅ |
| Codex 8~10턴 | T1골격+T2~T5+통합 2~3 ≈ 8~10 | ✅ |
| 데이터 모델 | 평면 7필드, 중첩 없음 | ✅ |
| 라우팅·다중페이지·인증·빌드 | 전부 배제 | ✅ |

- **과소(under-scope) 아님:** 목록·상세·필터·빈/오류 상태·반응형·접근성까지 실습 결과물로 충분한 최소 셋을 갖췄다.

---

## 3. 단일 파일 제약 위반 탐지 (CLAUDE.md §2)

전 문서에서 React/Vue/Svelte·npm·bundler·백엔드·DB·인증서버·비밀키를 스캔한 결과:

| 대상 | 결과 |
|---|---|
| 제품 index.html 설계(INDEX_HTML 전체) | 라이브러리 0개, `<style>`/`<script>` 임베드, `<aside>`+Grid, 정적 mock + localStorage. **위반 없음** ✅ |
| 외부 API | Researcher §5.5 "비밀키 없는 공개 API도 불필요, 전부 정적 mock". 실 GitHub/Linear 연동은 POST_MVP. **위반 없음** ✅ |
| `<dialog>` 등 | 표준 브라우저 API만. **위반 없음** ✅ |

### [REVISION_REQUEST] R3 — Playwright(npm 의존)는 실습·이식성에 부담

- **문제:** TEST_PLAN §3이 자동 도구로 **Playwright(권장)** 또는 standalone `tests/*.html`을 병렬 제시한다. Playwright는 npm 설치·node 런타임이 필요하다. 제품 index.html은 아니므로 §2 제약 "위반"은 아니지만, **2~3시간 교육 실습 + `docs/` 복사만으로 이식**이라는 프로젝트 성격(CLAUDE.md §10 이식성)과 충돌한다. 교육생이 Playwright 환경을 세팅하는 데만 실습 시간을 소진할 위험.
- **요청:** 기본 자동 테스트 도구를 **브라우저에서 그냥 여는 standalone `tests/*.html` 러너**로 확정하고, Playwright는 "선택(있으면)"으로 낮춰라. 이래야 npm 없이 실습 규모에 맞고 이식성이 유지된다. (TASK-005도 이미 `tests/*.html` 또는 수동 체크리스트를 허용하므로 정합.)

---

## 4. POST_MVP 이동 권고 정리

이미 §9/각 문서가 POST_MVP로 내린 것 + Reviewer 추가 권고:

- (이미 분리됨) 항목 추가·삭제(CRUD), 검색·정렬 UI, 담당자별/다중 필터, 실제 GitHub·Linear 연동, 다중 사용자·실시간, 이력·코멘트.
- **(Reviewer 권고) 상세 편집·저장** → read-only 확정 시 POST_MVP로 이동(R1). 사용자가 편집을 택하면 MVP 유지.

---

## 5. 소결 (FINAL_REVIEW로 이어짐)

- 원문 누락 없음, 단일 파일 제약 제품 위반 없음.
- 최대 범위 리스크는 **편집 기능**(R1) — read-only 권고, Q-005 사용자 결정 대기.
- Playwright는 standalone로 낮출 것(R3).
- 문서 간 정합성 결함은 FINAL_REVIEW에서 다룬다.

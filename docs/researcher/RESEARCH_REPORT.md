---
Status: FINAL
Owner: Researcher
Inputs: docs/PROJECT_CONTEXT.md · CLAUDE.md(§2 단일 index.html 제약, §2.1 범위 상한) · 웹 탐색(2026-07 기준)
Last Updated: 2026-07-23
Related Decisions/Requirements: (아직 없음 — 질문 후보는 본 문서 §9 참고)
---

# RESEARCH_REPORT — 코드리뷰/이슈 요청 트리아지 단일 페이지 웹앱

라벨 규칙: `[FACT]` 출처로 확인한 사실 · `[INFERENCE]` 사실에서 끌어낸 추론 · `[RECOMMENDATION]` 이 MVP에의 권장(채택 판단은 Product Specifier·Builder Planner).
단일 `index.html` 제약과 2~3시간 실습 규모(화면 1개·핵심 상호작용 1~2개)를 모든 권장의 기본값으로 둔다.

---

## 1. 도메인 분석

### 1.1 목표 사용자와 시나리오
- **목표 사용자:** 팀의 코드리뷰/이슈 요청이 쏟아지는 상황에서 "무엇을 먼저 볼지"를 정하는 사람 — 팀 리드, 리뷰 담당자, 트리아지 당번(oncall).
- **전형적 시나리오:** (1) 아침에 쌓인 요청 목록을 훑는다 → (2) 우선순위·담당이 붙지 않은/급한 항목을 고른다 → (3) 상세에서 우선순위·리뷰 필요 여부·담당·다음 액션을 확인한다 → (4) 다음에 할 일을 판단한다. `[INFERENCE]`
- 이 흐름은 "쌓인 것을 정리해 다음 행동을 정한다"는 **트리아지(triage) 인박스** 패턴이다. `[FACT]` Linear의 Triage는 통합/외부에서 생성된 이슈가 팀 워크플로에 들어가기 전 검토·업데이트·우선순위 지정하는 전용 인박스로 정의된다. (출처: Linear Docs — Triage)

### 1.2 표준 화면·용어·데이터 필드
원문에서 직접 도출되는 항목 엔티티(요청 1건)의 필드:

| 필드 | 의미 | 원문 근거 / 표준 관행 |
|---|---|---|
| 제목/요약 | 요청이 무엇인지 | 목록에 반드시 필요 `[INFERENCE]` |
| 우선순위 | P0/P1/P2 | 원문 명시 `[FACT]` |
| 리뷰 필요 여부 | 코드리뷰가 필요한가 | 원문 명시(상태값 미정 → §9 질문) `[FACT]` |
| 담당(assignee) | 누가 처리하는가 | 원문 명시 `[FACT]` |
| 다음 액션 | 다음에 할 일 | 원문 명시(형태 미정 → §9 질문) `[FACT]` |
| 유형(선택) | 코드리뷰 vs 이슈 구분 | 원문의 "코드리뷰/이슈" → 유형 필드 후보 `[INFERENCE]` |

- `[FACT]` 우선순위 체계는 도구마다 다르다: GitHub Issues는 라벨 기반(자유롭게 라벨을 만들어 우선순위를 유추), Linear는 고정 5단계(Urgent/High/Medium/Low/No Priority)이며 P0–P3 라벨을 강제할 수도 있다. (출처: workmanagementhub, cotera.co) → 원문의 P0/P1/P2는 **고정 3단계** 방식이므로 구현이 단순하다. `[RECOMMENDATION]` P0/P1/P2 고정 enum으로 확정 권장.

---

## 2. 유사 서비스 비교

| 서비스 | 해결 방식 | 화면 구성 | 목록↔상세 상호작용 | 상태 저장 | 강점 | 약점(이 MVP 관점) |
|---|---|---|---|---|---|---|
| **Linear (Triage/Issues)** | 새 이슈를 인박스에서 검토·우선순위·라우팅 | 좌측 목록 + 우측/전환 상세, 미니멀 리스트 | 항목 선택 → 상세, 인라인 액션 | 서버(클라우드) | 트리아지 흐름·고정 우선순위·군더더기 없는 리스트 | 서버 기반이라 단일 HTML로 그대로는 불가 |
| **GitHub Issues** | 라벨·assignee로 이슈 관리 | 목록 + 상세(별도 페이지 전환 중심) | 항목 클릭 → 상세 페이지 이동 | 서버 | 익숙함·라벨 유연성 | 우선순위 강제 없음·상세가 페이지 이동이라 목록 컨텍스트 상실 |
| **Sentry Issue Details** | 에러 이슈 트리아지 | 목록 + 상세(우선순위·담당·다음 액션 성격 지표) | 목록 → 상세 | 서버 | 우선순위/담당/액션 지표가 원문 요구와 매핑됨 | 도메인 특화(에러)·범위 큼 |
| **일반 SaaS 대시보드(2026)** | 점진적 공개로 최소 정보만 노출 후 확장 | 리스트 + 디테일 패널 | hover/클릭 시 카드 확장 또는 패널 | 다양 | 점진적 공개 원칙이 이 MVP에 그대로 적합 | 차트·KPI는 이 MVP 범위 밖 |

- `[FACT]` "점진적 공개(progressive disclosure)"는 2026 SaaS 대시보드의 핵심 패턴으로, 다음 결정에 필요한 최소 정보만 먼저 보이고 요청 시 상세를 드러낸다. Linear·Notion·Intercom이 이를 핵심 철학으로 삼는다. (출처: 925studios)
- `[FACT]` Linear 대시보드의 기본 뷰는 차트/번다운/속도 지표 없이 상태 표시가 붙은 깔끔한 리스트다. (출처: 925studios)
- `[RECOMMENDATION]` 이 MVP는 **"좌측 목록 + 우측 상세" 1화면**으로 Linear의 미니멀 리스트 + 점진적 공개를 차용하되, 서버·차트·다중 페이지는 모두 배제한다. 목록에는 제목·우선순위 뱃지·담당 정도만 노출(§4 참고).

---

## 3. UI/UX 패턴 조사 — 목록/상세 표현 방식

### 3.1 우측 고정 패널 vs Drawer vs 모달 vs 인라인 확장
- `[FACT]` 마스터-디테일은 **넓은 화면에서 목록과 상세를 나란히(side-by-side)** 보여주고, 좁은 화면에서는 두 UI를 다른 페이지/뷰로 분리하는 것이 표준이다. (출처: Webix, MS master-detail 가이드)
- `[FACT]` 사용자가 상세를 보면서 뒤의 목록을 참조해야 하면 **배경을 막는 모달은 역효과**다. 비모달(사이드 패널/드로어)이나 인라인이 컨텍스트를 유지한다. 효율·속도가 목표면 모달을 피하라. (출처: NN/g·userpilot·Smashing 요약)
- `[FACT]` 드로어는 모달보다 복잡하지만 전체 페이지 이동은 필요 없는 서브태스크·대용량 콘텐츠에 적합하고, 우측 배치는 보조 기능에 잘 맞는다. (출처: Mobbin, designmonks)

`[RECOMMENDATION]` 트리아지는 "목록을 보면서 상세로 다음 행동을 판단"하는 흐름이라 **컨텍스트 유지가 핵심** → **넓은 화면: 우측 고정 패널(side-by-side)** 을 권장한다. 단일 `index.html`에서 CSS Grid 2열로 구현량이 가장 작고 모달 오픈/닫기 로직이 필요 없다. 좁은 화면 대응은 §3.3 참고. Drawer/모달은 오버레이·포커스 트랩·닫기 로직이 늘어 실습 범위를 키운다 → 기본 배제(선택지로만 제시).

### 3.2 필터·검색
- `[FACT]` 트리아지 대시보드는 "High Priority" 같은 빠른 필터와 그룹핑이 대응 속도를 높인다. (출처: 925studios)
- `[RECOMMENDATION]` MVP의 **핵심 상호작용 1~2개** 상한을 고려해 상호작용 #1 = 목록→상세 선택, 상호작용 #2 = **우선순위 필터(P0/P1/P2/전체) 한 줄** 정도만 권장. 자유 텍스트 검색·다중 조건·정렬 조합은 `POST_MVP`.

### 3.3 빈 상태·오류 상태·반응형
- `[RECOMMENDATION]` 상세 미선택 시 우측 패널에 "항목을 선택하세요" 빈 상태 문구를, 목록이 0건일 때 "표시할 요청이 없습니다" 빈 상태를 둔다(존재·문구를 AC로 검증 가능하게).
- `[RECOMMENDATION]` 반응형: CSS Grid + `@media (max-width: ~700px)`에서 2열 → 1열로 접고, 좁은 화면에서는 항목 선택 시 상세를 목록 위에 표시하거나 상세로 스크롤. `matchMedia`는 JS 분기가 필요할 때만. 실습 규모상 **CSS만으로 1열 전환**을 우선 권장.

---

## 4. 목록에 무엇을 노출할지 (점진적 공개 적용)
`[RECOMMENDATION]` 목록 행 = 제목 + 우선순위 뱃지(P0 빨강/P1 주황/P2 회색 등 색 구분) + 담당명 + (선택)리뷰 필요 표시. 나머지(다음 액션 전문 등)는 우측 상세에서만. 이는 점진적 공개 원칙(§2)과 일치하고 목록을 가볍게 유지한다.

---

## 5. 브라우저 기술 조사 (공식 문서 확인)

### 5.1 레이아웃
- `[FACT]` CSS Grid/Flexbox로 side-by-side 2열 + 반응형 1열 전환은 표준이며 라이브러리 불필요. (출처: 마스터-디테일 가이드)
- `[RECOMMENDATION]` 최상위 컨테이너 `display:grid; grid-template-columns: <목록> <상세>`. 라이브러리 0개.

### 5.2 상세 표현 요소
- `[FACT]` `<dialog>`는 2022-03부터 모던 브라우저에서 널리 지원(Baseline). `showModal()`은 배경 inert·Esc 닫기·포커스 이동·`aria-modal` 자동 설정, `::backdrop` 스타일 가능, `method="dialog"` 폼으로 닫기 지원. (출처: MDN dialog)
- `[INFERENCE]` `<dialog>`는 모달/드로어를 택할 때 접근성을 공짜로 얻는 좋은 수단이지만, **§3.1 권장(우측 고정 패널)에서는 불필요**하다. 패널은 그냥 `<aside>` + Grid 열이면 된다.
- `[RECOMMENDATION]` 기본 설계(우측 패널)에서는 `<dialog>` 미사용. 만약 사용자가 Drawer/모달을 택하면 그때 `<dialog showModal()>`로 접근성 확보(POST 결정 대비 근거만 기록).

### 5.3 데이터·영속성 — ⚠️ 핵심 리스크
- `[FACT]` `localStorage`는 origin별 문자열 key-value 영속 저장, 동기 API(`getItem/setItem/removeItem/clear`), 보통 5~10MB. (출처: MDN localStorage)
- `[FACT]` **`file://`로 직접 연 HTML의 localStorage 동작은 스펙상 정의되지 않았고 브라우저마다 다르다.** Firefox는 opaque origin으로 간주해 접근을 막고 `SecurityError: The operation is insecure`를 던진다. 브라우저가 언제든 바꿀 수 있어 보장이 없다. (출처: MDN, bugzilla.mozilla.org #507361, xjavascript, drarsalan 2025)
- `[INFERENCE]` 이 프로젝트의 산출물은 "브라우저에서 바로 여는 단일 index.html"이다. 교육생이 파일을 **더블클릭(file://)** 으로 열면 localStorage가 브라우저에 따라 실패(특히 Firefox)하거나 파일별로 격리될 수 있다. 이는 "새로고침 후 데이터 유지" 요구를 조용히 깨뜨릴 수 있는 실질 위험이다.
- `[RECOMMENDATION]` (a) **localStorage 접근을 try/catch로 감싸 실패 시 메모리 상태로 폴백**하고, 화면에 "이 브라우저/열기 방식에서는 저장이 유지되지 않습니다" 안내를 둔다. (b) 실습 안내에 **로컬 서버로 열기**(예: `python -m http.server`) 또는 **Chrome/Edge 사용**을 권한다. (c) 초기 데이터는 정적 JS 배열(mock)로 두고 localStorage는 "있으면 사용"하는 선택적 계층으로 설계 → file:// 실패 시에도 앱은 동작. 이 폴백을 AC/테스트 지점으로 만들 수 있다.

### 5.4 접근성(ARIA) — 라이브러리 없이
- `[RECOMMENDATION]` 목록은 의미상 목록(`<ul>`/`<li>` 또는 `role="list"`), 선택 항목에 `aria-selected`/시각적 하이라이트. 우측 패널은 `<aside>` 또는 `role="region"` + `aria-label`. 우선순위 뱃지는 색만으로 구분하지 말고 텍스트("P0")를 함께 노출(색맹 대응). 이 항목들은 존재·속성으로 검증 가능해 Tester가 자동/수동 체크 가능.

### 5.5 외부 API
- `[RECOMMENDATION]` 원문에 외부 데이터 연동 요구 없음 → **비밀키 없는 공개 API도 불필요**. 전부 정적 mock로 충분. 실제 GitHub/Linear 연동은 인증·비밀키가 필요하므로 단일 파일 제약상 `POST_MVP`.

---

## 6. 범위 상한(§2.1) 대비 자체 점검
- 화면 1개(목록+상세 1뷰) ✅ / 핵심 상호작용: 선택(#1) + 우선순위 필터(#2) ✅ / 정적 mock + 선택적 localStorage ✅
- POST_MVP로 내릴 것: 항목 추가·편집·삭제(CRUD), 자유 텍스트 검색, 정렬, 다중 필터, 실제 GitHub/Linear 연동, 다중 사용자·실시간, 상세 편집 저장.
- `[CHALLENGE]`(Product Specifier·Builder Planner 대상) 원문의 "다음 액션"을 **편집 가능**으로 해석하면 CRUD·저장·검증이 붙어 2~3시간을 초과한다. MVP에서는 **읽기 전용 표시**를 권장하고 편집은 POST_MVP로 승격 제안.

---

## 7. Product Specifier에게 전달 `[HANDOFF]`
- 엔티티 필드 후보(§1.2)와 P0/P1/P2 고정 enum 권장(§1.2)을 명세 출발점으로 사용.
- 화면 = 좌측 목록 + 우측 고정 상세 패널 1뷰 권장(§3.1), 목록 노출 필드는 §4.
- 상호작용은 선택 + 우선순위 필터 2개로 상한 유지(§3.2). 빈/오류 상태 문구 명세 필요(§3.3).
- **미확정으로 사용자 결정이 필요한 것(§9)**: "리뷰 필요 여부"의 상태값, "다음 액션"의 형태(자유 텍스트 vs 고정 목록), 편집 가능 여부, 데이터 출처(순수 mock vs 사용자 추가).
- `[CHALLENGE]` "다음 액션" 편집 가능화는 범위 초과 위험 → 읽기 전용 권장(§6).

## 8. Builder Planner에게 전달 `[HANDOFF]`
- 레이아웃: CSS Grid 2열(넓은 화면) → `@media`로 1열(§5.1, §3.3). 라이브러리 0개.
- 상세 표현은 `<dialog>` 아닌 `<aside>`+Grid 열 권장(§5.2). Drawer/모달 채택 시에만 `<dialog showModal()>`.
- **localStorage는 try/catch 폴백 + 선택적 계층으로 설계**하고 초기 데이터는 정적 mock 배열(§5.3). file:// 실패를 전제로 앱이 동작해야 함 — 공유 표면(state)에 "persistenceAvailable" 같은 플래그를 둘 것을 제안.
- 접근성 속성(§5.4)을 selector/속성 단위로 못박아 Tester가 검증 가능하게.
- `[CHALLENGE]` file:// 배포 방식이 확정 안 되면 persistence 관련 Task 완료 조건이 흔들린다 → 아래 Q로 승격.

---

## 9. 질문 후보 (Main에게 보고 — 분류)

### BLOCKER (구현 방식을 실제로 가르는 것)
- **Q-후보-1 (persistence/배포):** 교육생이 완성한 `index.html`을 **더블클릭(file://)** 으로 여는가, 아니면 로컬 서버로 여는가? file://이면 localStorage가 Firefox 등에서 실패하므로 "메모리 폴백 + 저장 안 됨 안내"로 설계해야 한다. `[FACT]` file:// localStorage는 브라우저마다 다르고 Firefox는 막는다. → 발의: Researcher / 검토: Builder Planner.
  - A) file:// 더블클릭 전제(폴백 필수) / B) 로컬 서버 전제(localStorage 신뢰) / C) 둘 다 지원(폴백 + 안내). 권장: **C 또는 B**.
- **Q-후보-2 ("다음 액션" 형태 + 편집 가능 여부):** 자유 텍스트 표시(읽기 전용) / 정해진 액션 목록 중 표시 / 사용자가 편집·저장. 편집·저장을 택하면 CRUD가 붙어 범위 초과 위험. → 발의: Researcher, (Product Specifier 확정 예정) / 권장: **읽기 전용 표시**.

### USER_FEEDBACK (권장안으로 진행 가능, OPEN_DECISIONS 기록)
- **Q-후보-3 (상세 표현 방식):** 우측 고정 패널 / 드로어 / 모달 / 인라인 확장. 권장: **우측 고정 패널**(구현량·컨텍스트 유지 최적, §3.1).
- **Q-후보-4 ("리뷰 필요 여부" 상태값):** boolean(필요/불필요) vs 다단계(대기/진행/완료). 권장: **boolean**(최소 범위).
- **Q-후보-5 (데이터 출처):** 순수 정적 mock(읽기 전용) vs 사용자가 항목 추가 가능. 권장: **정적 mock 읽기 전용**(추가는 POST_MVP).
- **Q-후보-6 (필터 포함 여부):** 우선순위 필터 1개 포함 vs 목록만. 권장: **우선순위 필터 1개 포함**(트리아지 유용성↑, 상호작용 상한 내).

### AGENT_RESOLVABLE
- 우선순위는 P0/P1/P2 고정 enum(원문 명시). 뱃지는 색+텍스트 병기. 라이브러리 0개, 정적 mock. 외부 API 미사용.

### POST_MVP
- 항목 추가/편집/삭제(CRUD)·상세 편집 저장 / 자유 텍스트 검색·정렬·다중 필터 / 실제 GitHub·Linear API 연동(인증·비밀키) / 다중 사용자·실시간 동기화 / 반응형 고급(matchMedia 기반 뷰 전환).

---

## 10. 출처 (2026-07 탐색)
- 925studios — SaaS Dashboard Design Examples/Patterns 2026: https://www.925studios.co/blog/saas-dashboard-design-examples-2026
- Linear Docs — Triage: https://linear.app/docs/triage
- Linear vs GitHub Issues(우선순위 체계): https://workmanagementhub.com/linear-vs-github-issues-2026/ · https://cotera.co/articles/linear-vs-github-issues-comparison
- Sentry Issue Details: https://docs.sentry.io/product/issues/issue-details
- Master-Detail 패턴: https://blog.webix.com/master-details-pattern-with-webix-ui/
- 모달 vs 드로어/패널: https://www.smashingmagazine.com/2026/03/modal-separate-page-ux-decision-tree/ · https://mobbin.com/glossary/drawer · https://userpilot.com/blog/modal-ux-design/
- MDN localStorage: https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
- MDN dialog: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
- file:// localStorage 제약: https://bugzilla.mozilla.org/show_bug.cgi?id=507361 · https://www.xjavascript.com/blog/does-localstorage-in-firefox-only-work-when-the-page-is-online/ · https://www.drarsalan.com/2025/08/22/browser-local-storage-a-comprehensive-technical-and-security-analysis/

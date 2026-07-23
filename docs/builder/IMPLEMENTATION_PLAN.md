---
Status: FINAL
Owner: Builder Planner
Inputs: docs/builder/INDEX_HTML_ARCHITECTURE.md, docs/MVP_SPEC.md, docs/researcher/RESEARCH_REPORT.md, docs/DECISION_LOG.md (DEC-001, DEC-002), CLAUDE.md §2.1/§11
Last Updated: 2026-07-23
Related Decisions/Requirements: REQ-001~REQ-012, DEC-001(읽기 전용), DEC-002(file://+서버)
---

# IMPLEMENTATION_PLAN — 구현 순서 · 공용 골격 · 통합

> 최종 제품은 단일 `index.html` 하나. **골격 선(先)합의 + 공유 표면 선점**(CLAUDE.md §11.1) 원칙으로 진행. **DEC-001(읽기 전용) 확정으로 worktree는 3개**(골격 선행 + wt-ui / wt-interaction / wt-tests).

---

## 1. worktree 구성 (3개, 목적별)

| worktree | 브랜치(예) | 목적 | 소유 코드 영역 |
|---|---|---|---|
| (선행) 골격 | `feat/shell` | index.html spine·공유 표면 동결 | 골격 앵커(INDEX_HTML §1 "동결" 표시 전부) |
| `wt-ui` | `feat/ui` | **모든 CSS + 모든 렌더**(목록/상세 read-only/툴바 값/상태 메시지) | STYLE: TOOLBAR/LIST/DETAIL/STATE-MSG/RESPONSIVE, `renderList`/`renderDetail`/`renderToolbar` |
| `wt-interaction` | `feat/interaction` | **상태 변이 + persistence**(선택·필터·probe·load·save) | JS `selectRequest`/`applyFilter`/`probePersistence`/`loadState`/`saveState`, init 이벤트 바인딩 |
| `wt-tests` | `feat/tests` | 테스트 자산(별도 파일 → 항상 병렬 안전) | `tests/` (index.html 미접촉) |

- **경계 원칙(View vs Controller/Model):** wt-ui는 state→DOM 렌더만(직접 이벤트 바인딩·persistence 없음). wt-interaction은 state 변이·persistence·이벤트만(DOM은 `render()` 호출로만 갱신, 직접 innerHTML 조작 없음). 두 영역이 겹치지 않는다.
- 골격은 별도 worktree가 아니라 **T1에서 main 브랜치에 직접 만들어 병합·동결**. 이후 wt-ui/wt-interaction이 spine 위에서 병렬.

### 1.1 왜 persistence 독립 worktree를 두지 않는가 (근거 — DEC-001 이후 판단)

- DEC-001로 편집이 사라져 **저장 대상이 (최대) 필터 상태 1개**로 축소됐다. `probePersistence`+`loadState`+`saveState`는 합쳐 수십 줄 규모이며, 저장을 트리거하는 지점이 `applyFilter`(=wt-interaction) 하나다.
- persistence를 독립 worktree로 두면 `applyFilter`(interaction)와 `saveState`(persistence)가 **같은 이벤트 흐름을 두 worktree가 나눠 갖게 되어** 통합 접점이 오히려 늘어난다.
- 상태 메시지 표시(`#list-empty`/`#detail-empty`/`#persistence-notice`)는 순수 state→DOM이라 **렌더 소유(wt-ui)** 로 두는 것이 자연스럽다.
- 따라서 persistence 로직은 상태 변이와 함께 **wt-interaction에 흡수**, 상태 메시지 표시는 **wt-ui**. worktree 3개로 겹침 없이 정리된다. (Product Specifier가 "필터도 저장 안 함"으로 최종 결정해도 이 구조는 변하지 않는다 — persistence가 probe+배너만 남을 뿐.)

---

## 2. 선행 공용 골격 Task (반드시 첫 번째, 병렬 금지)

**TASK-001 App Shell** — 아래를 만들고 **동결**한다. 모든 병렬의 계약.

- HTML: `#app-root` grid + `#toolbar`(`#app-title`·`#filter-select` 포함) + `#list-region`(`#app-list`) + `#detail-panel`(`#detail-content`/`#detail-empty` 뼈대), 각 섹션 앵커 주석. read-only 상세 필드 컨테이너 골격.
- CSS: TOKENS + RESET + LAYOUT(grid 2열). 기능 STYLE 앵커는 **빈 주석 블록**.
- JS: `MOCK_REQUESTS`(≥6건), `state` 4필드, `STORAGE_KEY`, `els` 캐시, `getSortedFilteredRequests`(P0→P1→P2)·`getById`, `render()` 디스패치 뼈대, `init()` 순서 뼈대. 기능 함수는 **빈 스텁**.

동결 후 wt-ui/wt-interaction은 자기 앵커·스텁 본문만 채우고 selector·state 필드명·앵커를 **바꾸지 않는다**.

---

## 3. 병렬 가능 / 순차 필요

| 구분 | Task | 근거 |
|---|---|---|
| 순차(선행) | TASK-001 App Shell | 공유 spine — 반드시 먼저, 단독 |
| 병렬 | TASK-002(wt-ui) · TASK-003(wt-interaction) · TASK-004(wt-tests) | 서로 다른 앵커/별도 파일. 세 개 병렬 안전 |

- wt-ui와 wt-interaction은 **View vs Controller**로 완전히 분리(§1)되어 동시 진행 가능. 유일한 계약은 `render()` 시그니처와 `.list-item[data-id]` selector(=T1 동결).
- **테스트(wt-tests)는 진짜 병렬 안전**: 자산이 `index.html` 밖 별도 파일.

---

## 4. 통합 순서와 각 통합 시점 검증

병합 순서: **wt-ui → wt-interaction → wt-tests**.

| 순서 | 병합 | 병합 후 회귀 검증(Definition of Done) |
|---|---|---|
| 1 | wt-ui | 초기 목록 렌더·정렬·뱃지·상세 read-only 필드 표시. 빈/미선택 문구 토글. 반응형 1열 전환. (선택 이벤트는 아직 없어도 됨) |
| 2 | wt-interaction | 목록 클릭/키보드→상세 채움, 필터 동작, 필터 새로고침 유지(가능 환경), 손상 폴백, 저장불가 배너. 회귀: 1의 렌더 유지. |
| 3 | wt-tests | 전체 테스트 통과. 회귀: 제품 미변경. |

- wt-ui를 먼저 병합하는 이유: interaction이 렌더 산출물(`.list-item` 등)에 이벤트를 붙이므로 렌더가 base에 있어야 통합 공백이 최소.
- 각 병합 후 반드시 테스트 재실행(회귀 유지).

---

## 5. 남은 임시값이 뒤집힐 때의 영향 (필수 명시)

| 결정 | 현재값 | 뒤집히면 |
|---|---|---|
| **필터 상태 저장 여부** (PS 최종 판단 대기) | 필터만 저장 | "저장 안 함"이면 `saveState`/`loadState` no-op, `applyFilter`의 저장 호출 제거. persistence는 `probePersistence`+`#persistence-notice`만. **worktree 구조 불변.** |
| **Q-003 다음액션 형태** | 자유 텍스트(표시 전용) | 고정 목록이어도 read-only 표시라 **렌더만 영향 없음**(값 그대로 출력). 테스트 값 검증이 열거값 대조로 강화. |
| **Q-002 리뷰필요 값** | 2단계 | 다단계면 `#detail-review` 표시 텍스트·`.review-flag` 규칙만 변경. state 구조 동일. |
| **DEC-002 실행환경** | file://+서버 둘 다 | 이미 폴백 설계 반영 완료. file://에서 `#persistence-notice` 노출 빈도만 달라짐. |

- 편집(구 Q-005)은 DEC-001로 **확정 종료** — 재검토 대상 아님.

---

## 6. 규모 자체 점검 (§2.1 상한)

- 화면 1개 ✅ / 핵심 상호작용: 선택 + 필터(편집 제거) ✅ / 정적 mock read-only + 필터상태 localStorage ✅
- **worktree 3개**(3~4개 상한 이내) ✅ / Codex 예상 턴: T1 골격 + T2 ui + T3 interaction + T4 tests + T5 통합/회귀 ≈ **5턴** (6~8턴 상한 내, 편집 제거로 여유↑) ✅ / 예상 소요 2~2시간 30분 이내

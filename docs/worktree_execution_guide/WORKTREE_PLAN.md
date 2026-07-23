---
Status: FINAL
Owner: Main
Inputs: docs/builder/TASK_BREAKDOWN.md
Last Updated: 2026-07-23
Related Decisions/Requirements: TASK-001~TASK-004
---

# WORKTREE_PLAN — worktree 표 + 턴별 런북

## worktree 표

| ID | 브랜치 | 목적 | 담당 코드 영역 | 금지 영역 | 완료 체크포인트 | Merge Order |
|---|---|---|---|---|---|---|
| (base) | main | 골격/spine 확정 | TASK-001 전체(§FILE_OWNERSHIP) | — | 제목·툴바·좌우 골격, state 4필드, MOCK 6건, selector 존재 | 0 |
| wt-ui | `feat/ui` | 모든 CSS + 렌더(목록/상세/툴바/상태문구) | TASK-002(§FILE_OWNERSHIP) | 이벤트·persist 함수·spine | `#app-list` P0→P1→P2 렌더, 상세 read-only 채움, 빈/미선택 토글, 반응형 1열 | 1 |
| wt-interaction | `feat/interaction` | 선택·필터·persistence(필터값) | TASK-003(§FILE_OWNERSHIP) | 모든 CSS·render 내부·spine | 클릭/Enter 선택, 필터 동작, 필터 새로고침 유지(로컬서버), 손상 폴백, 저장불가 배너 | 2 |
| wt-tests | `feat/tests` | 테스트 자산(별도 파일) | `tests/**` | `index.html` 전체 | 전체 TEST 케이스 통과 | 3 |

## 턴별 스텝 (교육생이 그대로 따라함)

### [Codex T1] 골격 확정 (base, worktree 불필요)

명령: 없음(main 브랜치에서 직접 작업).

붙여넣기 프롬프트:
```
docs/builder/INDEX_HTML_ARCHITECTURE.md대로 index.html 골격만 만들어라.
state 4필드(requests/selectedId/filter/persistenceAvailable)·MOCK 6건(read-only)·
docs/builder/INDEX_HTML_ARCHITECTURE.md §3 selector·섹션 앵커 주석·render 디스패치·init 순서를 두되,
기능 함수(renderList/renderDetail/renderToolbar/selectRequest/applyFilter/probePersistence/loadState/saveState)는
빈 스텁으로 남겨라. selector 이름·state 필드명·앵커 주석은 이후 절대 바뀌지 않을 계약이니 정확히 지켜라.
편집 컨트롤(#edit-*)은 만들지 마라(읽기 전용 확정, DEC-001).
```

완료 체크포인트: 브라우저에서 index.html을 열면 제목("요청 트리아지 보드")·툴바·좌측 목록 영역·우측 상세 영역 골격이 보이고, 콘솔에서 `state.requests.length >= 6`이 확인된다. 이 커밋 이후 spine은 동결 — 아무 worktree도 수정하지 않는다.

### [Codex T2] wt-ui — CSS·렌더 채우기

명령: `git worktree add ../wt-ui -b feat/ui` (Windows: `git worktree add ..\wt-ui -b feat/ui`)

붙여넣기 프롬프트:
```
index.html의 STYLE:TOOLBAR/LIST/DETAIL/STATE-MSG/RESPONSIVE와
renderList()/renderDetail()/renderToolbar()만 채워라.
getSortedFilteredRequests() 결과로 .list-item(data-id, .badge-priority 텍스트, .badge-type,
.review-flag, 담당/"미배정")을 렌더하고 모든 row에 aria-selected="true|false"를 명시하라(속성 제거 금지).
상세는 read-only 텍스트로 채우고, #detail-content/#detail-empty/#list-empty/#persistence-notice는
hidden 속성 토글로만 표시/숨김하라. 이벤트 바인딩·persistence 함수·spine은 수정하지 마라.
@media(max-width:767px)에서 1열로, 가로 스크롤 없게 하라.
```

완료 체크포인트: `#app-list`에 mock 항목이 P0→P1→P2 순으로 렌더되고 각 row에 우선순위·type 뱃지·담당(또는 "미배정")이 보인다. `#detail-content`가 존재하고(선택 전엔 hidden), 뷰포트를 767px 아래로 줄이면 1열로 바뀌고 가로 스크롤이 생기지 않는다.

### [Codex T3] wt-interaction — 선택·필터·persistence

명령: `git worktree add ../wt-interaction -b feat/interaction` (Windows: `git worktree add ..\wt-interaction -b feat/interaction`)

붙여넣기 프롬프트:
```
index.html의 selectRequest/applyFilter/probePersistence/loadState/saveState와
init의 이벤트 바인딩만 채워라. .list-item 클릭·Enter·Space로 selectRequest,
#filter-select change로 applyFilter(사라진 선택은 selectedId=null 후 saveState),
probePersistence로 persistenceAvailable 판정, loadState는 파싱 실패 시 조용히 "ALL" 폴백(예외 노출 금지),
saveState는 try/catch로 필터값만 저장하라. CSS·render 함수 내부·spine은 수정하지 말고,
화면 갱신은 render() 호출로만 하라. 요청 데이터는 저장/편집하지 마라(읽기 전용, DEC-001).
```

완료 체크포인트: row 클릭/Enter로 상세가 채워지고 활성 표시되며(`aria-selected="true"`), `#filter-select` 변경으로 목록이 필터되고, 로컬 서버로 열었을 때 새로고침 후에도 필터값이 유지된다. localStorage를 강제로 깨뜨려도(개발자 도구에서 손상 값 주입) 앱이 "전체" 필터로 정상 렌더된다.

### [Codex T4] wt-tests — 테스트 자산

명령: `git worktree add ../wt-tests -b feat/tests` (Windows: `git worktree add ..\wt-tests -b feat/tests`)

붙여넣기 프롬프트:
```
docs/tester/TEST_CASES.md의 케이스를 tests/ 아래 실행 가능한 자산으로 만들어라(index.html은 절대 수정 금지).
docs/builder/INDEX_HTML_ARCHITECTURE.md §3 selector 계약으로 검증하고, 표시/숨김은 hidden 속성 유무로 판정하라.
편집 관련 케이스는 없다(읽기 전용). TEST-011(데이터 0건)은 로드 전 localStorage에 빈 배열을 심는
픽스처로 재현하라(tests/ 안에서만, index.html 미접촉).
```

완료 체크포인트: `docs/tester/TEST_CASES.md`의 TEST-001~TEST-015가 모두 실행 가능하고, 골격+wt-ui+wt-interaction 병합본에 대해 통과한다.

### [Codex T5~] Main 순차 병합 + 회귀

명령: `MERGE_GUIDE.md` 순서대로 wt-ui → wt-interaction → wt-tests 병합, 매 병합 후 T4의 테스트 재실행.

완료 체크포인트: 전체 병합 후 TEST-001~TEST-015 전부 통과, `docs/tester/MANUAL_REVIEW_CHECKLIST.md` 수동 항목 육안 확인 완료.

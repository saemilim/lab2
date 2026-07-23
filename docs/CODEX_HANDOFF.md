---
Status: FINAL
Owner: Main
Inputs: 전체 docs/
Last Updated: 2026-07-23
Related Decisions/Requirements: DEC-001, DEC-002
---

# CODEX_HANDOFF — Codex Desktop 시작 브리프

## 프로젝트 목적

팀에 쏟아지는 코드리뷰/이슈 요청을 우선순위(P0/P1/P2)·리뷰 필요 여부·담당·다음 액션 기준으로 한눈에 트리아지하는 **단일 페이지 웹앱**. 최종 산출물은 브라우저에서 바로 여는 standalone **`index.html` 파일 하나**뿐이다. 프레임워크·npm·bundler·build step·별도 css/js 파일·backend·DB·인증서버·브라우저 내 비밀 API 키를 사용하지 않는다.

## 읽을 문서 순서

1. `docs/PROJECT_CONTEXT.md` — 사용자 원문
2. `docs/MVP_SPEC.md` — 화면·상태·동작 명세 (Status: FINAL)
3. `docs/DECISION_LOG.md` — 확정된 사용자 결정(DEC-001, DEC-002)
4. `docs/FILE_OWNERSHIP.md` — 코드 영역 소유권
5. `docs/ROADMAP.md`
6. `docs/worktree_execution_guide/README.md` → `WORKTREE_PLAN.md` (턴별 실행)
7. 구현 중 참고: `docs/builder/INDEX_HTML_ARCHITECTURE.md`(selector·상태 계약), `docs/tester/TEST_CASES.md`(검증 기준)

## 절대 바꾸지 말아야 할 사용자 확정 결정

- **DEC-001:** 상세 패널(우측)은 **읽기 전용**이다. 입력 컨트롤(input/select)을 만들지 않는다. 편집·저장 기능은 POST_MVP.
- **DEC-002:** 완성 index.html은 `file://` 더블클릭과 로컬 서버 둘 다에서 정상 동작해야 한다. localStorage 저장은 **우선순위 필터 선택값 1개**뿐이며, 저장 불가 환경에서는 안내 배너(`#persistence-notice`)를 보여주고 앱은 계속 정상 작동한다.

## Worktree·코드 영역 소유권 규칙

`docs/FILE_OWNERSHIP.md` 참조. worktree는 **3개**: `wt-ui`(모든 CSS+렌더), `wt-interaction`(선택/필터/persistence 이벤트), `wt-tests`(별도 테스트 자산, index.html 미접촉). 골격(spine: state 필드·selector·CSS 변수·앵커 주석)은 T1에서 동결되며 이후 누구도 수정하지 않는다.

## 병렬 시작 순서

선행 골격(T1, 단독) → 병렬/순차 기능(T2 wt-ui → T3 wt-interaction, wt-tests는 T1 이후 언제든 병렬) → Main 순차 병합(ui→interaction→tests) + 매 병합 후 회귀. 상세 스텝은 `docs/worktree_execution_guide/WORKTREE_PLAN.md`.

## 예상 규모

worktree 3개(3~4개 상한 이내), 약 **5턴**(6~8턴 상한 이내), **2~2시간 30분**. 턴별 런북은 `docs/worktree_execution_guide/WORKTREE_PLAN.md`에 짧은 붙여넣기 프롬프트와 완료 체크포인트로 준비되어 있다.

## Tester 검증·실패 시 반환

각 병합 후 `docs/tester/TEST_CASES.md`의 TEST-001~TEST-015를 실행한다. 실패 시 `docs/worktree_execution_guide/HANDOFF_PROTOCOL.md`의 제품/테스트 문제 구분 기준에 따라 해당 worktree로 되돌려 수정한다. 자동 검증 불가능한 항목(디자인 완성도 등)은 `docs/tester/MANUAL_REVIEW_CHECKLIST.md`로 수동 확인한다.

## 병합 전 확인 증거

`docs/worktree_execution_guide/MERGE_GUIDE.md`의 체크리스트(코드 영역 준수·완료 체크포인트·테스트 통과)를 만족해야 병합한다.

## 이식성

모든 경로는 프로젝트 루트 기준 상대 경로이며, 이 문서를 포함한 `docs/` 전체는 Claude 대화 기록 없이 그대로 이해된다.

## Codex Main 시작 프롬프트

```text
docs/CODEX_HANDOFF.md부터 지정된 순서(FILE_OWNERSHIP → ROADMAP →
worktree_execution_guide/README → WORKTREE_PLAN)대로 읽어라. 사용자 확정 결정(DEC-001 읽기 전용,
DEC-002 file://+로컬서버 둘 다 지원)을 바꾸지 말고, 먼저 index.html 골격을 만들어 공유 표면
(state·CSS 변수·selector·앵커)을 확정한 뒤, WORKTREE_PLAN의 턴별 스텝(짧은 프롬프트)대로
목적이 다른 worktree 3개(wt-ui/wt-interaction/wt-tests)를 만들어 구현하라. 각 worktree는
허용된 코드 영역만 수정하고, Tester 검증과 Reviewer 기준을 통과한 commit만 Main에서
순차 통합·회귀하라. 전체는 약 5턴(6~8턴 이내)/2~2시간 30분을 목표로 한다.
```
